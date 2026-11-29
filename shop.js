/* =========================================================
   PETINA — Shop page (needs common.js loaded first)
   Faceted filters (counts update live), sorting, chips,
   load more, and URL sync so filters can be linked/shared:
   shop.html?cat=perfume,body&brand=Petina&min=10&max=30&deal=sale&rating=4&stock=1&sort=price-asc&q=musk
   ========================================================= */

const PAGE_SIZE = 12;
const PRICE_MIN = 0;
const PRICE_MAX = Math.ceil(Math.max(...PRODUCTS.map(p => p.price)) / 5) * 5;   // round up to next 5

const DEALS = {
  sale: { label: "On sale", test: p => !!p.old },
  best: { label: "Best sellers", test: p => !!p.best },
  new: { label: "New arrivals", test: p => !!p.isNew },
};
const RATINGS = [
  { v: 5, label: "5 stars" },
  { v: 4, label: "4 stars & up" },
];

/* ---------------- state ---------------- */
const defaults = () => ({ q: "", cats: [], brands: [], min: PRICE_MIN, max: PRICE_MAX, deals: [], rating: 0, stock: false, sort: "featured", view: "grid" });
let state = readURL();
let shown = PAGE_SIZE;

function readURL() {
  const u = new URLSearchParams(location.search), d = defaults();
  const list = k => (u.get(k) || "").split(",").map(s => s.trim()).filter(Boolean);
  const num = (k, def) => (u.has(k) && !isNaN(+u.get(k)) ? +u.get(k) : def);
  return {
    q: u.get("q") || "",
    cats: list("cat").filter(c => CATS[c]),
    brands: list("brand"),
    min: Math.max(PRICE_MIN, num("min", d.min)),
    max: Math.min(PRICE_MAX, num("max", d.max)),
    deals: list("deal").filter(k => DEALS[k]),
    rating: num("rating", 0),
    stock: u.get("stock") === "1",
    sort: u.get("sort") || d.sort,
    view: u.get("view") === "compact" ? "compact" : "grid",
  };
}
function writeURL() {
  const u = new URLSearchParams(), d = defaults();
  if (state.q) u.set("q", state.q);
  if (state.cats.length) u.set("cat", state.cats.join(","));
  if (state.brands.length) u.set("brand", state.brands.join(","));
  if (state.min !== d.min) u.set("min", state.min);
  if (state.max !== d.max) u.set("max", state.max);
  if (state.deals.length) u.set("deal", state.deals.join(","));
  if (state.rating) u.set("rating", state.rating);
  if (state.stock) u.set("stock", "1");
  if (state.sort !== d.sort) u.set("sort", state.sort);
  if (state.view !== d.view) u.set("view", state.view);
  const qs = u.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
}

/* ---------------- filtering ---------------- */
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const tests = {
  q: p => !state.q || norm([p.name, p.brand, CATS[p.cat], p.desc, ...p.notes].join(" ")).includes(norm(state.q.trim())),
  cats: p => !state.cats.length || state.cats.includes(p.cat),
  brands: p => !state.brands.length || state.brands.includes(p.brand),
  price: p => p.price >= state.min && p.price <= state.max,
  deals: p => state.deals.every(k => DEALS[k].test(p)),
  rating: p => !state.rating || p.rating >= state.rating,
  stock: p => !state.stock || !p.soldOut,
};
// apply every filter except the ones named in `skip` (for faceted counts)
const filterBy = (skip = []) => PRODUCTS.filter(p => Object.entries(tests).every(([k, t]) => skip.includes(k) || t(p)));

const SORTS = {
  featured: (a, b) => (a.soldOut - b.soldOut) || ((a.best || 99) - (b.best || 99)) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0),
  best: (a, b) => (a.soldOut - b.soldOut) || ((a.best || 99) - (b.best || 99)) || b.sold - a.sold,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  newest: (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || (a.soldOut - b.soldOut),
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  discount: (a, b) => pct(b) - pct(a),
  name: (a, b) => a.name.localeCompare(b.name),
};

