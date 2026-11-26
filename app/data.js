/* Hearth & Ledger — the household's figures for November 2026.
   One place holds every number the site shows, so the dashboard, the
   budget planner, the expenses list, the goals and the reports can
   never disagree with each other. Amounts are US dollars. */

const HL_DATA = {
  monthLabel: 'November 2026',
  household: 'Maya & Jordan Alvarez, with Leo (9) and Nina (6)',
  income: [
    { source: "Maya's salary", amount: 3200 },
    { source: "Jordan's freelance", amount: 1450 },
    { source: 'Other income', amount: 200 }
  ],
  incomeTotal: 4850,
  savingsTransfer: 800,

  /* Budgeted and spent per category. The twelve rows sum to
     $3,770 budgeted and $3,670 spent. */
  categories: [
    { name: 'Housing', budget: 1450, spent: 1450, color: '#1d5c46' },
    { name: 'Groceries', budget: 650, spent: 620, color: '#e8a33d' },
    { name: 'Utilities', budget: 230, spent: 210, color: '#4a90a4' },
    { name: 'Transport', budget: 300, spent: 285, color: '#7a5c9e' },
    { name: 'Dining out', budget: 150, spent: 180, color: '#c65d3b' },
    { name: 'Kids & school', budget: 250, spent: 240, color: '#5a8a4d' },
    { name: 'Health', budget: 180, spent: 165, color: '#3e7a6e' },
    { name: 'Entertainment', budget: 130, spent: 120, color: '#a4713b' },
    { name: 'Clothing', budget: 100, spent: 95, color: '#8a6d8f' },
    { name: 'Subscriptions', budget: 70, spent: 68, color: '#6b7f59' },
    { name: 'Household', budget: 150, spent: 140, color: '#9c7b4f' },
    { name: 'Misc', budget: 110, spent: 97, color: '#77808a' }
  ],

  /* Money actually spent this month, in date order. */
  transactions: [
    { id: 't01', date: 'Nov 2', desc: 'GreenMart groceries', category: 'Groceries', amount: 86.40 },
    { id: 't02', date: 'Nov 3', desc: 'City Power electric', category: 'Utilities', amount: 128.00 },
    { id: 't03', date: 'Nov 5', desc: 'Rent', category: 'Housing', amount: 1450.00 },
    { id: 't04', date: 'Nov 7', desc: 'Fuel', category: 'Transport', amount: 42.00 },
    { id: 't05', date: 'Nov 9', desc: 'School supplies', category: 'Kids & school', amount: 64.50 },
    { id: 't06', date: 'Nov 11', desc: 'Bistro dinner', category: 'Dining out', amount: 54.00 },
    { id: 't07', date: 'Nov 14', desc: 'Pharmacy', category: 'Health', amount: 38.20 },
    { id: 't08', date: 'Nov 16', desc: 'Cinema', category: 'Entertainment', amount: 28.00 },
    { id: 't09', date: 'Nov 18', desc: 'GreenMart groceries', category: 'Groceries', amount: 74.10 },
    { id: 't10', date: 'Nov 21', desc: 'Internet', category: 'Utilities', amount: 59.00 },
    { id: 't11', date: 'Nov 23', desc: 'Kids shoes', category: 'Clothing', amount: 52.00 },
    { id: 't12', date: 'Nov 25', desc: 'Farmers market', category: 'Groceries', amount: 41.30 },
    { id: 't13', date: 'Nov 26', desc: 'Bus pass', category: 'Transport', amount: 30.00 },
    { id: 't14', date: 'Nov 27', desc: 'Streaming', category: 'Subscriptions', amount: 14.99 }
  ],

  bills: [
    { name: 'Electric', amount: 132, due: 'Dec 3' },
    { name: 'Internet', amount: 59, due: 'Dec 5' },
    { name: 'Water', amount: 48, due: 'Dec 8' },
    { name: 'Car insurance', amount: 112, due: 'Dec 12' }
  ],

  goals: [
    { name: 'Emergency fund', saved: 4250, target: 6000, note: 'Six months of essentials, nearly there.' },
    { name: 'Family vacation', saved: 1120, target: 1800, note: 'A week at the coast next summer.' },
    { name: 'New car down payment', saved: 1650, target: 5000, note: 'Replacing the old sedan in 2027.' }
  ],

  /* Total spending per month, June through November. */
  trend: [
    { month: 'Jun', spent: 3420 },
    { month: 'Jul', spent: 3580 },
    { month: 'Aug', spent: 3490 },
    { month: 'Sep', spent: 3710 },
    { month: 'Oct', spent: 3640 },
    { month: 'Nov', spent: 3670 }
  ],

  insights: [
    { title: 'Groceries are holding steady', body: 'Groceries averaged $598 a month over the last 3 months, 4% under the $650 budget. The weekly shop is doing its job.' },
    { title: 'Subscriptions add up quietly', body: 'Subscriptions total $68 a month. Cancelling the $14 music trial nobody uses saves $168 a year.' },
    { title: 'Dining out needs a brake', body: 'Dining out is $30 over its $150 budget. Cooking at home twice more this month covers it exactly.' }
  ]
};

/* Sums the site derives from the figures above, so no view ever
   hard-codes a total that could drift from its rows. */
function hlTotals() {
  const budgeted = HL_DATA.categories.reduce((s, c) => s + c.budget, 0);
  const spent = HL_DATA.categories.reduce((s, c) => s + c.spent, 0);
  const left = HL_DATA.incomeTotal - spent - HL_DATA.savingsTransfer;
  return { budgeted, spent, remaining: budgeted - spent, left, savings: HL_DATA.savingsTransfer };
}

function hlMoney(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function hlMoneyCents(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
