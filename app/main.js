/* Hearth & Ledger — router and interactions. Hash routes switch
   pages; every control on the page really works: the budget planner
   edits its totals live, the expense list filters, adds and deletes,
   the goals take $50 at a time, and the report downloads a summary.
   Added expenses and goal top-ups are kept in localStorage, guarded
   so a browser that refuses storage still runs the site. */

window.__shotReady = false;

const HL_STORE = {
  added: 'hl-added-expenses',
  deleted: 'hl-deleted-expenses',
  goals: 'hl-goal-topups'
};

function hlRead(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function hlWrite(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable: keep going in memory */ }
}

/* The working state: the month's own transactions, plus anything
   the household added on this device, minus anything deleted. */
const HL_STATE = {
  filter: 'All',
  transactions: HL_DATA.transactions.slice(),
  goals: HL_DATA.goals.map((g) => ({ name: g.name, saved: g.saved, target: g.target, note: g.note }))
};

(function loadStored() {
  const added = hlRead(HL_STORE.added);
  if (Array.isArray(added)) HL_STATE.transactions = HL_STATE.transactions.concat(added);
  const deleted = hlRead(HL_STORE.deleted);
  if (Array.isArray(deleted) && deleted.length) {
    HL_STATE.transactions = HL_STATE.transactions.filter((x) => deleted.indexOf(x.id) === -1);
  }
  const topups = hlRead(HL_STORE.goals);
  if (topups && typeof topups === 'object') {
    HL_STATE.goals.forEach((g, i) => { if (typeof topups[i] === 'number') g.saved = topups[i]; });
  }
})();

function hlRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  return HL_VIEWS[path] ? path : '/';
}

function hlNav() {
  const path = hlRoute();
  const links = document.querySelectorAll('.nav a');
  links.forEach((a) => {
    const href = a.getAttribute('href');
    if (href === '#' + path) a.classList.add('active'); else a.classList.remove('active');
  });
}

function hlRender() {
  window.__shotReady = false;
  const path = hlRoute();
  const app = document.getElementById('app');
  app.innerHTML = HL_VIEWS[path](HL_STATE);
  hlNav();
  window.requestAnimationFrame(function () {
    window.setTimeout(function () { window.__shotReady = true; }, 60);
  });
}

function hlRefreshExpensesTotal() {
  const list = HL_STATE.transactions.filter((x) => HL_STATE.filter === 'All' || x.category === HL_STATE.filter);
  const total = list.reduce((s, x) => s + x.amount, 0);
  const el = document.getElementById('exp-total');
  if (el) el.textContent = hlMoneyCents(total);
}

/* One delegated listener handles every control on every page. */
document.addEventListener('click', function (ev) {
  const chip = ev.target.closest('[data-filter]');
  if (chip) {
    HL_STATE.filter = chip.getAttribute('data-filter');
    hlRender();
    return;
  }
  const del = ev.target.closest('[data-del]');
  if (del) {
    const id = del.getAttribute('data-del');
    HL_STATE.transactions = HL_STATE.transactions.filter((x) => x.id !== id);
    const deleted = hlRead(HL_STORE.deleted) || [];
    if (deleted.indexOf(id) === -1) { deleted.push(id); hlWrite(HL_STORE.deleted, deleted); }
    const added = (hlRead(HL_STORE.added) || []).filter((x) => x.id !== id);
    hlWrite(HL_STORE.added, added);
    hlRender();
    return;
  }
  const goalBtn = ev.target.closest('[data-goal]');
  if (goalBtn) {
    const i = Number(goalBtn.getAttribute('data-goal'));
    HL_STATE.goals[i].saved += 50;
    const topups = {};
    HL_STATE.goals.forEach((g, j) => { topups[j] = g.saved; });
    hlWrite(HL_STORE.goals, topups);
    hlRender();
    return;
  }
  if (ev.target.closest('#download-summary')) {
    hlDownloadSummary();
  }
});

