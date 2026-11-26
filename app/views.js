/* Hearth & Ledger — the five pages. Each view is a function that
   returns its HTML from the figures in data.js; the router in
   main.js drops the result into the page and wires up the controls.
   Nothing here fetches anything: every number is already on the page. */

function hlEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function viewDashboard() {
  const t = hlTotals();
  const top = HL_DATA.categories.slice().sort((a, b) => b.budget - a.budget).slice(0, 5);
  const recent = HL_DATA.transactions.slice(-8).reverse();
  const topBars = top.map((c) =>
    '<div class="topcat"><span class="topcat-name">' + c.name + '</span>' +
    hlBudgetBar(c) + '</div>'
  ).join('');
  const billRows = HL_DATA.bills.map((b) =>
    '<li><span>' + b.name + '</span><b>' + hlMoney(b.amount) + '</b><span class="due">due ' + b.due + '</span></li>'
  ).join('');
  const txRows = recent.map((x) =>
    '<tr><td>' + x.date + '</td><td>' + hlEscape(x.desc) + '</td><td>' + x.category + '</td><td class="num">' + hlMoneyCents(x.amount) + '</td></tr>'
  ).join('');
  return '' +
    '<section class="hero"><h1>November at a glance</h1>' +
    '<p class="household">' + HL_DATA.household + '</p></section>' +
    '<section class="cards">' +
    '<div class="card big"><span class="card-label">Monthly income</span><span class="card-num">' + hlMoney(HL_DATA.incomeTotal) + '</span><span class="card-sub">Salary $3,200 · Freelance $1,450 · Other $200</span></div>' +
    '<div class="card big"><span class="card-label">Spent so far</span><span class="card-num">' + hlMoney(t.spent) + '</span><span class="card-sub">of ' + hlMoney(t.budgeted) + ' budgeted</span></div>' +
    '<div class="card big"><span class="card-label">Saved</span><span class="card-num">' + hlMoney(t.savings) + '</span><span class="card-sub">Transfer to savings, 16.5% of income</span></div>' +
    '<div class="card big accent"><span class="card-label">Left to spend</span><span class="card-num">' + hlMoney(t.left) + '</span><span class="card-sub">until 30 November</span></div>' +
    '</section>' +
    '<section class="grid2">' +
    '<div class="card"><h2>Where the money went</h2>' + hlDonut(HL_DATA.categories, 200) + '</div>' +
    '<div class="card"><h2>Biggest budgets</h2>' + topBars + '</div>' +
    '</section>' +
    '<section class="grid2">' +
    '<div class="card"><h2>Upcoming bills</h2><ul class="bills">' + billRows + '</ul>' +
    '<p class="note">Next four bills total <b>' + hlMoney(351) + '</b> — already set aside from this month\u2019s income.</p></div>' +
    '<div class="card"><h2>Recent spending</h2><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' + txRows + '</tbody></table>' +
    '<p class="more"><a href="#/expenses">See all expenses &rarr;</a></p></div>' +
    '</section>' +
    '<p class="insight"><b>This month:</b> Dining out is $30 over budget — cooking twice more at home covers it.</p>';
}

function viewBudget() {
  const rows = HL_DATA.categories.map((c, i) => {
    const remaining = c.budget - c.spent;
    const over = remaining < 0;
    return '<tr><td>' + c.name + '</td>' +
      '<td><label class="sr" for="bud-' + i + '">Budget for ' + c.name + '</label>' +
      '<input id="bud-' + i + '" class="budget-input" type="number" min="0" step="5" value="' + c.budget + '" data-cat="' + i + '"></td>' +
      '<td class="num">' + hlMoney(c.spent) + '</td>' +
      '<td class="num' + (over ? ' over-text' : '') + '">' + (over ? '−' : '') + hlMoney(Math.abs(remaining)) + (over ? ' over' : '') + '</td>' +
      '<td class="bar-cell">' + hlBudgetBar(c) + '</td></tr>';
  }).join('');
  const t = hlTotals();
  return '' +
    '<section class="hero"><h1>Budget planner</h1>' +
    '<p class="lede">Set what each part of the household may cost this month. Change any budget and the totals below update at once.</p></section>' +
    '<div class="card"><table class="budget-table"><thead><tr><th>Category</th><th>Budgeted</th><th>Spent</th><th>Remaining</th><th>Progress</th></tr></thead><tbody>' +
    rows +
    '<tr class="savings-row"><td>Savings transfer</td><td class="num">' + hlMoney(HL_DATA.savingsTransfer) + '</td><td class="num">' + hlMoney(HL_DATA.savingsTransfer) + '</td><td class="num">$0</td><td><span class="bar-note">Planned transfer, not spending</span></td></tr>' +
    '</tbody><tfoot><tr><td>Plan total</td><td class="num" id="foot-budgeted">' + hlMoney(t.budgeted + t.savings) + '</td><td class="num" id="foot-spent">' + hlMoney(t.spent + t.savings) + '</td><td class="num" id="foot-remaining">' + hlMoney(t.remaining) + '</td><td><span class="bar-note" id="foot-note">Categories: ' + hlMoney(t.budgeted) + ' budgeted, ' + hlMoney(t.spent) + ' spent</span></td></tr></tfoot></table>' +
    '<p class="note">Left to spend is <b>' + hlMoney(t.left) + '</b>: income ' + hlMoney(HL_DATA.incomeTotal) + ' minus spending ' + hlMoney(t.spent) + ' minus the $800 savings transfer. Dining out is the only category over budget, by $30.</p></div>';
}