/* ---------------- facet option rendering ---------------- */
function optionHTML({ type = "checkbox", name, value, label, count, checked, extra = "" }) {
  const disabled = !count && !checked;
  return `<label class="fp-option ${disabled ? "is-disabled" : ""}">
    <input type="${type}" name="${name}" value="${value}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
    <span class="fp-box"></span>
    <span class="fp-label">${extra}${label}</span>
    <span class="fp-count">${count}</span>
  </label>`;
}
function renderFacets() {
  const catBase = filterBy(["cats"]);
  $("#fCats").innerHTML = Object.entries(CATS).map(([k, label]) =>
    optionHTML({ name: "cat", value: k, label, count: catBase.filter(p => p.cat === k).length, checked: state.cats.includes(k) })).join("");

  const brandBase = filterBy(["brands"]);
  const brandNames = [...new Set([...PRODUCTS.map(p => p.brand), ...BRANDS.map(b => b.name)])]
    .filter(n => PRODUCTS.some(p => p.brand === n) || state.brands.includes(n));
  $("#fBrands").innerHTML = brandNames.map(n =>
    optionHTML({ name: "brand", value: n, label: n, count: brandBase.filter(p => p.brand === n).length, checked: state.brands.includes(n) })).join("");

  const dealBase = filterBy(["deals"]);
  $("#fDeals").innerHTML = Object.entries(DEALS).map(([k, d]) =>
    optionHTML({ name: "deal", value: k, label: d.label, count: dealBase.filter(p => state.deals.filter(x => x !== k).every(x => DEALS[x].test(p)) && d.test(p)).length, checked: state.deals.includes(k) })).join("");

  const rateBase = filterBy(["rating"]);
  $("#fRating").innerHTML = [{ v: 0, label: "Any rating" }, ...RATINGS].map(r =>
    optionHTML({ type: "radio", name: "rating", value: r.v, label: r.label, count: rateBase.filter(p => p.rating >= r.v).length, checked: state.rating === r.v,
      extra: r.v ? `<span class="fp-stars">${"★".repeat(r.v)}${"☆".repeat(5 - r.v)}</span>` : "" })).join("");
}

/* ---------------- price slider ---------------- */
const fMin = $("#fMin"), fMax = $("#fMax"), fMinNum = $("#fMinNum"), fMaxNum = $("#fMaxNum");
[fMin, fMax].forEach(r => { r.min = PRICE_MIN; r.max = PRICE_MAX; r.step = 1; });
[fMinNum, fMaxNum].forEach(n => { n.min = PRICE_MIN; n.max = PRICE_MAX; });
function paintPrice() {
  fMin.value = fMinNum.value = state.min;
  fMax.value = fMaxNum.value = state.max;
  const a = (state.min - PRICE_MIN) / (PRICE_MAX - PRICE_MIN) * 100, b = (state.max - PRICE_MIN) / (PRICE_MAX - PRICE_MIN) * 100;
  $("#priceFill").style.left = a + "%";
  $("#priceFill").style.right = (100 - b) + "%";
}
function setPrice(min, max, from) {
  min = Math.max(PRICE_MIN, Math.min(+min || 0, PRICE_MAX));
  max = Math.max(PRICE_MIN, Math.min(isNaN(+max) ? PRICE_MAX : +max, PRICE_MAX));
  if (min > max) from === "min" ? (min = max) : (max = min);
  state.min = min; state.max = max;
  update();
}
fMin.addEventListener("input", () => setPrice(fMin.value, state.max, "min"));
fMax.addEventListener("input", () => setPrice(state.min, fMax.value, "max"));
fMinNum.addEventListener("change", () => setPrice(fMinNum.value, state.max, "min"));
fMaxNum.addEventListener("change", () => setPrice(state.min, fMaxNum.value, "max"));

/* ---------------- chips ---------------- */
function chips() {
  const c = [];
  if (state.q) c.push({ label: `“${state.q}”`, clear: () => (state.q = "") });
  state.cats.forEach(k => c.push({ label: CATS[k], clear: () => (state.cats = state.cats.filter(x => x !== k)) }));
  state.brands.forEach(b => c.push({ label: b, clear: () => (state.brands = state.brands.filter(x => x !== b)) }));
  if (state.min !== PRICE_MIN || state.max !== PRICE_MAX) c.push({ label: `${money(state.min)} – ${money(state.max)}`, clear: () => { state.min = PRICE_MIN; state.max = PRICE_MAX; } });
  state.deals.forEach(k => c.push({ label: DEALS[k].label, clear: () => (state.deals = state.deals.filter(x => x !== k)) }));
  if (state.rating) c.push({ label: `${state.rating}★ & up`, clear: () => (state.rating = 0) });
  if (state.stock) c.push({ label: "In stock", clear: () => (state.stock = false) });
  return c;
}
let currentChips = [];
function renderChips() {
  currentChips = chips();
  const wrap = $("#activeChips");
  wrap.hidden = !currentChips.length;
  wrap.innerHTML = currentChips.map((c, i) => `<button class="chip" data-chip="${i}">${c.label}<span aria-hidden="true">✕</span></button>`).join("")
    + (currentChips.length > 1 ? `<button class="link-btn chip-clear" data-chip="all">Clear all</button>` : "");
  const n = currentChips.length;
  $("#activeCount").hidden = !n;
  $("#activeCount").textContent = n;
}
$("#activeChips").addEventListener("click", e => {
  const b = e.target.closest("[data-chip]");
  if (!b) return;
  if (b.dataset.chip === "all") return clearAll();
  currentChips[+b.dataset.chip].clear();
  update();
});

