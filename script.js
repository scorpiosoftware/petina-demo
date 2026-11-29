/* =========================================================
   PETINA — Landing page demo (front-end only)
   Cart is stored in localStorage; checkout sends the order
   to WhatsApp via wa.me — no backend needed.
   ========================================================= */

const WHATSAPP_NUMBER = "96181658148";   // +961 81 658 148 (from Instagram bio)
const DELIVERY_FEE = 4;
const FREE_DELIVERY_FROM = 50;
const CURRENCY = "$";

const img = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

/* ---------------- PRODUCTS ----------------
   status flags: best (rank), old (sale), soldOut, isNew, adult, featured
------------------------------------------------ */
const PRODUCTS = [
  { id: "pheromone-set", name: "Pheromonic Perfume Set", brand: "Petina", cat: "pheromone", price: 45, old: 60, img: "1588405748880-12d1d2a59f75",
    desc: "Lebanon's first pheromonic set. Perfume, body mist and travel spray infused with pheromone notes for an irresistible presence.",
    notes: ["Amber", "Soft Musk", "Vanilla", "Pheromones"], rating: 5, reviews: 214, best: 1, sold: 92, adult: true, featured: true },
  { id: "musk-tahara", name: "Musk Tahara", brand: "Petina", cat: "perfume", price: 12, img: "1615634260167-c8cdede054de",
    desc: "The classic white musk, pure, creamy and clean. A soft, skin-close scent you can wear every day.",
    notes: ["White Musk", "Powder", "Cotton"], rating: 5, reviews: 188, best: 2, sold: 85, featured: true },
  { id: "signature-edp", name: "Petina Signature EDP", brand: "Petina", cat: "perfume", price: 28, img: "1543422655-ac1c6ca993ed",
    desc: "Our signature natural perfume. A delicate floral heart of rose and peony over a warm sandalwood base.",
    notes: ["Rose", "Peony", "Sandalwood"], rating: 5, reviews: 142, best: 3, sold: 78, isNew: true, featured: true },
  { id: "golden-oud", name: "Golden Oud Elixir", brand: "Petina", cat: "perfume", price: 32, old: 40, img: "1622618991746-fe6004db3a47",
    desc: "A rich oriental blend of oud, saffron and amber. Deep, luxurious and long-lasting.",
    notes: ["Oud", "Saffron", "Amber"], rating: 5, reviews: 96, sold: 64, featured: true, stock: 4 },
  { id: "rose-bloom", name: "Rose Bloom Perfume", brand: "Petina", cat: "perfume", price: 26, img: "1613521140785-e85e427f8002",
    desc: "A romantic bouquet of Damask rose, lychee and white musk. Back in stock very soon.",
    notes: ["Damask Rose", "Lychee", "Musk"], rating: 5, reviews: 121, sold: 100, soldOut: true, featured: true },
  { id: "vanilla-splash", name: "Vanilla Blossom Body Splash", brand: "Petina", cat: "body", price: 11, old: 15, img: "1590736704728-f4730bb30770",
    desc: "A light, refreshing body splash with sweet vanilla and orange blossom. Mist all over after showering.",
    notes: ["Vanilla", "Orange Blossom"], rating: 4, reviews: 77, sold: 58, featured: true },
  { id: "brow-soap", name: "Brow Styling Soap", brand: "Petina", cat: "face", price: 9, img: "1619451334792-150fd785ee74",
    desc: "Fluffy, laminated brows that stay put all day. Clear, natural formula with nourishing oils.",
    notes: ["Hold", "Laminated Look", "Natural"], rating: 5, reviews: 163, best: 4, sold: 81, featured: true },
  { id: "rose-water", name: "Pure Rose Water", brand: "Petina", cat: "face", price: 8, img: "1617897903246-719242758050",
    desc: "100% natural distilled rose water to tone, hydrate and refresh your skin.",
    notes: ["Toning", "Hydrating", "Organic"], rating: 5, reviews: 134, best: 5, sold: 74, featured: true },
  { id: "vitamin-c", name: "Vitamin C Glow Serum", brand: "Petina", cat: "face", price: 16, old: 22, img: "1608571423902-eed4a5ad8108",
    desc: "Brightening serum with stabilised vitamin C for a radiant, even-toned complexion.",
    notes: ["Brightening", "Antioxidant", "Glow"], rating: 5, reviews: 109, best: 6, sold: 70, featured: true, stock: 6 },
  { id: "hair-mist", name: "Silk Hair Mist", brand: "Petina", cat: "hair", price: 12, img: "1528740561666-dc2479dc08ab",
    desc: "A light, fragrant hair mist that adds shine and leaves your hair smelling beautiful all day.",
    notes: ["Shine", "Fragrance", "Light"], rating: 4, reviews: 58, sold: 49 },
  { id: "lip-scrub", name: "Honey Lip Scrub", brand: "Petina", cat: "face", price: 7, old: 9, img: "1599305090598-fe179d501227",
    desc: "Gentle sugar-and-honey scrub for soft, smooth lips. Perfect before your lip tint.",
    notes: ["Sugar", "Honey", "Smoothing"], rating: 5, reviews: 88, sold: 60 },
  { id: "lip-tint", name: "Natural Lip Tint", brand: "Petina", cat: "face", price: 10, img: "1596462502278-27bfdc403348",
    desc: "Buildable, natural-looking colour for lips and cheeks with a hydrating finish.",
    notes: ["Buildable", "Lips & Cheeks"], rating: 5, reviews: 97, sold: 100, soldOut: true },
  { id: "body-scrub", name: "Organic Coffee Body Scrub", brand: "Petina", cat: "body", price: 13, old: 18, img: "1611930022073-b7a4ba5fcccd",
    desc: "Exfoliating coffee and coconut scrub that leaves skin soft, smooth and glowing.",
    notes: ["Coffee", "Coconut Oil", "Exfoliating"], rating: 5, reviews: 102, sold: 66 },
  { id: "jasmine-soap", name: "Jasmine Natural Soap", brand: "Petina", cat: "body", price: 6, img: "1600857544200-b2f666a9a2ec",
    desc: "Handmade natural soap with jasmine and olive oil. Gentle cleansing for face and body.",
    notes: ["Jasmine", "Olive Oil", "Handmade"], rating: 4, reviews: 54, sold: 100, soldOut: true },
  { id: "collagen-drink", name: "Collagen Glow Drink", brand: "Petina", cat: "body", price: 25, img: "1612817288484-6f916006741a",
    desc: "Daily beauty drink with collagen to support skin elasticity, hair and nails from within.",
    notes: ["Collagen", "Skin", "Hair & Nails"], rating: 5, reviews: 47, sold: 40, isNew: true },
  { id: "tester-pack", name: "Perfume Tester Pack", brand: "Petina", cat: "perfume", price: 8, img: "1557827983-012eb6ea8dc1",
    desc: "Try before you commit: 5 mini testers of our most loved fragrances.",
    notes: ["5 Testers", "Discovery"], rating: 5, reviews: 70, sold: 55 },
];