function viewExpenses(state) {
  const cats = ['All'].concat(HL_DATA.categories.map((c) => c.name));
  const buttons = cats.map((c) =>
    '<button class="chip' + (state.filter === c ? ' active' : '') + '" data-filter="' + hlEscape(c) + '">' + c + '</button>'
  ).join('');
  const list = state.transactions.filter((x) => state.filter === 'All' || x.category === state.filter);
  const rows = list.map((x) =>
    '<tr><td>' + hlEscape(x.date) + '</td><td>' + hlEscape(x.desc) + '</td><td>' + x.category + '</td><td class="num">' + hlMoneyCents(x.amount) + '</td>' +
    '<td><button class="del" data-del="' + x.id + '" aria-label="Delete ' + hlEscape(x.desc) + '">Delete</button></td></tr>'
  ).join('');
  const total = list.reduce((s, x) => s + x.amount, 0);
  const options = HL_DATA.categories.map((c) => '<option>' + c.name + '</option>').join('');
  return '' +
    '<section class="hero"><h1>Expenses</h1>' +
    '<p class="lede">Every purchase this month, in one list. Filter it, add a new one, or delete a mistake — the total follows along.</p></section>' +
    '<div class="card"><div class="chips" role="group" aria-label="Filter by category">' + buttons + '</div>' +
    '<p class="month-total">Showing <b>' + list.length + '</b> expense' + (list.length === 1 ? '' : 's') + ' · Listed total <b id="exp-total">' + hlMoneyCents(total) + '</b></p>' +
    '<table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<p class="note">The month\u2019s full spending is <b>' + hlMoney(hlTotals().spent) + '</b> — the rest is recurring charges and purchases not itemised here.</p></div>' +
    '<div class="card"><h2>Add an expense</h2>' +
    '<form id="add-expense" class="add-form">' +
    '<label>Description<input name="desc" type="text" required maxlength="60" placeholder="e.g. Weekly shop"></label>' +
    '<label>Amount<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>' +
    '<label>Category<select name="category">' + options + '</select></label>' +
    '<label>Date<input name="date" type="date" value="2026-11-27" required></label>' +
    '<button type="submit" class="btn">Add expense</button>' +
    '</form><p class="note" id="add-note">Added expenses are saved on this device, so they are still here when you come back.</p></div>';
}

function viewGoals(state) {
  const cards = state.goals.map((g, i) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return '<div class="card goal-card"><h2>' + g.name + '</h2>' +
      '<p class="goal-nums"><b>' + hlMoney(g.saved) + '</b> of ' + hlMoney(g.target) + ' · ' + pct + '%</p>' +
      hlProgressBar(pct, '#1d5c46') +
      '<p class="note">' + g.note + '</p>' +
      '<button class="btn" data-goal="' + i + '">+ $50 to this goal</button></div>';
  }).join('');
  const rate = ((HL_DATA.savingsTransfer / HL_DATA.incomeTotal) * 100).toFixed(1);
  return '' +
    '<section class="hero"><h1>Goals &amp; savings</h1>' +
    '<p class="lede">Three things the family is saving for. Add $50 to any goal and watch its bar move.</p></section>' +
    '<p class="insight">You save <b>' + rate + '% of income</b> (' + hlMoney(HL_DATA.savingsTransfer) + ' of ' + hlMoney(HL_DATA.incomeTotal) + ').</p>' +
    '<section class="grid3">' + cards + '</section>';
}

function viewReports() {
  const cats = HL_DATA.categories.slice().sort((a, b) => b.spent - a.spent);
  const list = cats.map((c) =>
    '<li><span>' + c.name + '</span><span class="bar-inline">' + hlProgressBar(c.budget ? (c.spent / c.budget) * 100 : 0, c.color) + '</span><b>' + hlMoney(c.spent) + '</b></li>'
  ).join('');
  const insights = HL_DATA.insights.map((x) =>
    '<li><b>' + x.title + '.</b> ' + x.body + '</li>'
  ).join('');
  return '' +
    '<section class="hero"><h1>Reports</h1>' +
    '<p class="lede">Six months of spending, side by side, and what the numbers are actually saying.</p></section>' +
    '<div class="card"><h2>Spending by month</h2>' + hlMonthlyBars(HL_DATA.trend) +
    '<p class="note">November spending is $3,670 — $30 above October, and $160 above the six-month average of $3,510.</p></div>' +
    '<div class="card"><h2>Where November went, by category</h2><ul class="breakdown">' + list + '</ul></div>' +
    '<div class="card"><h2>Three things worth knowing</h2><ol class="insights">' + insights + '</ol>' +
    '<button class="btn" id="download-summary">Download month summary</button>' +
    '<p class="note">Downloads a plain-text summary of November — income, spending, savings and the three insights — made on the spot, with no network.</p></div>';
}

const HL_VIEWS = {
  '/': viewDashboard,
  '/budget': viewBudget,
  '/expenses': viewExpenses,
  '/goals': viewGoals,
  '/reports': viewReports
};