/* Budget inputs update their row and the footer totals live. */
document.addEventListener('input', function (ev) {
  const input = ev.target.closest('.budget-input');
  if (!input) return;
  const i = Number(input.getAttribute('data-cat'));
  const value = Math.max(0, Number(input.value) || 0);
  HL_DATA.categories[i].budget = value;
  const row = input.closest('tr');
  const spent = HL_DATA.categories[i].spent;
  const remaining = value - spent;
  const cells = row.querySelectorAll('td');
  cells[3].textContent = (remaining < 0 ? '−' : '') + hlMoney(Math.abs(remaining)) + (remaining < 0 ? ' over' : '');
  cells[3].classList.toggle('over-text', remaining < 0);
  const bar = row.querySelector('.bar-cell');
  if (bar) bar.innerHTML = hlBudgetBar(HL_DATA.categories[i]);
  const t = hlTotals();
  const fb = document.getElementById('foot-budgeted');
  if (fb) fb.textContent = hlMoney(t.budgeted + t.savings);
  const fr = document.getElementById('foot-remaining');
  if (fr) fr.textContent = hlMoney(t.remaining);
  const fn = document.getElementById('foot-note');
  if (fn) fn.textContent = 'Categories: ' + hlMoney(t.budgeted) + ' budgeted, ' + hlMoney(t.spent) + ' spent';
});

/* The add-expense form: validate, add the row, save it, re-render. */
document.addEventListener('submit', function (ev) {
  if (!ev.target || ev.target.id !== 'add-expense') return;
  ev.preventDefault();
  const form = ev.target;
  const desc = form.desc.value.trim();
  const amount = Number(form.amount.value);
  const category = form.category.value;
  const dateRaw = form.date.value;
  if (!desc || !(amount > 0) || !dateRaw) return;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = dateRaw.split('-');
  const dateLabel = months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  const item = { id: 'u' + Date.now(), date: dateLabel, desc: desc, category: category, amount: Math.round(amount * 100) / 100 };
  HL_STATE.transactions.push(item);
  const added = hlRead(HL_STORE.added) || [];
  added.push(item);
  hlWrite(HL_STORE.added, added);
  hlRender();
  const note = document.getElementById('add-note');
  if (note) note.textContent = 'Added ' + desc + ' (' + hlMoneyCents(item.amount) + ') to ' + category + '.';
});

function hlDownloadSummary() {
  const t = hlTotals();
  const lines = [
    'HEARTH & LEDGER — November 2026 month summary',
    '',
    'Household: ' + HL_DATA.household,
    '',
    'Income: ' + hlMoney(HL_DATA.incomeTotal) + ' (salary ' + hlMoney(3200) + ', freelance ' + hlMoney(1450) + ', other ' + hlMoney(200) + ')',
    'Spending: ' + hlMoney(t.spent) + ' of ' + hlMoney(t.budgeted) + ' budgeted',
    'Saved: ' + hlMoney(t.savings) + ' (' + ((t.savings / HL_DATA.incomeTotal) * 100).toFixed(1) + '% of income)',
    'Left to spend: ' + hlMoney(t.left),
    '',
    'Spending by category:'
  ];
  HL_DATA.categories.forEach((c) => lines.push('  ' + c.name + ': ' + hlMoney(c.spent) + ' of ' + hlMoney(c.budget) + ' budgeted'));
  lines.push('', 'Goals:');
  HL_STATE.goals.forEach((g) => lines.push('  ' + g.name + ': ' + hlMoney(g.saved) + ' of ' + hlMoney(g.target) + ' (' + Math.round((g.saved / g.target) * 100) + '%)'));
  lines.push('', 'Worth knowing:');
  HL_DATA.insights.forEach((x) => lines.push('  - ' + x.title + '. ' + x.body));
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hearth-and-ledger-november-2026.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

window.addEventListener('hashchange', hlRender);
hlRender();