/* ---------------- BRANDS ----------------
   Petina + La Roche-Posay come from the Instagram profile.
   Others are demo placeholders — edit to match real stock. */
const BRANDS = [
  { name: "Petina", tag: "Our own line", style: "logo" },
  { name: "La Roche-Posay", tag: "Dermatology", style: "bl--sans" },
  { name: "CeraVe", tag: "Skincare", style: "bl--sans" },
  { name: "Bioderma", tag: "Skincare", style: "bl--italic" },
  { name: "Vichy", tag: "Skincare", style: "bl--serif" },
  { name: "The Ordinary", tag: "Serums", style: "bl--thin" },
  { name: "Eucerin", tag: "Body care", style: "bl--serif" },
  { name: "Nuxe", tag: "Beauty oils", style: "bl--thin" },
];

const CATS = { perfume: "Perfume", pheromone: "Pheromone +18", body: "Body Care", face: "Face & Lips", hair: "Hair" };

/* ---------------- Helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => `${CURRENCY}${Number(n).toFixed(2).replace(/\.00$/, "")}`;
const findP = id => PRODUCTS.find(p => p.id === id);
const pct = p => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
const stars = r => "★".repeat(r) + "☆".repeat(5 - r);
const waLink = text => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let wishlist = store.get("petina_wish", []);

const ICON = {
  bag: '<svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
};

/* =========================================================
   PRODUCT CARD
   ========================================================= */
