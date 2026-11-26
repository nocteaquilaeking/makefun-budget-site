// views.js — the two read-mostly pages: the Overview (the month at
// a glance) and the Guide (the household's money method, checked
// against its own live numbers). Both render from the same state
// the Planner edits, so an edit anywhere shows up everywhere.

import { HOUSEHOLD, TRANSACTIONS, HISTORY } from './data.js';
import { categoryTotals, kindTotals, monthSummary } from './store.js';
import { money, moneyExact, percent, nextDue, goalEta } from './format.js';
import { donutChart, trendChart, planBar } from './charts.js';

function categoryRows(state) {
  return state.categories.map((category) => {
    const totals = categoryTotals(category);
    return { category, ...totals, left: totals.planned - totals.actual };
  });
}

export function renderOverview(state) {
  const summary = monthSummary(state);
  const rows = categoryRows(state);
  const spentShare = summary.plannedSpend ? summary.actualSpend / summary.plannedSpend : 0;

  const donutSegments = rows
    .filter((row) => row.actual > 0)
    .map((row) => ({ label: row.category.name, value: row.actual, color: row.category.color }));
  const legend = donutSegments
    .map((segment) => `<li><span><span class="dot" style="background:${segment.color}"></span>${segment.label}</span><span class="amt num">${money(segment.value)}</span></li>`)
    .join('');

  const tableRows = rows.map((row) => {
    const over = row.actual > row.planned;
    return `<tr${over ? ' class="over"' : ''}>
      <td><span class="dot" style="background:${row.category.color}"></span>${row.category.name}</td>
      <td class="num">${money(row.planned)}</td>
      <td class="num${over ? ' over-figure' : ''}">${money(row.actual)}</td>
      <td>${planBar(row.planned, row.actual)}</td>
      <td class="num">${over ? `<span class="stamp red">Over plan</span>` : money(row.left)}</td>
    </tr>`;
  }).join('');

  const upcoming = state.bills
    .filter((bill) => !bill.paid)
    .map((bill) => ({ bill, due: nextDue(bill.day) }))
    .sort((a, b) => a.due.daysAway - b.due.daysAway)
    .map(({ bill, due }) => `<li>
        <span>${bill.name}<span class="sub">${due.label} — ${due.when}${bill.autopay ? ' · autopay' : ' · pay by hand'}</span></span>
        <span class="amt num">${money(bill.amount)}</span>
      </li>`)
    .join('');

  const goalRows = state.goals.map((goal) => {
    const eta = goalEta(goal);
    const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
    return `<li>
      <span><span class="dot" style="background:${goal.color}"></span>${goal.name}<span class="sub">${money(goal.saved)} of ${money(goal.target)} · full by ${eta.label}</span></span>
      <span class="amt num">${pct}%</span>
    </li>`;
  }).join('');

  const transactions = TRANSACTIONS.map((entry) => `<li>
      <span>${entry.label}<span class="sub">${entry.date} · ${entry.category}</span></span>
      <span class="amt num ${entry.amount < 0 ? 'neg' : 'pos'}">${moneyExact(entry.amount)}</span>
    </li>`).join('');

  return `
  <div class="pagehead">
    <p class="dateline">${HOUSEHOLD.monthLabel} · Day ${HOUSEHOLD.dayOfMonth} of ${HOUSEHOLD.daysInMonth}</p>
    <h1>The month at a glance</h1>
    <p class="lede">${HOUSEHOLD.name} — ${HOUSEHOLD.members} — keep their book here: one plan for
    ${HOUSEHOLD.monthLabel}, every dollar given a job before the month starts, and this page to
    check it against. Today is ${HOUSEHOLD.todayLabel}.</p>
  </div>

  <section class="grid kpis">
    <div class="kpi">
      <div class="kpi-label">Money in</div>
      <div class="kpi-value num">${money(summary.income)}</div>
      <div class="kpi-note">Two salaries and the market stall, take-home</div>
    </div>
    <div class="kpi brass">
      <div class="kpi-label">Spent so far</div>
      <div class="kpi-value num">${money(summary.actualSpend)}</div>
      <div class="kpi-note">${percent(summary.actualSpend, summary.plannedSpend)} of the ${money(summary.plannedSpend)} plan, with 4 days left</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Left to spend</div>
      <div class="kpi-value num">${money(summary.leftToSpend)}</div>
      <div class="kpi-note">Across every category — plus a ${money(summary.unassigned)} cushion nobody has assigned</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Saved on payday</div>
      <div class="kpi-value num">${money(summary.transfers)}</div>
      <div class="kpi-note">${percent(summary.transfers, summary.income, 1)} of income, moved before the month began</div>
    </div>
  </section>

  <section class="grid two" style="margin-top:18px">
    <div class="panel">
      <h2>Where the money has gone</h2>
      <p class="panel-note">Spending so far this month, by category. Dining is the one red slice to watch.</p>
      <div class="donut-wrap">
        ${donutChart(donutSegments, 'Spent so far')}
        <ul class="donut-legend">${legend}</ul>
      </div>
    </div>
    <div class="panel">
      <h2>Coming out next</h2>
      <p class="panel-note">Bills still to leave the account this month. The full calendar is on the
      <a href="#/bills">Bills page</a>.</p>
      <ul class="plain-list">${upcoming}</ul>
      <h3>Savings goals</h3>
      <ul class="plain-list">${goalRows}</ul>
      <p><a class="panel-link" href="#/goals">Open the goals page →</a></p>
    </div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>The November plan, category by category</h2>
    <p class="panel-note">Planned against spent, with the month ${Math.round(spentShare * 100)}% spent overall.
    Every figure here is live: change a number in the <a href="#/planner">Planner</a> and this table moves.</p>
    <div class="table-scroll">
      <table class="ledger">
        <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th>Progress</th><th class="num">Left</th></tr></thead>
        <tbody>
          ${tableRows}
          <tr class="total"><td>All spending</td><td class="num">${money(summary.plannedSpend)}</td><td class="num">${money(summary.actualSpend)}</td><td></td><td class="num">${money(summary.leftToSpend)}</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="grid two" style="margin-top:18px">
    <div class="panel">
      <h2>A year of the book</h2>
      <p class="panel-note">Income against spending over the last twelve months. July ran hot (the holiday); the line
      that matters is the gap — what stayed in the bank.</p>
      ${trendChart(HISTORY)}
      <div class="legend"><span><span class="dot" style="background:#6d8f3f"></span>Income</span><span><span class="dot" style="background:#c98a2d"></span>Spent</span><span>Saved is noted under each month</span></div>
    </div>
    <div class="panel">
      <h2>Recent activity</h2>
      <p class="panel-note">The last entries in the book, newest first.</p>
      <ul class="plain-list">${transactions}</ul>
    </div>
  </section>`;
}

