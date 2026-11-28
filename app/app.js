'use strict';
(() => {
  const N = Nest;
  const e = N.escape;
  const routes = [
    { id: 'dashboard', name: 'Overview', icon: 'grid' },
    { id: 'planner', name: 'Budget planner', icon: 'planner' },
    { id: 'tracker', name: 'Transactions', icon: 'wallet' },
    { id: 'goals', name: 'Savings goals', icon: 'target' },
    { id: 'bills', name: 'Bills & reminders', icon: 'bill' },
    { id: 'reports', name: 'Reports', icon: 'chart' }
  ];
  const content = document.getElementById('content');
  const dialog = document.getElementById('editor');
  const dialogContent = document.getElementById('dialog-content');
  let trackerFilters = { query: '', category: 'all' };
  let previousFocus = null;
  let toastTimer;
  function currentRoute() {
    const route = location.hash.slice(1);
    return routes.some(item => item.id === route) ? route : 'dashboard';
  }
  function render() {
    const route = currentRoute();
    document.getElementById('navigation').innerHTML = routes.map(item => `<a href="#${item.id}" class="nav-link ${route === item.id ? 'active' : ''}" ${route === item.id ? 'aria-current="page"' : ''}>${N.icon(item.icon, 18)}<span>${item.name}</span></a>`).join('');
    document.getElementById('breadcrumb').textContent = routes.find(item => item.id === route).name;
    document.title = `${routes.find(item => item.id === route).name} · Nestwell`;
    document.getElementById('currency').value = N.state.currency;
    document.querySelector('.local-pill').innerHTML = `<span class="status-dot"></span>${N.storageAvailable ? 'Saved on this device' : 'Changes kept for this visit'}`;
    document.getElementById('rate-note').textContent = N.state.currency === 'CNY'
      ? 'Sample household · All amounts in CNY'
      : `Fixed demo rate · ¥1 = ${N.state.currency === 'USD' ? '$0.14' : '€0.13'} · All amounts in ${N.state.currency}`;
    content.innerHTML = route === 'tracker' ? NestViews.tracker(trackerFilters) : NestViews[route]();
  }
  function toast(message) {
    const element = document.getElementById('toast');
    clearTimeout(toastTimer);
    element.textContent = message;
    element.classList.add('show');
    toastTimer = setTimeout(() => element.classList.remove('show'), 3400);
  }
  function showDialog(title, description, fields, submitLabel, submit, danger = false) {
    previousFocus = document.activeElement;
    dialogContent.innerHTML = `<div class="dialog-header"><h2 id="dialog-title">${e(title)}</h2><button data-close aria-label="Close dialog">×</button></div><p class="dialog-description">${description}</p><form class="dialog-form">${fields}<p id="form-error" class="form-error" role="alert"></p><div class="dialog-actions"><button type="button" class="button" data-close>Cancel</button><button type="submit" class="button primary ${danger ? 'danger-button' : ''}">${e(submitLabel)}</button></div></form>`;
    dialog.showModal();
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      try {
        submit(Object.fromEntries(new FormData(event.currentTarget)));
        dialog.close();
        render();
      } catch (error) {
        document.getElementById('form-error').textContent = error.message;
      }
    });
    const first = dialog.querySelector('input, select');
    if (first) first.focus();
  }
  function categoryOptions(selected, excluded) {
    return N.state.categories.filter(item => item.id !== excluded).map(item => `<option value="${item.id}" ${selected === item.id ? 'selected' : ''}>${e(item.name)}</option>`).join('');
  }
  const field = (label, input) => `<label class="field"><span>${label}</span>${input}</label>`;
  const amountField = (value = '', label = 'Amount') => field(`${label} (${N.state.currency})`, `<input name="amount" type="number" min="0.01" max="999999999" step="0.01" inputmode="decimal" required value="${value}">`);
  function transactionEditor(id, type = 'expense') {
    const item = N.state.transactions.find(record => record.id === id);
    type = item?.type || type;
    const editing = Boolean(item);
    const date = item?.date || `${N.state.month}-${String(N.currentDay()).padStart(2, '0')}`;
    showDialog(
      editing ? 'A little adjustment.' : type === 'income' ? 'A welcome addition.' : 'Every little thing.',
      `${editing ? 'Update this household entry.' : 'Record an entry and your budget updates straight away.'} Amounts are entered in ${N.state.currency}.`,
      `<div class="form-row">${field('Entry type', `<select name="type" id="entry-type"><option value="expense" ${type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${type === 'income' ? 'selected' : ''}>Income</option></select>`)}${amountField(item ? N.convert(item.amount).toFixed(2) : '')}</div>
      ${field('Category', `<select name="category" id="entry-category" ${type === 'income' ? 'disabled' : ''}>${categoryOptions(item?.category)}</select>`)}
      ${field('What was it for?', `<input name="note" maxlength="100" required value="${e(item?.note || '')}" autocomplete="off">`)}
      ${field('Date', `<input name="date" type="date" min="2000-01-01" max="2099-12-31" required value="${date}">`)}
      <p class="form-help">An entry belongs to its date's month. Income is kept separate from spending categories.</p>`,
      editing ? 'Save changes' : type === 'income' ? 'Record income' : 'Add expense',
      data => {
        N.saveTransaction(data, id);
        toast(editing ? 'Entry updated. Everything is in balance.' : 'Entry added to your household.');
      }
    );
    document.getElementById('entry-type').addEventListener('change', event => {
      document.getElementById('entry-category').disabled = event.target.value === 'income';
      dialog.querySelector('button[type="submit"]').textContent = editing ? 'Save changes' : event.target.value === 'income' ? 'Record income' : 'Add expense';
    });
  }
  function categoryEditor(id) {
    const category = N.category(id);
    showDialog(
      category ? 'Make a little room.' : 'Room for something new.',
      'Category plans apply to every month. Your actual amounts always come from that month’s transactions.',
      `${field('Category name', `<input name="name" maxlength="35" required value="${e(category?.name || '')}">`)}
      ${field(`Planned amount (${N.state.currency})`, `<input name="planned" type="number" min="0" max="999999999" step="0.01" required inputmode="decimal" value="${category ? N.convert(category.planned).toFixed(2) : ''}">`)}
      <p class="form-help">Set a realistic limit. Zero is fine for a category you aren't planning to use.</p>`,
      category ? 'Save plan' : 'Add category',
      data => { N.saveCategory(data, id); toast('Your spending plan has been updated.'); }
    );
  }
  function deleteCategory(id) {
    const category = N.category(id);
    if (!category) return;
    if (N.state.categories.length < 2) { toast('Keep at least one category for your household.'); return; }
    const count = N.state.transactions.filter(item => item.category === id).length;
    showDialog(
      'Keep the story. Move the category.',
      `Remove <strong>${e(category.name)}</strong> from the plan. Its ${count} transactions and any recurring bills will move to the category you choose.`,
      field('Move records to', `<select name="replacement">${categoryOptions('', id)}</select>`),
      'Move records & delete',
      data => { N.deleteCategory(id, data.replacement); toast('Category removed. Your records are safe.'); },
      true
    );
  }
  function deleteTransaction(id) {
    const item = N.state.transactions.find(record => record.id === id);
    if (!item) return;
    showDialog(
      'Remove this entry?',
      `<strong>${e(item.note)}</strong><br>${N.money(item.amount, 2)} · ${N.shortDate(item.date)}. Your totals will update immediately.`,
      '<p class="form-help">This removes the record from this device. It does not change a bank account.</p>',
      'Delete entry',
      () => { N.deleteTransaction(id); toast('Entry removed. Totals updated.'); },
      true
    );
  }
  function fundGoal(id) {
    const goal = N.state.goals.find(item => item.id === id);
    showDialog(
      'A small step forward.',
      `Add a contribution to <strong>${e(goal.name)}</strong>. You've already set aside ${N.money(goal.saved)}.`,
      `${amountField()}<p class="form-help">Record money you have already saved. This updates the goal only, so it won't count twice as household spending.</p>`,
      'Add to our goal',
      data => { N.fundGoal(id, data.amount); toast('A little closer to something good.'); }
    );
  }
  const actions = {
    expense: () => transactionEditor(),
    income: () => transactionEditor(undefined, 'income'),
    category: () => categoryEditor(),
    'edit-transaction': transactionEditor,
    'delete-transaction': deleteTransaction,
    'edit-category': categoryEditor,
    'delete-category': deleteCategory,
    'fund-goal': fundGoal,
    'toggle-bill': id => { N.toggleBill(id); render(); toast('Bill checklist updated.'); },
    'previous-month': () => { N.shiftMonth(-1); render(); },
    'next-month': () => { N.shiftMonth(1); render(); }
  };
  document.addEventListener('click', event => {
    if (event.target.closest('.skip-link')) {
      event.preventDefault();
      content.focus();
      return;
    }
    if (event.target.closest('[data-close]')) { dialog.close(); return; }
    const control = event.target.closest('[data-action]');
    if (control && actions[control.dataset.action]) actions[control.dataset.action](control.dataset.id);
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'currency') {
      N.setCurrency(event.target.value);
      render();
    }
    if (event.target.id === 'month-picker') {
      N.setMonth(event.target.value);
      render();
    }
    if (event.target.id === 'transaction-category') {
      trackerFilters.category = event.target.value;
      render();
    }
  });
  document.addEventListener('input', event => {
    if (event.target.id !== 'transaction-search') return;
    const cursor = event.target.selectionStart;
    trackerFilters.query = event.target.value;
    render();
    const input = document.getElementById('transaction-search');
    input.focus();
    if (cursor !== null) input.setSelectionRange(cursor, cursor);
  });
  document.getElementById('reset-demo').addEventListener('click', () => {
    showDialog(
      'A fresh little start?',
      'Restore the original November sample household. This removes any entries, plan edits, goal contributions, and bill checks you added on this device.',
      '<p class="form-help">The original sample data will appear in CNY. This cannot be undone.</p>',
      'Reset sample data',
      () => { N.reset(); trackerFilters = { query: '', category: 'all' }; toast('The sample household is ready for a fresh start.'); },
      true
    );
  });
  dialog.addEventListener('close', () => { if (previousFocus?.isConnected) previousFocus.focus(); });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
