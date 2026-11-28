// App state, filters, sorting and hash routing.
// Board route: "" or "#/" — the deal grid with working filters.
// Detail route: "#/deal/<id>" — one deal, full facts.

import { deals, categories, stores } from "./data.js";
import { boardView, detailView, pct, saved, verdictRank } from "./views.js";

const state = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  verdict: "All",
  sort: "discount",
};

const app = document.getElementById("app");
const statsEl = document.getElementById("stats");
const countEl = document.getElementById("count");

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (pct(d) < state.minDiscount) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pct(b) - pct(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a) || pct(b) - pct(a),
    verdict: (a, b) => verdictRank(a.verdict) - verdictRank(b.verdict) || pct(b) - pct(a),
    price: (a, b) => a.price - b.price,
  }[state.sort];
  return list.sort(by);
}

function renderStats() {
  const best = Math.max(...deals.map(pct));
  const total = deals.reduce((s, d) => s + saved(d), 0);
  statsEl.textContent =
    `${deals.length} deals checked today · best cut −${best}% · ` +
    `$${total.toLocaleString("en-US", { maximumFractionDigits: 0 })} total savings on this board`;
}

function render() {
  renderStats();
  const hash = location.hash;
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const d = deals.find((x) => x.id === m[1]);
    if (d) {
      countEl.textContent = d.title;
      app.innerHTML = detailView(d, deals);
      window.scrollTo(0, 0);
      return;
    }
  }
  const list = applyFilters();
  countEl.textContent = `Showing ${list.length} of ${deals.length} deals`;
  app.innerHTML = boardView(list);
}

function fillSelect(id, items) {
  const el = document.getElementById(id);
  for (const item of items) {
    const o = document.createElement("option");
    o.value = item;
    o.textContent = item;
    el.appendChild(o);
  }
}

fillSelect("f-category", ["All", ...categories]);
fillSelect("f-store", ["All", ...stores]);

document.getElementById("f-search").addEventListener("input", (e) => {
  state.q = e.target.value;
  render();
});
document.getElementById("f-category").addEventListener("change", (e) => {
  state.category = e.target.value;
  render();
});
document.getElementById("f-store").addEventListener("change", (e) => {
  state.store = e.target.value;
  render();
});
document.getElementById("f-discount").addEventListener("change", (e) => {
  state.minDiscount = Number(e.target.value);
  render();
});
document.getElementById("f-verdict").addEventListener("change", (e) => {
  state.verdict = e.target.value;
  render();
});
document.getElementById("f-sort").addEventListener("change", (e) => {
  state.sort = e.target.value;
  render();
});

window.addEventListener("hashchange", render);
render();
