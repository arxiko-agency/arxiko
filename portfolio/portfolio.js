/* ARXIKO portfolio category pages — rendering logic. Project data lives in projects-data.js */
const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
const COPY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;

function card(it, ratio) {
  const tags = (it.tags || []).map(t => `<li>${esc(t)}</li>`).join("");
  const live = !!it.demo;
  const open = (inner, cls = "") => live
    ? `<a class="${cls}" href="${esc(it.demo)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(it.title)} — view live demo">${inner}</a>`
    : inner;
  const badge = live ? `<span class="badge live">Live Website</span>` : "";
  const media = `<div class="project-media ${ratio === "tall" ? "tall" : ""}">${badge}<img src="${esc(it.img)}" alt="${esc(it.title)} preview" loading="lazy" width="${ratio === "tall" ? 768 : 1200}" height="${ratio === "tall" ? 1024 : 750}"></div>`;
  const link = live
    ? `<a class="demo" href="${esc(it.demo)}" target="_blank" rel="noopener noreferrer">View Live Demo ${ARROW}</a>
       <button type="button" class="copy-link" data-url="${esc(it.demo)}" aria-label="Copy link to ${esc(it.title)} demo">${COPY} <span>Copy link</span></button>`
    : `<span class="design-only">Design photo</span>`;
  return `<div class="reveal"><article class="project${live ? " is-live" : ""}">
    ${open(media, "media-link")}
    <div class="project-body">
      <p class="project-type">${esc(it.type)}</p>
      <h3>${esc(it.title)}</h3>
      <p>${esc(it.desc)}</p>
      ${tags ? `<ul class="tags" aria-label="Features">${tags}</ul>` : ""}
      <div class="project-links">${link}</div>
    </div></article></div>`;
}

function ctaCard() {
  return `<div class="reveal"><div class="pf-cta">
    <h3>Need a design made for you?</h3>
    <p>Tell us about your business or event and we will build it in your style.</p>
    <a class="btn btn-primary btn-sm" href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">Request a custom design ${ARROW}</a>
  </div></div>`;
}

function grid(items, ratio) {
  return `<div class="project-grid">${items.map(i => card(i, ratio)).join("")}${ctaCard()}</div>`;
}

/* copy the demo link so it can be sent to a customer */
document.addEventListener("click", async e => {
  const b = e.target.closest(".copy-link"); if (!b) return;
  const url = b.dataset.url, label = b.querySelector("span");
  try { await navigator.clipboard.writeText(url); }
  catch { const t = document.createElement("textarea"); t.value = url; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
  label.textContent = "Link copied"; b.classList.add("done");
  clearTimeout(b._t); b._t = setTimeout(() => { label.textContent = "Copy link"; b.classList.remove("done"); }, 2000);
});

/* 3D tilt on hover, same feel as the main page cards (mouse only) */
function enhance(root) {
  root.querySelectorAll(".reveal:not(.in)").forEach(el => {
    if (reduce || !("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    io.observe(el);
  });
  if (reduce || !fine) return;
  root.querySelectorAll("article.project").forEach(a => {
    a.addEventListener("pointermove", e => {
      const r = a.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      a.style.transition = "transform .12s ease-out,border-color .3s,box-shadow .3s";
      a.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    a.addEventListener("pointerleave", () => {
      a.style.transition = "transform .5s cubic-bezier(.22,1,.36,1),border-color .3s,box-shadow .3s";
      a.style.transform = "";
    });
  });
}

const io = "IntersectionObserver" in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" })
  : null;

const key = document.body.dataset.page;
const page = PAGES[key];
const app = document.getElementById("app");

/* page heading, categories bar, tab title */
const CATS = [
  { key: "business", file: "business-websites.html", label: "Business Websites" },
  { key: "invitations", file: "digital-invitations.html", label: "Digital Invitations" },
  { key: "qr", file: "qr-digital-menu.html", label: "QR Digital Menu" },
  { key: "cards", file: "digital-visiting-cards.html", label: "Visiting Cards" }
];
if (page) {
  document.title = page.title + " — ARXIKO";
  document.querySelector('meta[name="description"]').content = page.lead;
  document.getElementById("pf-title").textContent = page.title;
  document.getElementById("pf-lead").textContent = page.lead;
  document.getElementById("pf-cats").innerHTML = CATS.map(c =>
    `<a class="pill" href="${c.file}"${c.key === key ? ' aria-current="page"' : ""}>${esc(c.label)}</a>`).join("");
}

function render() {
  if (page.groups) {
    const ids = page.groups.map(g => g.id);
    const tabs = document.getElementById("subtabs");
    tabs.hidden = false;
    app.setAttribute("role", "tabpanel"); app.tabIndex = 0;
    tabs.innerHTML = page.groups.map(g =>
      `<button class="pill" role="tab" id="tab-${g.id}" aria-controls="panel" data-id="${g.id}">${esc(g.label)} <small>${g.items.length}</small></button>`).join("");
    const show = (id, push) => {
      const g = page.groups.find(x => x.id === id) || page.groups[0];
      tabs.querySelectorAll(".pill").forEach(b => b.setAttribute("aria-selected", String(b.dataset.id === g.id)));
      app.setAttribute("aria-labelledby", "tab-" + g.id);
      app.innerHTML = grid(g.items, page.ratio);
      app.classList.remove("is-entering"); void app.offsetWidth; app.classList.add("is-entering");
      enhance(app);
      if (push) history.replaceState(null, "", "#" + g.id);
    };
    tabs.addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) show(b.dataset.id, true); });
    tabs.addEventListener("keydown", e => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const cur = ids.indexOf(tabs.querySelector('[aria-selected="true"]').dataset.id);
      const next = ids[(cur + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length];
      show(next, true); document.getElementById("tab-" + next).focus();
    });
    window.addEventListener("hashchange", () => show(location.hash.slice(1), false));
    show(location.hash.slice(1), false);
  } else {
    app.innerHTML = grid(page.items, page.ratio);
    enhance(app);
  }
}

if (page && app) {
  fetch("data.json?t=" + Date.now(), { cache: "no-store" })
    .then(r => r.json())
    .then(d => {
      const of = c => d.items.filter(i => i.cat === c);
      if (page.groups) page.groups.forEach(g => g.items = of(g.id));
      else page.items = of(key);
      render();
    })
    .catch(() => render());
}

/* header + mobile menu */
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 40);
onScroll(); addEventListener("scroll", onScroll, { passive: true });
const MENU_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16"/><path d="M4 16h16"/></svg>';
const X_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const toggle = document.querySelector(".menu-toggle"), menu = document.getElementById("mobile-menu");
const setMenu = open => {
  menu.hidden = !open; toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  toggle.innerHTML = open ? X_ICON : MENU_ICON;
  document.body.style.overflow = open ? "hidden" : "";
};
toggle.addEventListener("click", () => setMenu(menu.hidden));
addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.querySelector(".to-top").addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
document.querySelectorAll(".pf-head .reveal").forEach(el => requestAnimationFrame(() => el.classList.add("in")));