function badgesHTML(p) {
  const b = [];
  if (p.soldOut) b.push('<span class="badge badge--soldout">Sold out</span>');
  if (p.best && p.best <= 4) b.push('<span class="badge badge--best">Best seller</span>');
  if (p.old && !p.soldOut) b.push(`<span class="badge badge--sale">-${pct(p)}%</span>`);
  if (p.isNew) b.push('<span class="badge badge--new">New</span>');
  if (p.adult) b.push('<span class="badge badge--adult">+18</span>');
  return b.join("");
}
function priceHTML(p) {
  return `<div class="price"><strong>${money(p.price)}</strong>${p.old ? `<del>${money(p.old)}</del>` : ""}</div>`;
}
function cardHTML(p, i = 0) {
  const liked = wishlist.includes(p.id);
  return `
  <article class="card ${p.soldOut ? "is-soldout" : ""}" data-id="${p.id}" style="--d:${i * 0.06}s">
    <div class="card__media">
      <div class="card__badges">${badgesHTML(p)}</div>
      <div class="card__actions">
        <button class="${liked ? "liked" : ""}" data-like="${p.id}" aria-label="Wishlist">${ICON.heart}</button>
        <button data-quick="${p.id}" aria-label="Quick view">${ICON.eye}</button>
      </div>
      <img src="${img(p.img)}" alt="${p.name}" loading="lazy" draggable="false" />
      ${p.soldOut ? '<div class="soldout-stamp"><span>SOLD OUT</span></div>' : ""}
    </div>
    <div class="card__body">
      <div class="card__meta"><span class="card__brand">${p.brand}</span><span>${CATS[p.cat]}</span></div>
      <h3 class="card__title">${p.name}</h3>
      <p class="card__notes">${p.notes.join(" · ")}</p>
      <div class="card__rating">${stars(p.rating)}<small>(${p.reviews})</small></div>
      ${p.stock && !p.soldOut ? `<div class="stock-note">Only ${p.stock} left</div>` : `<div class="stock-note stock-note--empty" aria-hidden="true">&nbsp;</div>`}
      <div class="card__foot">
        ${priceHTML(p)}
        ${p.soldOut
          ? `<button class="add-btn add-btn--notify" data-notify="${p.id}">${ICON.bell} Notify me</button>`
          : `<button class="add-btn" data-add="${p.id}">${ICON.bag} Add</button>`}
      </div>
    </div>
  </article>`;
}

/* =========================================================
   CAROUSEL (featured)
   ========================================================= */
const track = $("#carouselTrack");
track.innerHTML = PRODUCTS.filter(p => p.featured).map(cardHTML).join("");

function cardStep() {
  const c = track.querySelector(".card");
  return c ? c.offsetWidth + parseFloat(getComputedStyle(track).gap) : 300;
}
function scrollCarousel(dir) {
  const max = track.scrollWidth - track.clientWidth - 5;
  if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0 });
  else if (dir < 0 && track.scrollLeft <= 5) track.scrollTo({ left: track.scrollWidth });
  else track.scrollBy({ left: dir * cardStep() * 2 });  // 2 cards per step
}
$("#nextBtn").onclick = () => scrollCarousel(1);
$("#prevBtn").onclick = () => scrollCarousel(-1);

function updateProgress() {
  const bar = $("#carouselProgress");
  const ratio = track.clientWidth / track.scrollWidth;
  const max = track.scrollWidth - track.clientWidth;
  const pos = max > 0 ? track.scrollLeft / max : 0;
  bar.style.width = `${ratio * 100}%`;
  bar.style.transform = `translateX(${pos * (1 / ratio - 1) * 100}%)`;
}
track.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

// autoplay (pauses on hover / touch)
let autoTimer;
const startAuto = () => { stopAuto(); autoTimer = setInterval(() => scrollCarousel(1), 4200); };
const stopAuto = () => clearInterval(autoTimer);
track.addEventListener("mouseenter", stopAuto);
track.addEventListener("mouseleave", startAuto);
track.addEventListener("touchstart", stopAuto, { passive: true });

// mouse drag to scroll
let isDown = false, startX = 0, startScroll = 0, moved = false;
track.addEventListener("mousedown", e => { isDown = true; moved = false; startX = e.pageX; startScroll = track.scrollLeft; });
window.addEventListener("mousemove", e => {
  if (!isDown) return;
  const dx = e.pageX - startX;
  if (Math.abs(dx) > 5) { moved = true; track.classList.add("dragging"); }
  track.scrollLeft = startScroll - dx;
});
window.addEventListener("mouseup", () => {
  if (!isDown) return;
  isDown = false;
  track.classList.remove("dragging");
});
track.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

/* =========================================================
   SHOWCASE (Best sellers / On sale / Sold out)
   ========================================================= */
function saleEnd() {
  // sale ends next Sunday 23:59 (rolling demo countdown)
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  d.setHours(23, 59, 59, 0);
  return d;
}
const SALE_END = saleEnd();
let countdownTimer;