export function renderGuide(state) {
  const summary = monthSummary(state);
  const kinds = kindTotals(state);
  const needsPct = summary.income ? (kinds.needs / summary.income) * 100 : 0;
  const wantsPct = summary.income ? (kinds.wants / summary.income) * 100 : 0;
  const savedPct = summary.income ? (summary.transfers / summary.income) * 100 : 0;
  const cushionPct = summary.income ? (summary.unassigned / summary.income) * 100 : 0;

  const splitRow = (label, amount, pct, guide, verdict) => `
    <tr>
      <td>${label}</td>
      <td class="num">${money(amount)}</td>
      <td class="num">${pct.toFixed(0)}%</td>
      <td>
        <span class="planbar"><span class="planbar-fill" style="width:${Math.min(100, pct * 2).toFixed(0)}%"></span></span>
        <span class="planbar-note">rule of thumb: ${guide}</span>
      </td>
      <td>${verdict}</td>
    </tr>`;

  const overRows = categoryRows(state).filter((row) => row.actual > row.planned);
  const overTips = overRows.map((row) => `
    <div class="tip">
      <h3>${row.category.name} is ${money(row.actual - row.planned)} over plan</h3>
      <p>It stands at ${money(row.actual)} against a ${money(row.planned)} plan with four days of the month
      still to go. The What-if studio shows what trimming it back next month is worth over a year —
      try it with the household's real numbers.</p>
    </div>`).join('');

  const subs = state.categories.find((category) => category.id === 'subs');
  const subsTotal = subs ? categoryTotals(subs).planned : 0;

  const emergency = state.goals.find((goal) => goal.id === 'goal-emergency');
  const monthsCovered = emergency && kinds.needs ? emergency.saved / kinds.needs : 0;

  return `
  <div class="pagehead">
    <p class="dateline">The method · checked against the live book</p>
    <h1>The Hearth &amp; Ledger guide</h1>
    <p class="lede">How this household runs its money — and, underneath each rule, how the current
    plan actually measures up. Nothing here is generic: every verdict is computed from the figures
    in the Planner right now.</p>
  </div>

  <section class="panel">
    <h2>The 50/30/20 check</h2>
    <p class="panel-note">The old rule of thumb splits take-home pay into 50% needs, 30% wants and
    20% savings. Here is the Hartleys' November, split the same way.</p>
    <div class="table-scroll">
      <table class="ledger">
        <thead><tr><th>Bucket</th><th class="num">Planned</th><th class="num">Share</th><th>Against the rule</th><th>Verdict</th></tr></thead>
        <tbody>
          ${splitRow('Needs — running the house', kinds.needs, needsPct, '50%', needsPct > 55 ? 'Heavy — the mortgage is most of it' : 'In range')}
          ${splitRow('Wants — the choices', kinds.wants, wantsPct, '30%', wantsPct < 20 ? 'Lean — well under the line' : 'In range')}
          ${splitRow('Savings & investing', summary.transfers, savedPct, '20%', savedPct >= 20 ? 'On the rule' : 'Under — the gap to close')}
          <tr class="total"><td>Unassigned cushion</td><td class="num">${money(summary.unassigned)}</td><td class="num">${cushionPct.toFixed(0)}%</td><td></td><td>Kept back on purpose</td></tr>
        </tbody>
      </table>
    </div>
    <p>Needs take ${needsPct.toFixed(0)} cents of every dollar here, and the honest reason is the
    mortgage: the 50/30/20 rule was drawn up for renters in a cheaper decade. This household answers
    it the other way — wants run lean at ${wantsPct.toFixed(0)}%, and the savings share is the number
    they protect. Closing the last few points to 20% is exactly what the
    <a href="#/whatif">What-if studio</a> is for.</p>
  </section>

  <section class="grid two" style="margin-top:18px">
    <div class="panel">
      <h2>The emergency fund meter</h2>
      <p class="panel-note">The fund holds ${money(emergency ? emergency.saved : 0)}. Essential spending
      runs at ${money(kinds.needs)} a month, so the fund covers
      <strong>${monthsCovered.toFixed(1)} months</strong> of the house running on fumes.</p>
      <div class="progress"><div class="progress-fill" style="width:${Math.min(100, (monthsCovered / 3) * 100).toFixed(0)}%"></div></div>
      <p style="margin-top:10px">The target is three months — ${money(emergency ? emergency.target : 0)}.
      At ${money(emergency ? emergency.monthly : 0)} a month it lands in ${emergency ? goalEta(emergency).label : '—'}.
      Every extra $50 a month pulls that date about two months closer.</p>
    </div>
    <div class="panel">
      <h2>The subscription audit</h2>
      <p class="panel-note">Subscriptions and tools cost ${money(subsTotal)} a month —
      ${money(subsTotal * 12)} a year, every year, whether they are used or not.</p>
      <p>The household's rule: once a quarter, every subscription has to argue for its life.
      Anything nobody opened in 30 days is cancelled at the next audit and its amount moves to a
      savings transfer the same day, so the money keeps a job.</p>
      <h3>Payday first, spending second</h3>
      <p>Savings leave on payday — ${money(summary.transfers)} this month — before any spending
      happens. What is left is what the month is allowed to cost. It is the single habit that does
      most of the work in this book.</p>
    </div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>What the book is saying this month</h2>
    ${overTips || '<p>No category is over plan. A quiet month.</p>'}
    <div class="tip">
      <h3>The ten-minute Friday check-in</h3>
      <p>Once a week the household opens the Planner, updates what has actually been spent, and
      looks at two numbers only: left-to-spend, and the one category running hottest. Ten minutes,
      no guilt, no spreadsheet archaeology — the plan bends a little every week instead of breaking
      at the end of the month.</p>
    </div>
    <div class="tip">
      <h3>Month-end, three questions</h3>
      <p>On the last evening of the month: What surprised us? What did we plan that never happened?
      What gets one line bigger or smaller next month? The answers become next month's plan —
      which is why this book keeps a year of history on the Overview page.</p>
    </div>
  </section>`;
}
