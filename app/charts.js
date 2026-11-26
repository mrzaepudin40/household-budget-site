/* Hearth & Ledger — charts. Every chart is plain SVG or CSS built
   from the figures in data.js: no chart library, no images, nothing
   fetched. The donut is stroked circle segments; the bars are
   rectangles whose heights come straight from the numbers. */

function hlDonut(categories, size) {
  const total = categories.reduce((s, c) => s + c.spent, 0);
  const r = 78;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = categories.map((c) => {
    const frac = total ? c.spent / total : 0;
    const len = frac * circ;
    const piece =
      '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + c.color +
      '" stroke-width="34" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '" />\n';
    offset += len;
    return piece;
  }).join('');
  const pct = (c) => total ? Math.round((c.spent / total) * 100) : 0;
  const legend = categories.map((c) =>
    '<li><span class="swatch" style="background:' + c.color + '"></span>' +
    c.name + ' <b>' + hlMoney(c.spent) + '</b> · ' + pct(c) + '%</li>'
  ).join('');
  return '<div class="donut-wrap">' +
    '<svg class="donut" width="' + size + '" height="' + size + '" viewBox="0 0 200 200" role="img" aria-label="Spending by category">' +
    '<g transform="rotate(-90 100 100)">' + arcs + '</g>' +
    '<text x="100" y="96" text-anchor="middle" class="donut-total">' + hlMoney(total) + '</text>' +
    '<text x="100" y="118" text-anchor="middle" class="donut-label">spent in November</text>' +
    '</svg>' +
    '<ul class="legend">' + legend + '</ul></div>';
}

function hlProgressBar(pct, color) {
  const safe = Math.max(0, Math.min(100, pct));
  return '<div class="bar" role="img" aria-label="' + Math.round(safe) + ' percent">' +
    '<div class="bar-fill" style="width:' + safe.toFixed(1) + '%;background:' + (color || '#1d5c46') + '"></div></div>';
}

/* A horizontal spent-vs-budgeted bar for one category: the full
   length is the budget, the fill is what is spent, and the part
   past the end turns red when the category is over budget. */
function hlBudgetBar(category) {
  const pct = category.budget ? (category.spent / category.budget) * 100 : 0;
  const over = category.spent > category.budget;
  const fill = over ? '#c0392b' : category.color;
  const width = Math.min(100, pct);
  return '<div class="bar budget-bar' + (over ? ' over' : '') + '">' +
    '<div class="bar-fill" style="width:' + width.toFixed(1) + '%;background:' + fill + '"></div></div>' +
    '<span class="bar-note">' + hlMoney(category.spent) + ' of ' + hlMoney(category.budget) +
    (over ? ' — $' + (category.spent - category.budget) + ' over' : '') + '</span>';
}

/* Monthly spending, June to November, as a column chart. */
function hlMonthlyBars(trend) {
  const max = Math.max.apply(null, trend.map((t) => t.spent));
  const cols = trend.map((t) => {
    const h = Math.round((t.spent / max) * 150);
    const current = t.month === 'Nov';
    return '<div class="mcol' + (current ? ' current' : '') + '">' +
      '<span class="mval">' + hlMoney(t.spent) + '</span>' +
      '<div class="mbar" style="height:' + h + 'px"></div>' +
      '<span class="mlab">' + t.month + '</span></div>';
  }).join('');
  return '<div class="monthly">' + cols + '</div>';
}