function renderShowcase(tab) {
  let list;
  if (tab === "best") list = PRODUCTS.filter(p => p.best).sort((a, b) => a.best - b.best);
  if (tab === "sale") list = PRODUCTS.filter(p => p.old && !p.soldOut).sort((a, b) => pct(b) - pct(a));
  if (tab === "soldout") list = PRODUCTS.filter(p => p.soldOut);

  const [hero, ...rest] = list;
  const heroEl = $("#showcaseHero");
  const label = { best: "No. 1 Best seller", sale: `${pct(hero)}% off · Limited time`, soldout: "Sold out · Restocking soon" }[tab];

  heroEl.className = `showcase__hero ${hero.soldOut ? "is-soldout" : ""}`;
  heroEl.innerHTML = `
    <img src="${img(hero.img, 1000)}" alt="${hero.name}" />
    <span class="sh-label">${label}</span>
    ${tab === "sale" ? `<div class="countdown" id="countdown"></div>` : ""}
    <h3>${hero.name}</h3>
    <p>${hero.desc}</p>
    <div class="sh-foot">
      ${priceHTML(hero)}
      ${hero.soldOut
        ? `<button class="btn btn--gold btn--shine" data-notify="${hero.id}">${ICON.bell} Notify me on WhatsApp</button>`
        : `<button class="btn btn--gold btn--shine" data-add="${hero.id}">Add to Cart</button>`}
      <button class="btn btn--ghost-light" data-quick="${hero.id}">Details</button>
    </div>`;

  $("#showcaseList").innerHTML = rest.slice(0, 6).map((p, i) => `
    <div class="mini ${p.soldOut ? "is-soldout" : ""}" style="--d:${i * 0.08}s">
      <div class="mini__img" data-quick="${p.id}">
        <img src="${img(p.img, 300)}" alt="${p.name}" loading="lazy" />
        ${tab === "best" ? `<span class="mini__rank">${p.best}</span>` : ""}
        ${tab === "sale" ? `<span class="mini__off">-${pct(p)}%</span>` : ""}
      </div>
      <div class="mini__body">
        <small>${p.brand} · ${CATS[p.cat]}</small>
        <h4>${p.name}</h4>
        ${tab === "best" ? `<div class="mini__sold">${p.sold}% of stock sold this month</div><div class="mini__bar"><span data-w="${p.sold}"></span></div>` : ""}
        ${tab === "soldout" ? `<div class="mini__sold">Back in stock soon</div>` : ""}
        <div class="mini__row">
          ${priceHTML(p)}
          ${p.soldOut
            ? `<button class="mini__btn mini__btn--notify" data-notify="${p.id}">Notify me</button>`
            : `<button class="mini__btn" data-add="${p.id}" aria-label="Add to cart">${ICON.plus}</button>`}
        </div>
      </div>
    </div>`).join("") || `<p class="muted">More items coming soon.</p>`;

  requestAnimationFrame(() => setTimeout(() => $$(".mini__bar span").forEach(s => (s.style.width = s.dataset.w + "%")), 50));

  clearInterval(countdownTimer);
  if (tab === "sale") { tickCountdown(); countdownTimer = setInterval(tickCountdown, 1000); }
}
function tickCountdown() {
  const el = $("#countdown");
  if (!el) return;
  let s = Math.max(0, Math.floor((SALE_END - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  const pad = n => String(n).padStart(2, "0");
  el.innerHTML = [[d, "Days"], [h, "Hrs"], [m, "Min"], [s, "Sec"]].map(([v, l]) => `<div><b>${pad(v)}</b><small>${l}</small></div>`).join("");
}
function moveInk(btn) {
  const ink = $("#tabInk");
  ink.style.width = btn.offsetWidth + "px";
  ink.style.transform = `translateX(${btn.offsetLeft}px)`;
}
$$(".sc-tab").forEach(btn => btn.addEventListener("click", () => {
  $$(".sc-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  moveInk(btn);
  renderShowcase(btn.dataset.tab);
}));
renderShowcase("best");
window.addEventListener("resize", () => moveInk($(".sc-tab.active")));

/* =========================================================
   BRANDS
   ========================================================= */
$("#brandsGrid").innerHTML = BRANDS.map((b, i) => {
  const count = PRODUCTS.filter(p => p.brand === b.name).length;
  const logo = b.style === "logo"
    ? `<img src="assets/logo.jpg" alt="Petina" />`
    : `<span class="brand-tile__logo ${b.style}">${b.name}</span>`;
  return `<a href="#shop" class="brand-tile reveal" style="--d:${i * 0.06}s" data-brand="${b.name}">
      ${logo}<small>${b.tag}${count ? ` · ${count} item${count > 1 ? "s" : ""}` : " · Ask on WhatsApp"}</small>
    </a>`;
}).join("");

/* =========================================================
   SHOP GRID + FILTERS
   ========================================================= */
let currentFilter = "all", currentBrand = null;
function renderShop() {
  let list = PRODUCTS;
  if (currentFilter === "sale") list = list.filter(p => p.old);
  else if (currentFilter !== "all") list = list.filter(p => p.cat === currentFilter);
  if (currentBrand) list = list.filter(p => p.brand === currentBrand);
  // available first, sold out last
  list = [...list].sort((a, b) => (a.soldOut === b.soldOut ? 0 : a.soldOut ? 1 : -1));
  $("#shopGrid").innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<div class="shop-empty">
         <p>No ${currentBrand || ""} products listed online yet.</p>
         <a class="btn btn--wa" style="margin-top:16px" target="_blank" rel="noopener"
            href="${waLink(`Hi Petina! Do you have ${currentBrand || "this"} products available?`)}">Ask us on WhatsApp</a>
       </div>`;
  $("#brandFilter").hidden = !currentBrand;
  if (currentBrand) $("#brandFilterName").textContent = currentBrand;
}
function setFilter(f) {
  currentFilter = f;
  $$(".filter").forEach(b => b.classList.toggle("active", b.dataset.filter === f));
  renderShop();
}
$$(".filter").forEach(b => b.addEventListener("click", () => setFilter(b.dataset.filter)));
$$("[data-filter].cat-card, [data-filter-link]").forEach(a =>
  a.addEventListener("click", () => { currentBrand = null; setFilter(a.dataset.filter || a.dataset.filterLink); }));
document.addEventListener("click", e => {
  const b = e.target.closest("[data-brand]");
  if (b) { currentBrand = b.dataset.brand; setFilter("all"); }
});
$("#brandFilterClear").onclick = () => { currentBrand = null; renderShop(); };

/* =========================================================
   WISHLIST
   ========================================================= */
renderShop();

function toggleLike(id, btn) {
  wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
  store.set("petina_wish", wishlist);
  $$(`[data-like="${id}"]`).forEach(b => b.classList.toggle("liked", wishlist.includes(id)));
  toast(findP(id), wishlist.includes(id) ? "Added to your wishlist" : "Removed from wishlist");
}

/* =========================================================
   CART
   ========================================================= */
let cart = store.get("petina_cart", []).filter(i => findP(i.id) && !findP(i.id).soldOut);

const cartTotals = () => {
  const subtotal = cart.reduce((s, i) => s + findP(i.id).price * i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery, count: cart.reduce((s, i) => s + i.qty, 0) };
};

function addToCart(id, qty = 1, sourceEl) {
  const p = findP(id);
  if (!p || p.soldOut) return;
  const line = cart.find(i => i.id === id);
  line ? (line.qty += qty) : cart.push({ id, qty });
  saveCart();
  flyToCart(sourceEl, p);
  toast(p, `<b>${p.name}</b> added to cart`);
  if (sourceEl && sourceEl.classList.contains("add-btn")) {
    const html = sourceEl.innerHTML;
    sourceEl.classList.add("added");
    sourceEl.innerHTML = "Added";
    setTimeout(() => { sourceEl.classList.remove("added"); sourceEl.innerHTML = html; }, 1400);
  }
}
function setQty(id, qty) {
  const line = cart.find(i => i.id === id);
  if (!line) return;
  line.qty = qty;
  if (line.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
}
function removeItem(id) {
  const row = $(`.cart-item[data-id="${id}"]`);
  if (row) { row.classList.add("removing"); setTimeout(() => { cart = cart.filter(i => i.id !== id); saveCart(); }, 380); }
  else { cart = cart.filter(i => i.id !== id); saveCart(); }
}
function saveCart() { store.set("petina_cart", cart); renderCart(); }

function renderCart() {
  const { subtotal, delivery, total, count } = cartTotals();
  const countEl = $("#cartCount");
  countEl.textContent = count;
  countEl.classList.remove("bump"); void countEl.offsetWidth; countEl.classList.add("bump");
  $("#cartHeadCount").textContent = `(${count})`;

  $("#cartItems").innerHTML = cart.length ? cart.map(i => {
    const p = findP(i.id);
    return `<div class="cart-item" data-id="${p.id}">
      <img src="${img(p.img, 200)}" alt="${p.name}" />
      <div>
        <h4>${p.name}</h4>
        <small>${p.brand} · ${money(p.price)}</small><br/>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Decrease">−</button>
          <span>${i.qty}</span>
          <button data-inc="${p.id}" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="cart-item__right">
        <strong>${money(p.price * i.qty)}</strong>
        <button class="remove-btn" data-remove="${p.id}">Remove</button>
      </div>
    </div>`;
  }).join("") : `<div class="cart-empty">
      <img src="assets/logo.jpg" alt="" />
      <h4>Your cart is empty</h4>
      <p>Discover our natural perfumes and beauty essentials.</p>
      <a href="#shop" class="btn btn--primary" data-close-cart>Start shopping</a>
    </div>`;

  $("#cartFoot").style.display = cart.length ? "" : "none";
  $("#freeShip").style.display = cart.length ? "" : "none";
  $("#cartSubtotal").textContent = money(subtotal);
  $("#cartDelivery").textContent = delivery ? money(delivery) : "FREE";
  $("#cartTotal").textContent = money(total);
  const left = FREE_DELIVERY_FROM - subtotal;
  $("#freeShipText").innerHTML = left > 0 ? `Add <b>${money(left)}</b> more for <b>free delivery</b>` : `You've unlocked <b>free delivery</b>`;
  $("#freeShipBar").style.width = Math.min(100, (subtotal / FREE_DELIVERY_FROM) * 100) + "%";
  if (!cart.length && drawerStep === "checkout") setStep("cart");
}

/* Drawer steps: cart → checkout (details) → success */
let drawerStep = "cart";
function setStep(step) {
  drawerStep = step;
  $("#viewCart").hidden = step !== "cart";
  $("#checkoutForm").hidden = step !== "checkout";
  $("#successView").hidden = step !== "success";
  $("#drawerBack").hidden = step !== "checkout";
  $("#drawerTitle").textContent = { cart: "Your Cart", checkout: "Checkout", success: "Order ready" }[step];
  $("#cartHeadCount").hidden = step !== "cart";
  const idx = { cart: 0, checkout: 1, success: 2 }[step];
  $$("#drawerProgress span").forEach((s, i) => s.classList.toggle("is-on", i <= idx));
  $$("#drawerProgress i").forEach((s, i) => s.classList.toggle("is-on", i < idx));
  if (step === "checkout") {
    renderSummary();
    $("#formError").textContent = "";
    setTimeout(() => $("#checkoutForm [name=name]").focus({ preventScroll: true }), 350);
  }
}
function openCart() {
  if (drawerStep === "success") setStep("cart");
  $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("show"); document.body.classList.add("lock");
}
function closeCart() {
  $("#cartDrawer").classList.remove("open"); $("#overlay").classList.remove("show");
  if (!$(".modal.open")) document.body.classList.remove("lock");
  if (drawerStep === "success") setTimeout(() => setStep("cart"), 600);
}
$("#cartBtn").onclick = openCart;
$("#closeCart").onclick = closeCart;
$("#overlay").onclick = closeCart;
$("#drawerBack").onclick = () => setStep("cart");
$("#continueShopping").onclick = closeCart;
$("#clearCart").onclick = () => { cart = []; saveCart(); };

$("#cartItems").addEventListener("click", e => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.dataset.inc) setQty(t.dataset.inc, cart.find(i => i.id === t.dataset.inc).qty + 1);
  if (t.dataset.dec) setQty(t.dataset.dec, cart.find(i => i.id === t.dataset.dec).qty - 1);
  if (t.dataset.remove) removeItem(t.dataset.remove);
  if (t.hasAttribute("data-close-cart")) closeCart();
});

/* fly-to-cart animation */
function flyToCart(sourceEl, p) {
  const cartBtn = $("#cartBtn");
  const card = sourceEl?.closest(".card, .mini, .showcase__hero, .quick, .spotlight, .tester");
  const srcImg = card?.querySelector("img");
  if (!srcImg) { cartBtn.classList.add("shake"); setTimeout(() => cartBtn.classList.remove("shake"), 600); return; }
  const r = srcImg.getBoundingClientRect(), c = cartBtn.getBoundingClientRect();
  const fly = document.createElement("img");
  fly.src = img(p.img, 200);
  fly.className = "fly-img";
  const size = Math.min(110, r.width);
  Object.assign(fly.style, { width: size + "px", height: size + "px", left: r.left + r.width / 2 - size / 2 + "px", top: r.top + r.height / 2 - size / 2 + "px" });
  document.body.appendChild(fly);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    Object.assign(fly.style, { left: c.left + c.width / 2 - 10 + "px", top: c.top + c.height / 2 - 10 + "px", width: "20px", height: "20px", opacity: ".4" });
  }));
  setTimeout(() => { fly.remove(); cartBtn.classList.add("shake"); setTimeout(() => cartBtn.classList.remove("shake"), 600); }, 850);
}

