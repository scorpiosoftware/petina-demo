/* =========================================================
   PETINA - Home page (needs common.js loaded first)
   ========================================================= */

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
  return `<a href="shop.html?brand=${encodeURIComponent(b.name)}" class="brand-tile reveal" style="--d:${i * 0.06}s">
      ${logo}<small>${b.tag}${count ? ` · ${count} item${count > 1 ? "s" : ""}` : " · Ask on WhatsApp"}</small>
    </a>`;
}).join("");

/* =========================================================
   SHOP PREVIEW (first 8 products; full catalogue on shop.html)
   ========================================================= */
const HOME_SHOP_LIMIT = 8;
let currentFilter = "all";
function renderShop() {
  let list = PRODUCTS;
  if (currentFilter === "sale") list = list.filter(p => p.old);
  else if (currentFilter !== "all") list = list.filter(p => p.cat === currentFilter);
  const total = list.length;
  // available first, sold out last
  list = [...list].sort((a, b) => (a.soldOut === b.soldOut ? 0 : a.soldOut ? 1 : -1)).slice(0, HOME_SHOP_LIMIT);
  $("#shopGrid").innerHTML = list.map(cardHTML).join("");
  const q = currentFilter === "all" ? "" : currentFilter === "sale" ? "?deal=sale" : `?cat=${currentFilter}`;
  $("#shopAll").href = "shop.html" + q;
  $("#shopAll").textContent = `View all ${total} product${total === 1 ? "" : "s"}`;
}
function setFilter(f) {
  currentFilter = f;
  $$(".filter").forEach(b => b.classList.toggle("active", b.dataset.filter === f));
  renderShop();
}
$$(".filter").forEach(b => b.addEventListener("click", () => setFilter(b.dataset.filter)));
renderShop();

/* =========================================================
   UI: preloader, header, nav, reveal, counters, parallax…
   ========================================================= */
window.addEventListener("load", () => {
  setTimeout(() => { $("#preloader").classList.add("done"); document.body.classList.add("loaded"); startAuto(); updateProgress(); moveInk($(".sc-tab.active")); }, 1300);
});
// safety: never get stuck on the preloader
setTimeout(() => { $("#preloader").classList.add("done"); document.body.classList.add("loaded"); }, 4000);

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
