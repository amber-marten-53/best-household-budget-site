'use strict';
window.NestViews = (() => {
  const N = Nest;
  const C = NestCharts;
  const e = N.escape;
  const arrow = () => N.icon('arrow', 16);
  const badge = (icon, color = '') => `<span class="icon-tile"${color ? ` style="color:${color};background:${color}14"` : ''}>${N.icon(icon)}</span>`;
  const actionLink = (route, text) => `<a class="panel-link" href="#${route}">${text} ${arrow()}</a>`;
  function monthControls() {
    return `<div class="month-switch"><button data-action="previous-month" aria-label="Previous month">‹</button><label><span class="sr-only">Budget month</span><input id="month-picker" type="month" value="${N.state.month}" aria-label="Budget month"></label><button data-action="next-month" aria-label="Next month">›</button></div>`;
  }
  function heading(title, description, action = 'expense', actionText = 'Add expense') {
    return `<div class="page-heading"><div><div class="eyebrow">A LITTLE ROOM FOR LIVING</div><h1>${title}</h1><p>${description}</p></div><div class="page-actions">${monthControls()}${action ? `<button class="button primary" data-action="${action}">${N.icon('plus', 17)}<span>${actionText}</span></button>` : ''}</div></div>`;
  }
  function stat(label, value, caption, icon, extra = '') {
    return `<article class="stat ${extra}"><div class="stat-top"><span>${label}</span>${N.icon(icon, 17)}</div><strong>${value}</strong><div class="stat-caption">${caption}</div></article>`;
  }
  function metrics() {
    return `<div class="stats">
      ${stat('Household income', N.money(N.income()), `${N.transactions().filter(item => item.type === 'income').length} income entries this month`, 'wallet')}
      ${stat('Total spending', N.money(N.spent()), `${N.expenses().length} everyday moments, accounted for`, 'basket')}
      ${stat('Available balance', N.money(N.balance()), 'Income minus your spending', 'leaf', 'balance-stat')}
      ${stat('Savings rate', N.savingsRate().toFixed(1) + '<small>%</small>', 'Of income still in your pocket', 'target')}
    </div>`;
  }
  function categoryRow(category, compact = false) {
    const actual = N.categorySpent(category.id);
    const percent = N.percentage(actual, category.planned);
    return `<div class="category-row ${compact ? 'compact' : ''}">${badge(category.icon, category.color)}<div class="category-detail"><div class="row-between"><strong>${e(category.name)}</strong><span>${N.money(actual)} <span class="muted">/ ${N.money(category.planned)}</span></span></div>${C.progress(actual, category.planned, category.color)}</div>${compact ? '' : `<span class="usage ${percent > 100 ? 'over' : ''}">${percent}%</span>`}</div>`;
  }
  function billItem(bill) {
    const paid = bill.paid.includes(N.state.month);
    return `<div class="bill-item"><span class="date-tile"><small>${N.monthName(N.state.month, true).split(' ')[0]}</small>${N.billDay(bill)}</span><div class="bill-name"><strong>${e(bill.name)}</strong><span>${paid ? 'Paid for this month' : bill.autopay ? 'Automatic payment' : 'Manual payment'}</span></div><strong>${N.money(bill.amount)}</strong></div>`;
  }
  function dashboard() {
    const left = N.remaining();
    const upcoming = N.state.bills.filter(bill => !bill.paid.includes(N.state.month)).sort((a, b) => a.day - b.day);
    const goal = N.state.goals[0];
    const remainingDays = Math.max(1, N.daysInMonth() - N.currentDay());
    const planUsage = N.percentage(N.spent(), N.planned());
    return `${heading('Your month, in balance.', `A clear view of ${N.monthName()}. A little more peace of mind.`)}
      ${metrics()}
      <div class="dashboard-middle">
        <section class="panel chart-panel"><div class="panel-heading"><div><h2>The rhythm of your month</h2><p>Cumulative spending, one day at a time</p></div><span class="soft-tag">${planUsage}% of plan</span></div><div class="chart-legend"><span><i class="legend-line green"></i>Actual spending</span><span><i class="legend-line dashed"></i>Budget pace</span></div>${C.spendingLine()}</section>
        <section class="breathing-room"><div class="room-top"><span class="eyebrow">ROOM TO BREATHE</span>${N.icon('leaf', 24)}</div><h2>${N.money(Math.max(0, left))}</h2><p>${left >= 0 ? 'left in your spending plan' : 'Your plan needs a little care'}</p><div class="room-divider"></div><div class="room-insight">${N.icon(left >= 0 ? 'check' : 'plus', 17)}<span>${left >= 0 ? `${N.money(left / remainingDays)} a day for the ${remainingDays} days left` : `${N.money(-left)} over your current plan`}</span></div><a href="#planner">Give every amount a purpose ${arrow()}</a><span class="room-orbit" aria-hidden="true"></span></section>
      </div>
      <div class="dashboard-bottom">
        <section class="panel"><div class="panel-heading"><div><h2>Where life happens</h2><p>Your everyday categories</p></div>${actionLink('planner', 'View budget')}</div><div class="category-list">${N.state.categories.slice(0, 4).map(category => categoryRow(category, true)).join('')}</div></section>
        <section class="panel next-panel"><div class="panel-heading"><div><h2>Just around the corner</h2><p>${upcoming.length} bills still to settle</p></div>${actionLink('bills', 'All bills')}</div>${upcoming.length ? upcoming.slice(0, 2).map(billItem).join('') : '<div class="settled-note">All recurring bills are marked paid. A good feeling.</div>'}<a class="mini-goal" href="#goals">${badge('shield')}<div><strong>${e(goal.name)}</strong><span>${N.money(goal.saved)} of ${N.money(goal.target)} saved</span></div><span class="goal-percent">${N.percentage(goal.saved, goal.target)}%</span>${arrow()}</a></section>
      </div>
      <div class="gentle-note">${N.icon('shield', 15)} Your numbers stay right here. No bank connection. No account needed.</div>`;
  }
  function planner() {
    const available = N.income() - N.planned();
    return `${heading('A plan for real life.', 'Make space for the essentials, the everyday, and the things you love.', 'category', 'Add category')}
      <div class="planner-summary"><div><span>Monthly income</span><strong>${N.money(N.income())}</strong></div><span class="math-symbol">−</span><div><span>Planned spending</span><strong>${N.money(N.planned())}</strong></div><span class="math-symbol">=</span><div class="unassigned"><span>${available >= 0 ? 'Room for saving' : 'Over-allocated'}</span><strong>${N.money(available)}</strong></div><p>${available >= 0 ? 'A little left over is a lovely place to start.' : 'Bring the plan closer to your income.'}<br><a href="#goals">Put it toward a goal ${arrow()}</a></p></div>
      <section class="panel planner-panel"><div class="panel-heading"><div><h2>Your spending plan</h2><p>Shared category limits · Actual spending follows the selected month</p></div><span class="soft-tag">${N.state.categories.length} categories</span></div>
      <div class="budget-table-wrap"><table class="budget-table"><thead><tr><th scope="col">CATEGORY</th><th scope="col">PLANNED</th><th scope="col">ACTUAL</th><th scope="col">REMAINING</th><th scope="col" class="usage-column">HOW IT'S GOING</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${N.state.categories.map(category => {
          const actual = N.categorySpent(category.id);
          const remaining = category.planned - actual;
          return `<tr><th scope="row"><div class="table-category">${badge(category.icon, category.color)}<span>${e(category.name)}</span></div></th><td>${N.money(category.planned)}</td><td>${N.money(actual)}</td><td class="${remaining < 0 ? 'over' : 'positive'}">${remaining < 0 ? '−' : ''}${N.money(Math.abs(remaining))}</td><td class="usage-column"><div class="budget-progress">${C.progress(actual, category.planned, category.color)}<span>${N.percentage(actual, category.planned)}%</span></div></td><td><div class="row-actions"><button class="icon-button" data-action="edit-category" data-id="${category.id}" aria-label="Edit ${e(category.name)}">${N.icon('edit', 16)}</button><button class="icon-button subtle-delete" data-action="delete-category" data-id="${category.id}" aria-label="Delete ${e(category.name)}">${N.icon('trash', 16)}</button></div></td></tr>`;
        }).join('')}
      </tbody><tfoot><tr><th scope="row">Household total</th><td>${N.money(N.planned())}</td><td>${N.money(N.spent())}</td><td class="${N.remaining() < 0 ? 'over' : 'positive'}">${N.money(N.remaining())}</td><td colspan="2">${N.percentage(N.spent(), N.planned())}% used</td></tr></tfoot></table></div></section>
      <div class="planner-tip">${N.icon('leaf', 23)}<div><strong>Plans can change. That's what they're for.</strong><p>Edit a category whenever life shifts. If you remove one, you can move its transactions and bills into another.</p></div></div>`;
  }
  function transactionRow(item) {
    const category = N.category(item.category);
    const incoming = item.type === 'income';
    return `<tr><td><div class="transaction-name">${badge(incoming ? 'wallet' : category?.icon, incoming ? '#47765e' : category?.color)}<div><strong>${e(item.note)}</strong><span>${e(incoming ? 'Household income' : category?.name || 'Household expense')}</span></div></div></td><td class="transaction-date">${N.shortDate(item.date)}</td><td class="amount ${incoming ? 'positive' : ''}">${incoming ? '+' : '−'}${N.money(item.amount, 2)}</td><td><div class="row-actions"><button class="icon-button" data-action="edit-transaction" data-id="${item.id}" aria-label="Edit ${e(item.note)}">${N.icon('edit', 16)}</button><button class="icon-button subtle-delete" data-action="delete-transaction" data-id="${item.id}" aria-label="Delete ${e(item.note)}">${N.icon('trash', 16)}</button></div></td></tr>`;
  }
  function tracker(filters = {}) {
    const query = (filters.query || '').toLowerCase();
    const category = filters.category || 'all';
    const records = N.transactions().filter(item => (category === 'all' || (category === 'income' ? item.type === 'income' : item.category === category)) && `${item.note} ${N.category(item.category)?.name || 'income'}`.toLowerCase().includes(query)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    return `${heading('The little things add up.', 'A home for every grocery run, payday, and well-earned coffee.')}
      <div class="tracker-overview"><span><i class="small-dot" style="background:#47765e"></i>Money in <strong>${N.money(N.income())}</strong></span><span><i class="small-dot" style="background:#c58d70"></i>Money out <strong>${N.money(N.spent())}</strong></span><span>Balance <strong class="positive">${N.money(N.balance())}</strong></span><button class="text-button" data-action="income">+ Record income</button></div>
      <section class="panel"><div class="panel-heading tracker-heading"><div><h2>Household activity</h2><p>${records.length} entries in ${N.monthName()}</p></div><div class="tracker-filters"><label class="search-box">${N.icon('search', 17)}<input id="transaction-search" type="search" aria-label="Search transactions" placeholder="Find a transaction" value="${e(filters.query || '')}"></label><label><span class="sr-only">Filter category</span><select id="transaction-category"><option value="all">All categories</option><option value="income" ${category === 'income' ? 'selected' : ''}>Income</option>${N.state.categories.map(item => `<option value="${item.id}" ${category === item.id ? 'selected' : ''}>${e(item.name)}</option>`).join('')}</select></label></div></div><div class="transaction-table-wrap"><table class="transaction-table"><thead><tr><th scope="col">TRANSACTION</th><th scope="col" class="transaction-date">DATE</th><th scope="col" class="amount">AMOUNT</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>${records.map(transactionRow).join('')}</tbody></table>${records.length ? '' : '<div class="empty-state"><h3>No entries here yet.</h3><p>Try another search, or add the first entry for this month.</p><button class="button" data-action="expense">Add an expense</button></div>'}</div></section>`;
  }
  function goals() {
    const totalSaved = N.state.goals.reduce((sum, goal) => sum + goal.saved, 0);
    const totalTarget = N.state.goals.reduce((sum, goal) => sum + goal.target, 0);
    return `${heading('For the life ahead.', 'Big dreams grow from small, steady beginnings.', null)}
      <section class="goals-banner"><div><span class="eyebrow">TOGETHER, YOU'VE SET ASIDE</span><h2>${N.money(totalSaved)}</h2><p>Across ${N.state.goals.length} things worth saving for.</p></div><div class="banner-progress"><span>${N.percentage(totalSaved, totalTarget)}% of ${N.money(totalTarget)} in shared goals</span>${C.progress(totalSaved, totalTarget, '#bdcf92')}</div>${N.icon('leaf', 66)}</section>
      <div class="goal-grid">${N.state.goals.map(goal => {
        const percent = N.percentage(goal.saved, goal.target);
        const gap = Math.max(0, goal.target - goal.saved);
        const months = Math.max(1, (Number(goal.deadline.slice(0, 4)) - Number(N.state.month.slice(0, 4))) * 12 + Number(goal.deadline.slice(5)) - Number(N.state.month.slice(5)));
        return `<article class="panel goal-card">${badge(goal.icon, goal.color)}<span class="goal-deadline">By ${N.monthName(goal.deadline, true)}</span><h2>${e(goal.name)}</h2><p>${e(goal.subtitle)}</p><div class="goal-amount"><strong>${N.money(goal.saved)}</strong><span>of ${N.money(goal.target)}</span></div>${C.progress(goal.saved, goal.target, goal.color)}<div class="row-between"><span>${percent}% there</span><span>${N.money(gap)} to go</span></div><div class="goal-guidance">${gap > 0 ? `About ${N.money(gap / months)} a month to reach your goal.` : 'You made it. Take a moment to celebrate.'}</div><button class="button" data-action="fund-goal" data-id="${goal.id}">${N.icon('plus', 17)} Add funds</button></article>`;
      }).join('')}</div><div class="gentle-note">${N.icon('shield', 16)} Goals track money already set aside. Contributions don't create expenses or move money between bank accounts.</div>`;
  }
  function bills() {
    const total = N.state.bills.reduce((sum, bill) => sum + bill.amount, 0);
    const unpaid = N.state.bills.filter(bill => !bill.paid.includes(N.state.month));
    return `${heading('One less thing to remember.', 'Your recurring commitments, with a little breathing room built in.', null)}
      <div class="stats three-stats">${stat('Monthly commitments', N.money(total), `${N.state.bills.length} recurring bills`, 'bill')}${stat('Marked paid', N.money(total - N.sum(unpaid)), `${N.state.bills.length - unpaid.length} bills settled`, 'check')}${stat('Still to settle', N.money(N.sum(unpaid)), `${unpaid.length} bills remaining`, 'planner', 'balance-stat')}</div>
      <section class="panel"><div class="panel-heading"><div><h2>The monthly rhythm</h2><p>${N.monthName()} · Due dates repeat each month</p></div><span class="soft-tag">${N.state.bills.filter(bill => bill.autopay).length} on autopay</span></div><div class="bills-list">${[...N.state.bills].sort((a, b) => a.day - b.day).map(bill => {
        const paid = bill.paid.includes(N.state.month);
        return `<article class="full-bill">${billItem(bill)}<span class="bill-method">${bill.autopay ? 'Autopay' : 'Manual'}</span><button class="button ${paid ? 'paid-button' : ''}" data-action="toggle-bill" data-id="${bill.id}">${paid ? N.icon('check', 16) + ' Paid · undo' : 'Mark paid'}</button></article>`;
      }).join('')}</div></section><div class="planner-tip">${N.icon('bill', 22)}<div><strong>A checklist, separate from your spending.</strong><p>Marking a bill paid updates this checklist only. Record its payment in the expense tracker to include it in your budget. Due days beyond a month's end fall on its last day.</p></div></div>`;
  }
  function reports() {
    const previous = N.state.comparison;
    const priorSpend = Object.values(previous.categories).reduce((sum, value) => sum + value, 0);
    const change = N.spent() - priorSpend;
    const sorted = [...N.state.categories].sort((a, b) => N.categorySpent(b.id) - N.categorySpent(a.id));
    return `${heading('See the bigger picture.', 'Less guesswork. More understanding of where your money goes.', null)}
      <div class="report-insight">${badge('leaf')}<div><strong>${change <= 0 ? 'A little more room this month.' : 'A month with a little more living.'}</strong><p>Spending is ${N.money(Math.abs(change))} ${change <= 0 ? 'lower' : 'higher'} than October's recorded summary${N.state.month === '2026-11' ? ' · November includes entries through the 28th' : ''}.</p></div><span class="insight-percent">${Math.abs(change / priorSpend * 100).toFixed(1)}% ${change <= 0 ? '↓' : '↑'}</span></div>
      <div class="reports-grid"><section class="panel breakdown-panel"><div class="panel-heading"><div><h2>Where your money went</h2><p>${N.monthName()} · Spending by category</p></div></div><div class="donut-layout">${C.categoryDonut()}<div class="donut-legend">${sorted.map(category => `<div><span><i class="small-dot" style="background:${category.color}"></i>${e(category.name)}</span><strong>${N.percentage(N.categorySpent(category.id), N.spent())}%</strong></div>`).join('')}</div></div><div class="report-category-list">${sorted.slice(0, 3).map(category => `<div class="row-between"><span>${e(category.name)}</span><strong>${N.money(N.categorySpent(category.id))}</strong></div>`).join('')}</div></section>
      <section class="panel comparison-panel"><div class="panel-heading"><div><h2>A month in perspective</h2><p>Income, spending, and what stayed with you</p></div></div><div class="chart-legend"><span><i class="small-dot" style="background:#d9dfd1"></i>Oct 2026 summary</span><span><i class="small-dot" style="background:#376c59"></i>${N.monthName(N.state.month, true)}</span></div>${C.monthComparison()}<div class="comparison-foot">${N.icon('leaf', 17)} Your balance is ${N.money(N.balance())} this month.</div></section></div>
      <section class="panel report-table-panel"><div class="panel-heading"><div><h2>The details behind the picture</h2><p>October is a fixed reference summary; your selected month updates as you go.</p></div>${actionLink('tracker', 'View activity')}</div><div class="budget-table-wrap"><table class="budget-table report-table"><thead><tr><th scope="col">CATEGORY</th><th scope="col">OCT 2026</th><th scope="col">${e(N.monthName().toUpperCase())}</th><th scope="col">CHANGE</th></tr></thead><tbody>${N.state.categories.map(category => {
        const before = previous.categories[category.id];
        const now = N.categorySpent(category.id);
        const difference = now - (before || 0);
        return `<tr><th scope="row"><i class="small-dot" style="background:${category.color}"></i>${e(category.name)}</th><td>${before === undefined ? 'No prior record' : N.money(before)}</td><td>${N.money(now)}</td><td class="${difference > 0 ? 'over' : 'positive'}">${difference > 0 ? '+' : difference < 0 ? '−' : ''}${N.money(Math.abs(difference))}</td></tr>`;
      }).join('')}</tbody></table></div></section>`;
  }
  return { dashboard, planner, tracker, goals, bills, reports, monthControls };
})();