/* =========================================================
   GLOBAL CLICK DELEGATION (add / quick view / like / notify)
   ========================================================= */
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { e.preventDefault(); addToCart(add.dataset.add, Number(add.dataset.qty || 1), add); return; }
  const quick = e.target.closest("[data-quick]");
  if (quick) { e.preventDefault(); openQuick(quick.dataset.quick); return; }
  const like = e.target.closest("[data-like]");
  if (like) { e.preventDefault(); toggleLike(like.dataset.like, like); return; }
  const notify = e.target.closest("[data-notify]");
  if (notify) {
    e.preventDefault();
    const p = findP(notify.dataset.notify);
    window.open(waLink(`Hi Petina, please notify me when "${p.name}" is back in stock. Thank you!`), "_blank");
  }
});

/* =========================================================
   QUICK VIEW
   ========================================================= */
function openQuick(id) {
  const p = findP(id);
  let qty = 1;
  $("#quickContent").innerHTML = `
    <div class="quick__img"><img src="${img(p.img, 900)}" alt="${p.name}" /></div>
    <div>
      <div class="card__badges" style="position:static;flex-direction:row;flex-wrap:wrap">${badgesHTML(p)}</div>
      <h3>${p.name}</h3>
      <div class="card__rating">${stars(p.rating)}<small>(${p.reviews} reviews)</small></div>
      ${priceHTML(p)}
      <p>${p.desc}</p>
      <div class="quick__notes">${p.notes.map(n => `<span>${n}</span>`).join("")}</div>
      ${p.soldOut
        ? `<button class="btn btn--primary" data-notify="${p.id}">${ICON.bell} Notify me when available</button>`
        : `<div class="quick__buy">
            <div class="qty"><button id="qDec">−</button><span id="qVal">1</span><button id="qInc">+</button></div>
            <button class="btn btn--primary btn--shine" id="qAdd" data-qty="1" data-add="${p.id}">Add to Cart</button>
          </div>`}
      <p style="font-size:.85rem">Delivery all over Lebanon · Free over ${money(FREE_DELIVERY_FROM)}<br/>Tester available on request</p>
    </div>`;
  if (!p.soldOut) {
    const upd = () => { $("#qVal").textContent = qty; $("#qAdd").dataset.qty = qty; };
    $("#qInc").onclick = () => { qty++; upd(); };
    $("#qDec").onclick = () => { qty = Math.max(1, qty - 1); upd(); };
  }
  openModal("#quickModal");
}

