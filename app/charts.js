'use strict';
window.NestCharts = (() => {
  const N = Nest;
  function spendingLine() {
    const width = 620;
    const height = 206;
    const left = 48;
    const right = 16;
    const top = 16;
    const bottom = 30;
    const days = N.daysInMonth();
    const maxValue = Math.max(N.planned(), N.spent(), 1) * 1.08;
    const x = day => left + (day - 1) / (days - 1) * (width - left - right);
    const y = value => top + (1 - value / maxValue) * (height - top - bottom);
    let total = 0;
    const points = [];
    for (let day = 1; day <= N.currentDay(); day++) {
      total += N.sum(N.expenses().filter(item => Number(item.date.slice(8)) === day));
      points.push([x(day), y(total)]);
    }
    const line = points.map((point, index) => `${index ? 'L' : 'M'}${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(' ');
    const end = points[points.length - 1];
    const area = `${line} L${end[0]},${y(0)} L${x(1)},${y(0)} Z`;
    const grid = [0, 0.25, 0.5, 0.75, 1].map(fraction => {
      const value = maxValue / 1.08 * fraction;
      return `<line x1="${left}" y1="${y(value)}" x2="${width - right}" y2="${y(value)}" stroke="#e9ede8"/><text x="${left - 10}" y="${y(value) + 4}" text-anchor="end">${N.escape(N.money(value))}</text>`;
    }).join('');
    const labels = [1, 5, 10, 15, 20, 25, days].map(day => `<text x="${x(day)}" y="${height - 7}" text-anchor="middle">${day === 1 ? N.monthName(N.state.month, true).split(' ')[0] + ' 1' : day}</text>`).join('');
    return `<svg class="line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Cumulative spending of ${N.escape(N.money(N.spent()))} compared with a monthly plan of ${N.escape(N.money(N.planned()))}. The dotted line is the evenly paced budget.">
      <defs><linearGradient id="spend-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#699b83" stop-opacity=".24"/><stop offset="1" stop-color="#699b83" stop-opacity=".015"/></linearGradient></defs>
      ${grid}
      <path d="M${x(1)},${y(0)} L${x(days)},${y(N.planned())}" fill="none" stroke="#d3b66e" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="${area}" fill="url(#spend-shade)"/>
      <path d="${line}" fill="none" stroke="#356b58" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="${end[0]}" cy="${end[1]}" r="4.5" fill="#356b58" stroke="white" stroke-width="2"/>
      ${labels}
    </svg>`;
  }
  function categoryDonut() {
    const total = N.spent();
    const circumference = 2 * Math.PI * 78;
    let offset = 0;
    const slices = N.state.categories.map(category => {
      const value = N.categorySpent(category.id);
      const length = total ? value / total * circumference : 0;
      const segment = `<circle cx="110" cy="110" r="78" fill="none" stroke="${category.color}" stroke-width="26" stroke-dasharray="${Math.max(0, length - 3)} ${circumference - Math.max(0, length - 3)}" stroke-dashoffset="${-offset}" transform="rotate(-90 110 110)"/>`;
      offset += length;
      return value ? segment : '';
    }).join('');
    return `<svg class="donut-chart" viewBox="0 0 220 220" role="img" aria-label="Spending by category. Category shares and the three largest amounts are listed beside and below the chart.">
      <circle cx="110" cy="110" r="78" fill="none" stroke="#edf0e9" stroke-width="26"/>
      ${slices}
      <text class="donut-caption" x="110" y="102" text-anchor="middle">TOTAL SPENT</text>
      <text class="donut-total" x="110" y="128" text-anchor="middle">${N.escape(N.money(total))}</text>
    </svg>`;
  }
  function monthComparison() {
    const previous = N.state.comparison;
    const previousSpend = Object.values(previous.categories).reduce((sum, value) => sum + value, 0);
    const series = [
      { label: 'Income', before: previous.income, now: N.income() },
      { label: 'Spending', before: previousSpend, now: N.spent() },
      { label: 'Balance', before: previous.income - previousSpend, now: N.balance() }
    ];
    const values = series.flatMap(item => [item.before, item.now]);
    const minimum = Math.min(0, ...values);
    const maximum = Math.max(0, ...values);
    const scale = 385 / Math.max(1, maximum - minimum);
    const zero = 130 - minimum * scale;
    const bars = series.map((item, index) => {
      const y = 30 + index * 83;
      const beforeWidth = Math.abs(item.before) * scale;
      const nowWidth = Math.abs(item.now) * scale;
      return `<text x="0" y="${y + 13}" class="comparison-label">${item.label}</text>
        <rect x="${item.before < 0 ? zero - beforeWidth : zero}" y="${y - 3}" width="${beforeWidth}" height="17" rx="4" fill="#d9dfd1"/>
        <rect x="${item.now < 0 ? zero - nowWidth : zero}" y="${y + 19}" width="${nowWidth}" height="17" rx="4" fill="#376c59"/>
        <text x="${zero + beforeWidth + 9}" y="${y + 10}">${N.escape(N.money(item.before))}</text>
        <text x="${item.now < 0 ? zero - nowWidth - 9 : zero + nowWidth + 9}" text-anchor="${item.now < 0 ? 'end' : 'start'}" y="${y + 32}" class="comparison-current">${N.escape(N.money(item.now))}</text>`;
    }).join('');
    return `<svg class="comparison-chart" viewBox="0 0 620 275" role="img" aria-label="October summary compared with ${N.escape(N.monthName())}; income, spending and balance. Each bar is labeled. A negative balance extends left of zero.">${bars}</svg>`;
  }
  function progress(value, max, color = '#47765e') {
    return `<div class="progress" role="progressbar" aria-label="${N.percentage(value, max)} percent" aria-valuenow="${Math.min(100, N.percentage(value, max))}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(100, Math.max(0, N.percentage(value, max)))}%;background:${value > max ? '#c38365' : color}"></span></div>`;
  }
  return { spendingLine, categoryDonut, monthComparison, progress };
})();
