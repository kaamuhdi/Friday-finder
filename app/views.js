// Rendering for the deal board and the deal detail page.
// Pure functions: they take data and return HTML strings. No network
// calls, no external assets — everything on the page comes from data.js.

export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return d.was - d.price;
}

export function verdictClass(v) {
  if (v === "NEW LOW") return "v-new";
  if (v === "STRONG DEAL") return "v-strong";
  return "v-routine";
}

export function verdictRank(v) {
  return v === "NEW LOW" ? 0 : v === "STRONG DEAL" ? 1 : 2;
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    timeZone: "Asia/Jakarta",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }) + " WIB";
}

function card(d) {
  return `
  <article class="card">
    <div class="card-top">
      <span class="badge store">${esc(d.store)}</span>
      <span class="badge cat">${esc(d.category)}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>
    <div class="price-row">
      <span class="price">${money(d.price)}</span>
      <span class="was"><s>${money(d.was)}</s></span>
      <span class="off">-${pct(d)}%</span>
    </div>
    <p class="save-line">You save ${money(saved(d))}</p>
    <p class="verdict ${verdictClass(d.verdict)}">${esc(d.verdict)}</p>
    <p class="evidence">${esc(d.evidence)}</p>
    <p class="checked">Checked ${checkedLabel(d.checked)} · ${esc(d.source)}</p>
    <div class="card-actions">
      <a class="btn store-btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <a class="btn ghost-btn" href="#/deal/${esc(d.id)}">Details</a>
    </div>
  </article>`;
}

export function boardView(list) {
  if (!list.length) {
    return `
    <div class="empty">
      <h2>No deals match those filters</h2>
      <p>Try clearing the search or widening the discount filter.</p>
      <p><a href="#/">Show all deals</a></p>
    </div>`;
  }
  return `<div class="grid">${list.map(card).join("")}</div>`;
}

export function detailView(d, others) {
  const rel = others
    .filter((o) => o.id !== d.id && o.category === d.category)
    .slice(0, 3);
  return `
  <div class="detail">
    <p class="back"><a href="#/">← Back to all deals</a></p>
    <div class="detail-head">
      <div>
        <span class="badge store">${esc(d.store)}</span>
        <span class="badge cat">${esc(d.category)}</span>
        <h2>${esc(d.title)}</h2>
      </div>
      <p class="verdict ${verdictClass(d.verdict)} big">${esc(d.verdict)}</p>
    </div>
    <div class="detail-prices">
      <div><span class="label">Sale price</span><span class="price big-price">${money(d.price)}</span></div>
      <div><span class="label">Usual price</span><span class="was big-was"><s>${money(d.was)}</s></span></div>
      <div><span class="label">Discount</span><span class="off big-off">-${pct(d)}%</span></div>
      <div><span class="label">You save</span><span class="save-amount">${money(saved(d))}</span></div>
    </div>
    <h3>Why this verdict</h3>
    <p class="evidence long">${esc(d.evidence)}</p>
    ${d.note ? `<h3>Cross-store check</h3><p class="note">${esc(d.note)}</p>` : ""}
    <h3>How the price was checked</h3>
    <p class="checked long">Read ${checkedLabel(d.checked)} in ${esc(d.source)}. Prices move
    during Black Friday — the store page is the final word.</p>
    <p><a class="btn store-btn big-btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a></p>
    ${rel.length ? `
    <h3>More in ${esc(d.category)}</h3>
    <div class="grid">${rel.map(card).join("")}</div>` : ""}
  </div>`;
}