/* =========================================================
   MODALS
   ========================================================= */
function openModal(sel) { $(sel).classList.add("open"); $(sel).setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); }
function closeModal(m) {
  m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
  if (!$(".modal.open") && !$("#cartDrawer").classList.contains("open")) document.body.classList.remove("lock");
}
$$(".modal").forEach(m => m.addEventListener("click", e => {
  if (e.target === m || e.target.closest("[data-close]")) closeModal(m);
}));
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  $$(".modal.open").forEach(closeModal);
  closeCart();
});

/* =========================================================
   CHECKOUT → WHATSAPP
   ========================================================= */
$("#checkoutBtn").onclick = () => { if (cart.length) setStep("checkout"); };

function renderSummary() {
  const { subtotal, delivery, total, count } = cartTotals();
  $("#sumCount").textContent = `${count} item${count === 1 ? "" : "s"}`;
  $("#summaryItems").innerHTML = cart.map(i => {
    const p = findP(i.id);
    return `<div class="summary-item"><img src="${img(p.img, 120)}" alt="" /><div>${p.name}<small>Qty ${i.qty} × ${money(p.price)}</small></div><strong>${money(p.price * i.qty)}</strong></div>`;
  }).join("");
  $("#sumSubtotal").textContent = money(subtotal);
  $("#sumDelivery").textContent = delivery ? money(delivery) : "FREE";
  $("#sumTotal").textContent = money(total);
}

