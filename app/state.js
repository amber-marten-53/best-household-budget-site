'use strict';
window.Nest = (() => {
  const key = 'nestwell-household-v1';
  const copy = value => JSON.parse(JSON.stringify(value));
  let state = copy(NestSeed);
  let storageAvailable = true;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && stored.version === 1 && Array.isArray(stored.transactions) && Array.isArray(stored.categories)) state = stored;
  } catch { storageAvailable = false; }
  const rates = { CNY: 1, USD: 0.14, EUR: 0.13 };
  const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
  const convert = amount => amount * rates[state.currency];
  const fromDisplay = amount => round(Number(amount) / rates[state.currency]);
  const money = (amount, decimals = 0) => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: state.currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals
  }).format(convert(amount));
  const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const monthName = (month = state.month, short = false) => new Intl.DateTimeFormat('en-US', {
    month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(`${month}-02T12:00:00Z`));
  const shortDate = date => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  const daysInMonth = (month = state.month) => new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const currentDay = () => state.month === '2026-11'
    ? Math.max(28, ...state.transactions.filter(item => item.date.startsWith(state.month)).map(item => Number(item.date.slice(8))))
    : daysInMonth();
  const billDay = bill => Math.min(bill.day, daysInMonth());
  const transactions = () => state.transactions.filter(item => item.date.slice(0, 7) === state.month);
  const expenses = () => transactions().filter(item => item.type === 'expense');
  const sum = list => round(list.reduce((total, item) => total + item.amount, 0));
  const spent = () => sum(expenses());
  const income = () => sum(transactions().filter(item => item.type === 'income'));
  const balance = () => round(income() - spent());
  const savingsRate = () => income() > 0 ? round(balance() / income() * 100) : 0;
  const category = id => state.categories.find(item => item.id === id);
  const categorySpent = id => sum(expenses().filter(item => item.category === id));
  const planned = () => round(state.categories.reduce((total, item) => total + item.planned, 0));
  const remaining = () => round(planned() - spent());
  const percentage = (part, whole) => whole > 0 ? Math.round(part / whole * 100) : part > 0 ? 100 : 0;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); storageAvailable = true; }
    catch { storageAvailable = false; }
  }
  function setCurrency(value) {
    if (!Object.hasOwn(rates, value)) return;
    state.currency = value;
    save();
  }
  function setMonth(value) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return;
    state.month = value;
    save();
  }
  function shiftMonth(direction) {
    const date = new Date(`${state.month}-02T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + direction);
    setMonth(date.toISOString().slice(0, 7));
  }
  function newId(prefix) { return prefix + state.nextId++; }
  function saveTransaction(data, id) {
    const amount = fromDisplay(data.amount);
    if (!(amount > 0) || !Number.isFinite(amount)) throw new Error('Enter an amount greater than zero.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error('Choose a date for this entry.');
    if (data.type === 'expense' && !category(data.category)) throw new Error('Choose an expense category.');
    const entry = {
      id: id || newId('t'), date: data.date, type: data.type,
      category: data.type === 'income' ? 'salary' : data.category,
      amount, note: data.note.trim().slice(0, 100) || (data.type === 'income' ? 'Household income' : 'Household expense')
    };
    const index = state.transactions.findIndex(item => item.id === id);
    if (index >= 0) state.transactions[index] = entry;
    else state.transactions.push(entry);
    state.month = data.date.slice(0, 7);
    save();
  }
  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(item => item.id !== id);
    save();
  }
  function saveCategory(data, id) {
    const name = data.name.trim().slice(0, 35);
    const amount = fromDisplay(data.planned);
    if (!name || !Number.isFinite(amount) || amount < 0) throw new Error('Give the category a name and a valid planned amount.');
    if (state.categories.some(item => item.id !== id && item.name.toLowerCase() === name.toLowerCase())) throw new Error('That category already exists.');
    const existing = category(id);
    if (existing) { existing.name = name; existing.planned = amount; }
    else state.categories.push({ id: newId('c'), name, planned: amount, color: '#73958a', icon: 'basket' });
    save();
  }
  function deleteCategory(id, replacement) {
    if (!category(replacement) || id === replacement) throw new Error('Choose another category to keep your records.');
    state.transactions.forEach(item => { if (item.category === id) item.category = replacement; });
    state.bills.forEach(item => { if (item.category === id) item.category = replacement; });
    // Reclassify the reference summary as well; its household total stays identical.
    if (Object.hasOwn(state.comparison.categories, id)) {
      state.comparison.categories[replacement] = round((state.comparison.categories[replacement] || 0) + state.comparison.categories[id]);
      delete state.comparison.categories[id];
    }
    state.categories = state.categories.filter(item => item.id !== id);
    save();
  }
  function fundGoal(id, amount) {
    const goal = state.goals.find(item => item.id === id);
    const value = fromDisplay(amount);
    if (!goal || !Number.isFinite(value) || value <= 0) throw new Error('Enter a positive contribution.');
    goal.saved = round(goal.saved + value);
    save();
  }
  function toggleBill(id) {
    const bill = state.bills.find(item => item.id === id);
    if (!bill) return;
    bill.paid = bill.paid.includes(state.month) ? bill.paid.filter(month => month !== state.month) : [...bill.paid, state.month];
    save();
  }
  function reset() { state = copy(NestSeed); save(); }
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10H5V10m4 10v-7h6v7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    planner: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4m8-4v4M4 10h16m-12 4h3m3 0h2m-8 3h3"/>',
    wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7m0 5h-6v5h6m-3-2.5h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3m3 5h6m-6 4h6m-6 4h3"/>',
    chart: '<path d="M4 3v18h17M8 16v-5m5 5V6m5 10v-8"/>',
    basket: '<path d="m7 9 5-6 5 6M3 9h18l-2 11H5L3 9m5 4v3m4-3v3m4-3v3"/>',
    car: '<path d="m5 8 2-5h10l2 5m-15 9V9h16v8H4m3 0v3m10-3v3M7 12h1m8 0h1"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z"/>',
    cup: '<path d="M4 8h12v7a5 5 0 0 1-10 0V8m10 1h3a3 3 0 0 1 0 6h-3M4 22h15M8 2v2m4-2v2"/>',
    heart: '<path d="M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-5 6 8 15 8 15S25 11 20 5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="m12 2 8 4v6c0 6-8 10-8 10S4 18 4 12V6l8-4Zm-4 9 3 3 5-6"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    edit: '<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6Z"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    leaf: '<path d="M20 3C9 2 2 7 5 15c7 7 17-2 15-12ZM4 21 15 9"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>'
  };
  const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.basket}</svg>`;
  return {
    get state() { return state; }, get storageAvailable() { return storageAvailable; },
    money, convert, fromDisplay, round, escape, monthName, shortDate, daysInMonth, currentDay, billDay,
    transactions, expenses, sum, spent, income, balance, savingsRate, category, categorySpent,
    planned, remaining, percentage, setCurrency, setMonth, shiftMonth, saveTransaction,
    deleteTransaction, saveCategory, deleteCategory, fundGoal, toggleBill, reset, icon
  };
})();