/* ---------------- results ---------------- */
let lastKey = "";
function renderResults() {
  const list = filterBy().sort(SORTS[state.sort] || SORTS.featured);
  const key = JSON.stringify({ ...state, view: 0 });
  if (key !== lastKey) { shown = PAGE_SIZE; lastKey = key; }   // reset paging when filters change

  const page = list.slice(0, shown);
  const grid = $("#shopGrid");
  grid.classList.toggle("is-compact", state.view === "compact");
  grid.innerHTML = page.map(cardHTML).join("");
  grid.classList.remove("is-updating"); void grid.offsetWidth; grid.classList.add("is-updating");

  $("#emptyState").hidden = list.length > 0;
  $("#resultsCount").innerHTML = list.length
    ? `Showing <b>${page.length}</b> of <b>${list.length}</b> product${list.length === 1 ? "" : "s"}`
    : "No products found";
  $("#applyCount").textContent = list.length;

  const more = list.length > page.length;
  $("#loadMoreWrap").hidden = list.length <= PAGE_SIZE && !more;
  $("#loadMoreText").textContent = `You've viewed ${page.length} of ${list.length} products`;
  $("#loadMoreBar").style.width = (page.length / list.length * 100) + "%";
  $("#loadMore").hidden = !more;
}
$("#loadMore").onclick = () => { shown += PAGE_SIZE; renderResults(); };

/* ---------------- update cycle ---------------- */
function update() {
  renderFacets();
  paintPrice();
  renderChips();
  renderResults();
  $("#fSearch").value !== state.q && ($("#fSearch").value = state.q);
  $("#fStock").checked = state.stock;
  $("#fSort").value = state.sort;
  $$(".view-toggle button").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
  writeURL();
}
function clearAll() {
  const { sort, view } = state;
  state = { ...defaults(), sort, view };
  update();
}

/* ---------------- inputs ---------------- */
$("#filtersPanel").addEventListener("change", e => {
  const t = e.target;
  const toggle = (arr, v) => (t.checked ? [...new Set([...arr, v])] : arr.filter(x => x !== v));
  if (t.name === "cat") state.cats = toggle(state.cats, t.value);
  else if (t.name === "brand") state.brands = toggle(state.brands, t.value);
  else if (t.name === "deal") state.deals = toggle(state.deals, t.value);
  else if (t.name === "rating") state.rating = +t.value;
  else if (t.id === "fStock") state.stock = t.checked;
  else return;
  update();
});
let searchTimer;
$("#fSearch").addEventListener("input", e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { state.q = e.target.value; update(); }, 200);
});
$("#fSort").addEventListener("change", e => { state.sort = e.target.value; update(); });
$$(".view-toggle button").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; update(); }));
$("#emptyClear").onclick = clearAll;
$("#filtersClear2").onclick = clearAll;

/* ---------------- mobile filter drawer ---------------- */
const openFilters = () => { $("#filtersPanel").classList.add("open"); $("#filtersOverlay").classList.add("show"); document.body.classList.add("lock"); };
const closeFilters = () => { $("#filtersPanel").classList.remove("open"); $("#filtersOverlay").classList.remove("show"); document.body.classList.remove("lock"); };
$("#filtersOpen").onclick = openFilters;
$("#filtersClose").onclick = closeFilters;
$("#filtersOverlay").onclick = closeFilters;
$("#filtersApply").onclick = () => { closeFilters(); $(".shop-toolbar").scrollIntoView({ behavior: "smooth", block: "start" }); };
document.addEventListener("keydown", e => { if (e.key === "Escape") closeFilters(); });

update();