$("#checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  let ok = true;
  $$("[required]", form).forEach(f => {
    const bad = !f.value.trim();
    f.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  const phoneOk = /^[+\d][\d\s-]{6,}$/.test((data.phone || "").trim());
  if (data.phone && !phoneOk) { form.phone.classList.add("invalid"); ok = false; }
  if (!ok) { $("#formError").textContent = "Please fill in all required fields correctly."; return; }
  $("#formError").textContent = "";

  const { subtotal, delivery, total } = cartTotals();
  const orderId = "PT-" + Date.now().toString(36).toUpperCase().slice(-6);
  const lines = cart.map((i, n) => {
    const p = findP(i.id);
    return `${n + 1}. ${p.name} (${p.brand})\n    ${i.qty} × ${money(p.price)} = ${money(p.price * i.qty)}`;
  });
  const msg = [
    `*NEW ORDER · PETINA*`,
    `Order #${orderId}`,
    ``,
    `*Name:* ${data.name.trim()}`,
    `*Phone:* ${data.phone.trim()}`,
    `*Address:* ${data.address.trim()}`,
    `*Payment:* ${data.payment}`,
    ``,
    `*Items:*`,
    ...lines,
    ``,
    `Subtotal: ${money(subtotal)}`,
    `Delivery: ${delivery ? money(delivery) : "FREE"}`,
    `*TOTAL: ${money(total)}*`,
    data.notes?.trim() ? `\n*Notes:* ${data.notes.trim()}` : null,
  ].filter(l => l !== null).join("\n").replace(/\n{3,}/g, "\n\n");

  const url = waLink(msg);
  $("#orderId").textContent = "#" + orderId;
  $("#resendWa").href = url;
  window.open(url, "_blank");

  // save last order locally, empty the cart, show confirmation
  store.set("petina_last_order", { orderId, data, cart, total, date: new Date().toISOString() });
  cart = []; saveCart(); form.reset();
  setStep("success");
});
$$("#checkoutForm input").forEach(f => f.addEventListener("input", () => f.classList.remove("invalid")));

/* =========================================================
   TOAST
   ========================================================= */
let toastTimer;
function toast(p, html) {
  const t = $("#toast");
  t.innerHTML = `${p ? `<img src="${img(p.img, 100)}" alt="" />` : ""}<span>${html}</span>`;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

/* =========================================================
   UI: preloader, header, nav, reveal, counters, parallax…
   ========================================================= */
window.addEventListener("load", () => {
  setTimeout(() => { $("#preloader").classList.add("done"); document.body.classList.add("loaded"); startAuto(); updateProgress(); moveInk($(".sc-tab.active")); }, 1300);
});
// safety: never get stuck on the preloader
setTimeout(() => { $("#preloader").classList.add("done"); document.body.classList.add("loaded"); }, 4000);

$("#year").textContent = new Date().getFullYear();

// header + back-to-top + active nav
const header = $("#header"), toTop = $("#toTop");
const sections = $$("main section[id]");
window.addEventListener("scroll", () => {
  const y = scrollY;
  header.classList.toggle("scrolled", y > 30);
  toTop.classList.toggle("show", y > 700);
  let current = "home";
  sections.forEach(s => { if (y >= s.offsetTop - 160) current = s.id; });
  $$(".nav__link").forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
}, { passive: true });
toTop.onclick = () => scrollTo({ top: 0 });

// mobile nav
$("#burger").onclick = () => { $("#burger").classList.toggle("open"); $("#nav").classList.toggle("open"); };
$$(".nav__link").forEach(l => l.addEventListener("click", () => { $("#burger").classList.remove("open"); $("#nav").classList.remove("open"); }));

// reveal on scroll (also picks up dynamically added .reveal nodes)
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
}), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach(el => io.observe(el));

// animated counters
const counterIO = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, end = +el.dataset.count, suffix = el.dataset.suffix || "";
  const t0 = performance.now(), dur = 1800;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(end * eased) + suffix;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  counterIO.unobserve(el);
}), { threshold: 0.6 });
$$("[data-count]").forEach(el => counterIO.observe(el));

// hero mouse parallax
const heroVisual = $("#heroVisual");
if (matchMedia("(hover: hover)").matches) {
  $(".hero").addEventListener("mousemove", e => {
    const x = (e.clientX / innerWidth - 0.5), y = (e.clientY / innerHeight - 0.5);
    $$("[data-depth]", heroVisual).forEach(el => {
      const d = +el.dataset.depth;
      el.style.transform = `translate(${x * d}px, ${y * d}px)`;
    });
  });
}

// falling sunflower petals
const petals = $("#petals");
for (let i = 0; i < 14; i++) {
  const s = document.createElement("span");
  s.style.left = Math.random() * 100 + "%";
  s.style.animationDuration = 9 + Math.random() * 10 + "s";
  s.style.animationDelay = -Math.random() * 15 + "s";
  s.style.setProperty("--x", (Math.random() * 200 - 100) + "px");
  s.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
  s.style.scale = 0.5 + Math.random() * 0.8;
  petals.appendChild(s);
}

// 3D tilt on product cards (desktop)
if (matchMedia("(hover: hover)").matches) {
  document.addEventListener("mousemove", e => {
    const card = e.target.closest?.(".shop-grid .card");
    $$(".shop-grid .card.tilting").forEach(c => { if (c !== card) { c.style.transform = ""; c.classList.remove("tilting"); } });
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.classList.add("tilting");
    card.style.transform = `translateY(-10px) perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
  });
}

// reviews slider
const reviews = $$(".review"), dotsWrap = $("#reviewDots");
let rIdx = 0, rTimer;
reviews.forEach((_, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", `Review ${i + 1}`);
  b.onclick = () => { showReview(i); restartReviews(); };
  dotsWrap.appendChild(b);
});
function showReview(i) {
  reviews[rIdx].classList.remove("active");
  reviews[rIdx].classList.add("leaving");
  const prev = reviews[rIdx];
  setTimeout(() => prev.classList.remove("leaving"), 800);
  rIdx = i;
  reviews[rIdx].classList.add("active");
  $$("button", dotsWrap).forEach((d, k) => d.classList.toggle("active", k === rIdx));
}
const restartReviews = () => { clearInterval(rTimer); rTimer = setInterval(() => showReview((rIdx + 1) % reviews.length), 5000); };
$$("button", dotsWrap)[0].classList.add("active");
restartReviews();

// FAQ accordion
$$(".faq__q").forEach(q => q.addEventListener("click", () => {
  const item = q.parentElement, open = item.classList.contains("open");
  $$(".faq__item").forEach(i => i.classList.remove("open"));
  if (!open) item.classList.add("open");
}));

// image fallback
document.addEventListener("error", e => {
  if (e.target.tagName === "IMG" && !e.target.dataset.fallback) {
    e.target.dataset.fallback = 1;
    e.target.src = "assets/logo.jpg";
  }
}, true);

renderCart();
