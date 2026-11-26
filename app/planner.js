// planner.js — the four working pages: the Planner (every figure
// editable, saved as you type), the What-if studio (levers that
// re-price the year), Savings goals, and the Bills calendar.
//
// Each render function returns the page's markup; each wire
// function attaches its behaviour after the markup is in the page.
// Every edit goes through store.saveState, so the whole site —
// Overview and Guide included — always reads the same book.

import { categoryTotals, incomeTotal, transfersTotal, spendingTotals, billsTotal, saveState, resetState, newId } from './store.js';
import { money, percent, nextDue, goalEta } from './format.js';
import { planBar, projectionChart } from './charts.js';

function amount(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) / 100 : 0;
}

/* ---------------- Planner ---------------- */

export function renderPlanner(state) {
  const income = incomeTotal(state);
  const transfers = transfersTotal(state);
  const spending = spendingTotals(state);
  const unassigned = income - transfers - spending.planned;

  const incomeRows = state.income.map((source) => `
    <tr>
      <td><input type="text" value="${source.name}" data-edit="income-name" data-id="${source.id}" aria-label="Income source name"></td>
      <td class="num"><input type="number" min="0" step="1" value="${source.amount}" data-edit="income-amount" data-id="${source.id}" aria-label="Monthly amount"></td>
      <td class="row-actions"><button class="icon-btn" data-remove="income" data-id="${source.id}" title="Remove this income source">✕</button></td>
    </tr>`).join('');

  const transferRows = state.transfers.map((transfer) => `
    <tr>
      <td><input type="text" value="${transfer.name}" data-edit="transfer-name" data-id="${transfer.id}" aria-label="Transfer name"></td>
      <td class="num"><input type="number" min="0" step="1" value="${transfer.amount}" data-edit="transfer-amount" data-id="${transfer.id}" aria-label="Monthly amount"></td>
      <td class="row-actions"><button class="icon-btn" data-remove="transfer" data-id="${transfer.id}" title="Remove this transfer">✕</button></td>
    </tr>`).join('');

  const categorySections = state.categories.map((category) => {
    const totals = categoryTotals(category);
    const over = totals.actual > totals.planned;
    const lineRows = category.lines.map((line) => `
      <tr>
        <td><input type="text" value="${line.name}" data-edit="line-name" data-cat="${category.id}" data-id="${line.id}" aria-label="Budget line name"></td>
        <td class="num"><input type="number" min="0" step="1" value="${line.planned}" data-edit="line-planned" data-cat="${category.id}" data-id="${line.id}" aria-label="Planned amount"></td>
        <td class="num"><input type="number" min="0" step="1" value="${line.actual}" data-edit="line-actual" data-cat="${category.id}" data-id="${line.id}" aria-label="Spent so far"></td>
        <td>${planBar(line.planned, line.actual)}</td>
        <td class="row-actions"><button class="icon-btn" data-remove="line" data-cat="${category.id}" data-id="${line.id}" title="Remove this line">✕</button></td>
      </tr>`).join('');
    return `
    <div class="planner-cat">
      <div class="planner-cat-head">
        <h3><span class="dot" style="background:${category.color}"></span>${category.name}
          <span class="kind-tag">${category.kind === 'need' ? 'Need' : 'Want'}</span></h3>
        <span class="num">${money(totals.actual)} of ${money(totals.planned)} ${over ? '<span class="stamp red">Over plan</span>' : ''}</span>
      </div>
      <div class="table-scroll">
        <table class="ledger">
          <thead><tr><th>Line</th><th class="num">Planned</th><th class="num">Spent</th><th>Progress</th><th></th></tr></thead>
          <tbody>${lineRows}
            <tr>
              <td><input type="text" placeholder="New line — e.g. Piano lessons" data-new="line-name" data-cat="${category.id}"></td>
              <td class="num"><input type="number" min="0" step="1" placeholder="0" data-new="line-planned" data-cat="${category.id}"></td>
              <td class="num"><input type="number" min="0" step="1" placeholder="0" data-new="line-actual" data-cat="${category.id}"></td>
              <td></td>
              <td class="row-actions"><button class="small" data-add="line" data-cat="${category.id}">Add</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="pagehead">
    <p class="dateline">November 2026 · The working page</p>
    <h1>The planner</h1>
    <p class="lede">This is the book itself, and every figure in it can be changed. Type a new
    planned or spent amount and the totals, the bars and every other page move with it. Edits save
    themselves in this browser — try it: raise the restaurant line and watch the Overview's red stamp.</p>
  </div>

  <section class="grid kpis">
    <div class="kpi"><div class="kpi-label">Money in</div><div class="kpi-value num">${money(income)}</div><div class="kpi-note">per month, take-home</div></div>
    <div class="kpi"><div class="kpi-label">Saved on payday</div><div class="kpi-value num">${money(transfers)}</div><div class="kpi-note">${percent(transfers, income, 1)} of income</div></div>
    <div class="kpi brass"><div class="kpi-label">Spending planned</div><div class="kpi-value num">${money(spending.planned)}</div><div class="kpi-note">${money(spending.actual)} spent so far</div></div>
    <div class="kpi${unassigned < 0 ? ' red' : ''}"><div class="kpi-label">Unassigned cushion</div><div class="kpi-value num">${money(unassigned)}</div><div class="kpi-note">${unassigned < 0 ? 'The plan spends more than comes in' : 'Income with no job yet — the safety margin'}</div></div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>Money in</h2>
    <div class="table-scroll"><table class="ledger">
      <thead><tr><th>Source</th><th class="num">Per month</th><th></th></tr></thead>
      <tbody>${incomeRows}
        <tr>
          <td><input type="text" placeholder="New source — e.g. Tutoring" data-new="income-name"></td>
          <td class="num"><input type="number" min="0" step="1" placeholder="0" data-new="income-amount"></td>
          <td class="row-actions"><button class="small" data-add="income">Add</button></td>
        </tr>
        <tr class="total"><td>Total income</td><td class="num">${money(income)}</td><td></td></tr>
      </tbody>
    </table></div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>Payday transfers — savings before spending</h2>
    <p class="panel-note">These leave the account the day the salaries land. The first four feed the
    goals on the <a href="#/goals">Goals page</a>; investing is the long-term pot.</p>
    <div class="table-scroll"><table class="ledger">
      <thead><tr><th>Transfer</th><th class="num">Per month</th><th></th></tr></thead>
      <tbody>${transferRows}
        <tr class="total"><td>Total saved on payday</td><td class="num">${money(transfers)}</td><td></td></tr>
      </tbody>
    </table></div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>Spending, category by category</h2>
    <p class="panel-note">Planned is the promise; spent is the truth so far, at day 26 of 30.
    A line past 100% of plan wears the red stamp until the month closes.</p>
    ${categorySections}
    <p><button class="ghost" data-action="reset-book">Restore the Hartleys' original November book</button></p>
  </section>`;
}

export function wirePlanner(root, state, rerender) {
  root.addEventListener('change', (event) => {
    const field = event.target.closest('[data-edit]');
    if (!field) return;
    const id = field.dataset.id;
    const value = field.value;
    const kind = field.dataset.edit;
    if (kind === 'income-name') state.income.find((s) => s.id === id).name = value;
    if (kind === 'income-amount') state.income.find((s) => s.id === id).amount = amount(value);
    if (kind === 'transfer-name') state.transfers.find((t) => t.id === id).name = value;
    if (kind === 'transfer-amount') state.transfers.find((t) => t.id === id).amount = amount(value);
    if (kind.startsWith('line-')) {
      const category = state.categories.find((c) => c.id === field.dataset.cat);
      const line = category.lines.find((l) => l.id === id);
      if (kind === 'line-name') line.name = value;
      if (kind === 'line-planned') line.planned = amount(value);
      if (kind === 'line-actual') line.actual = amount(value);
    }
    saveState(state);
    rerender();
  });

  root.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove]');
    if (remove) {
      const id = remove.dataset.id;
      if (remove.dataset.remove === 'income') state.income = state.income.filter((s) => s.id !== id);
      if (remove.dataset.remove === 'transfer') state.transfers = state.transfers.filter((t) => t.id !== id);
      if (remove.dataset.remove === 'line') {
        const category = state.categories.find((c) => c.id === remove.dataset.cat);
        category.lines = category.lines.filter((l) => l.id !== id);
      }
      saveState(state);
      rerender();
      return;
    }
    const add = event.target.closest('[data-add]');
    if (add) {
      const read = (selector) => root.querySelector(selector)?.value ?? '';
      if (add.dataset.add === 'income') {
        const name = read('[data-new="income-name"]').trim();
        const value = amount(read('[data-new="income-amount"]'));
        if (name) state.income.push({ id: newId('inc'), name, amount: value });
      }
      if (add.dataset.add === 'line') {
        const cat = add.dataset.cat;
        const name = read(`[data-new="line-name"][data-cat="${cat}"]`).trim();
        if (name) {
          const category = state.categories.find((c) => c.id === cat);
          category.lines.push({
            id: newId('line'),
            name,
            planned: amount(read(`[data-new="line-planned"][data-cat="${cat}"]`)),
            actual: amount(read(`[data-new="line-actual"][data-cat="${cat}"]`)),
          });
        }
      }
      saveState(state);
      rerender();
      return;
    }
    if (event.target.closest('[data-action="reset-book"]')) {
      const fresh = resetState();
      Object.keys(state).forEach((key) => delete state[key]);
      Object.assign(state, fresh);
      rerender();
    }
  });
}

/* ---------------- What-if studio ---------------- */

function categoryPlanned(state, id) {
  const category = state.categories.find((c) => c.id === id);
  return category ? categoryTotals(category).planned : 0;
}

export function renderWhatIf(state) {
  const transfers = transfersTotal(state);
  const emergency = state.goals.find((goal) => goal.id === 'goal-emergency');
  return `
  <div class="pagehead">
    <p class="dateline">The what-if studio · live arithmetic</p>
    <h1>What if we changed one thing?</h1>
    <p class="lede">Three levers, priced honestly against the household's real plan. Every trimmed
    dollar is assumed to move to savings on payday — that is the house rule — and the chart projects
    the emergency fund over the next twelve months, plan against scenario.</p>
  </div>

  <section class="grid two">
    <div class="panel">
      <h2>The levers</h2>
      <div class="slider-row">
        <label class="field" for="lever-dining">Trim dining &amp; takeaways</label>
        <span class="slider-value num" id="value-dining">20%</span>
        <input type="range" id="lever-dining" min="0" max="60" step="5" value="20">
        <p>Dining is planned at ${money(categoryPlanned(state, 'dining'))} and running over. One takeaway night a month is roughly a fifth of it.</p>
      </div>
      <div class="slider-row">
        <label class="field" for="lever-groceries">Trim groceries</label>
        <span class="slider-value num" id="value-groceries">5%</span>
        <input type="range" id="lever-groceries" min="0" max="25" step="1" value="5">
        <p>Groceries are planned at ${money(categoryPlanned(state, 'groceries'))}. A list-first Sunday shop and a use-it-up Friday is the usual five percent.</p>
      </div>
      <div class="slider-row">
        <label class="field" for="lever-income">Extra income</label>
        <span class="slider-value num" id="value-income">$0</span>
        <input type="range" id="lever-income" min="0" max="400" step="20" value="0">
        <p>A second market day, or Daniel taking one small freelance job a month. The stall brought in ${money(state.income.find((s) => s.id === 'inc-stall')?.amount ?? 0)} this month.</p>
      </div>
      <p class="panel-note">Current savings: <strong class="num">${money(transfers)}</strong> a month in payday transfers,
      of which <strong class="num">${money(emergency ? emergency.monthly : 0)}</strong> feeds the emergency fund.</p>
    </div>
    <div class="panel">
      <h2>What it buys</h2>
      <div class="goal-figures">
        <div><div class="fig-label">Extra saved / month</div><div class="figure num" id="out-extra">$0</div></div>
        <div><div class="fig-label">Extra over a year</div><div class="figure num" id="out-year">$0</div></div>
        <div><div class="fig-label">Emergency fund full</div><div class="figure" id="out-eta">—</div></div>
      </div>
      <div class="verdict" id="out-verdict" style="margin-top:12px"></div>
    </div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>Twelve months of the emergency fund</h2>
    <p class="panel-note">The dashed line is the current plan — ${money(emergency ? emergency.monthly : 0)} a month
    from ${money(emergency ? emergency.saved : 0)}. The green line is your scenario. The fund's target is
    ${money(emergency ? emergency.target : 0)}.</p>
    <div id="projection"></div>
    <div class="legend">
      <span><span class="dot" style="background:#5a6650"></span>Current plan</span>
      <span><span class="dot" style="background:#2e5d3a"></span>Your scenario</span>
    </div>
  </section>`;
}

export function wireWhatIf(root, state) {
  const emergency = state.goals.find((goal) => goal.id === 'goal-emergency');
  const baseMonthly = emergency ? emergency.monthly : 0;
  const startSaved = emergency ? emergency.saved : 0;
  const target = emergency ? emergency.target : 0;

  const update = () => {
    const diningPct = Number(root.querySelector('#lever-dining').value);
    const groceriesPct = Number(root.querySelector('#lever-groceries').value);
    const extraIncome = Number(root.querySelector('#lever-income').value);
    root.querySelector('#value-dining').textContent = `${diningPct}%`;
    root.querySelector('#value-groceries').textContent = `${groceriesPct}%`;
    root.querySelector('#value-income').textContent = money(extraIncome);

    const extra = Math.round(
      (categoryPlanned(state, 'dining') * diningPct) / 100 +
      (categoryPlanned(state, 'groceries') * groceriesPct) / 100 +
      extraIncome,
    );
    const scenarioMonthly = baseMonthly + extra;
    root.querySelector('#out-extra').textContent = money(extra);
    root.querySelector('#out-year').textContent = money(extra * 12);

    const etaNow = goalEta({ target, saved: startSaved, monthly: baseMonthly });
    const etaScenario = goalEta({ target, saved: startSaved, monthly: scenarioMonthly });
    root.querySelector('#out-eta').textContent = etaScenario.label;
    const verdict = root.querySelector('#out-verdict');
    if (extra === 0) {
      verdict.innerHTML = `Move a lever. At the current plan the fund is full in <strong>${etaNow.label}</strong> — every lever above pulls that date closer.`;
      verdict.classList.remove('warn');
    } else {
      const sooner = etaNow.months - etaScenario.months;
      verdict.innerHTML = `This scenario fills the emergency fund in <strong>${etaScenario.label}</strong>` +
        (sooner > 0 ? ` — <strong>${sooner} month${sooner === 1 ? '' : 's'} sooner</strong> than the plan` : '') +
        `, and banks an extra <strong>${money(extra * 12)}</strong> a year. Small lever, long shadow.`;
      verdict.classList.remove('warn');
    }
    root.querySelector('#projection').innerHTML = projectionChart(baseMonthly, scenarioMonthly, startSaved);
  };

  root.querySelectorAll('input[type="range"]').forEach((slider) => {
    slider.addEventListener('input', update);
  });
  update();
}

/* ---------------- Goals ---------------- */

export function renderGoals(state) {
  const cards = state.goals.map((goal) => {
    const eta = goalEta(goal);
    const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
    return `
    <article class="panel goal-card">
      <div class="goal-top">
        <h3><span class="dot" style="background:${goal.color}"></span>${goal.name}</h3>
        <span class="stamp${goal.saved >= goal.target ? '' : ' grey'}">${goal.saved >= goal.target ? 'Reached' : `${pct}% there`}</span>
      </div>
      <p class="goal-note">${goal.note}</p>
      <div class="progress"><div class="progress-fill" style="width:${pct}%;background:${goal.color}"></div></div>
      <div class="goal-figures">
        <div><div class="fig-label">Saved</div><div class="figure num">${money(goal.saved)}</div></div>
        <div><div class="fig-label">Target</div><div class="figure num">${money(goal.target)}</div></div>
        <div><div class="fig-label">Still to go</div><div class="figure num">${money(Math.max(0, goal.target - goal.saved))}</div></div>
        <div><div class="fig-label">Full by</div><div class="figure">${eta.label}</div></div>
      </div>
      <label class="field" for="monthly-${goal.id}">Monthly contribution</label>
      <input type="number" id="monthly-${goal.id}" min="0" step="5" value="${goal.monthly}" data-goal-monthly="${goal.id}">
      <button class="small ghost" data-goal-topup="${goal.id}">Add $50 once</button>
    </article>`;
  }).join('');

  const totalSaved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const totalMonthly = state.goals.reduce((sum, goal) => sum + goal.monthly, 0);

  return `
  <div class="pagehead">
    <p class="dateline">Savings goals · ${money(totalSaved)} of ${money(totalTarget)} banked</p>
    <h1>What the money is for</h1>
    <p class="lede">Four pots, each fed on payday before the month can spend it. Change a monthly
    contribution and the finish date moves; add a one-off $50 and the pot jumps. Across all four,
    the household is putting away ${money(totalMonthly)} a month toward things it can name.</p>
  </div>
  <section class="grid two-even">${cards}</section>
  <section class="panel" style="margin-top:18px">
    <h2>Start a new goal</h2>
    <p class="panel-note">A goal with a name and a date beats a vague intention. It joins the book
    the moment you add it — give it a monthly amount and it gets a finish date like the others.</p>
    <div class="grid three">
      <div><label class="field" for="new-goal-name">Goal name</label><input type="text" id="new-goal-name" placeholder="e.g. A greenhouse for the garden"></div>
      <div><label class="field" for="new-goal-target">Target ($)</label><input type="number" id="new-goal-target" min="0" step="10" placeholder="900"></div>
      <div><label class="field" for="new-goal-monthly">Per month ($)</label><input type="number" id="new-goal-monthly" min="0" step="5" placeholder="75"></div>
    </div>
    <p style="margin-top:12px"><button data-action="add-goal">Add this goal</button></p>
  </section>`;
}

export function wireGoals(root, state, rerender) {
  root.addEventListener('change', (event) => {
    const field = event.target.closest('[data-goal-monthly]');
    if (!field) return;
    const goal = state.goals.find((g) => g.id === field.dataset.goalMonthly);
    goal.monthly = amount(field.value);
    saveState(state);
    rerender();
  });
  root.addEventListener('click', (event) => {
    const topup = event.target.closest('[data-goal-topup]');
    if (topup) {
      const goal = state.goals.find((g) => g.id === topup.dataset.goalTopup);
      goal.saved = Math.min(goal.target, goal.saved + 50);
      saveState(state);
      rerender();
      return;
    }
    if (event.target.closest('[data-action="add-goal"]')) {
      const name = root.querySelector('#new-goal-name').value.trim();
      const target = amount(root.querySelector('#new-goal-target').value);
      const monthly = amount(root.querySelector('#new-goal-monthly').value);
      if (name && target > 0) {
        const colors = ['#2e5d3a', '#c98a2d', '#4a7d8c', '#c25e7e', '#7d6ba8', '#a8552f'];
        state.goals.push({
          id: newId('goal'),
          name,
          color: colors[state.goals.length % colors.length],
          target,
          saved: 0,
          monthly,
          note: 'Added by the household — a new name for money to answer to.',
        });
        saveState(state);
        rerender();
      }
    }
  });
}

/* ---------------- Bills ---------------- */

export function renderBills(state) {
  const sorted = [...state.bills]
    .map((bill) => ({ bill, due: nextDue(bill.day) }))
    .sort((a, b) => a.due.daysAway - b.due.daysAway);

  const chips = sorted
    .filter(({ bill }) => !bill.paid)
    .map(({ bill, due }) => `
      <div class="due-chip${due.daysAway <= 3 ? ' soon' : ''}">
        <div class="due-day">${bill.day} Nov</div>
        <div>${bill.name}</div>
        <div class="num"><strong>${money(bill.amount)}</strong> · ${due.when}</div>
      </div>`)
    .join('');

  const rows = sorted.map(({ bill, due }) => `
    <tr>
      <td>${bill.name}</td>
      <td>${due.label}<span class="sub" style="display:block;color:var(--ink-soft);font-size:13px">${bill.paid ? 'settled for November' : due.when}</span></td>
      <td class="num">${money(bill.amount)}</td>
      <td>${bill.autopay ? 'Autopay' : 'Pay by hand'}</td>
      <td>${bill.paid ? '<span class="stamp">Paid</span>' : '<span class="stamp red">Due</span>'}</td>
      <td class="row-actions"><button class="small ghost" data-bill-toggle="${bill.id}">${bill.paid ? 'Undo' : 'Mark paid'}</button></td>
    </tr>`).join('');

  const paidSum = state.bills.filter((bill) => bill.paid).reduce((sum, bill) => sum + bill.amount, 0);
  const dueSum = billsTotal(state) - paidSum;

  return `
  <div class="pagehead">
    <p class="dateline">Bills calendar · the fixed dates</p>
    <h1>When the money leaves</h1>
    <p class="lede">Nine bills, nine fixed dates. These are not extra spending — every one is
    already counted inside the Planner's categories — but their dates decide whether the month
    feels calm or tight. Mark one paid and the book remembers.</p>
  </div>

  <section class="panel">
    <h2>Still to go out</h2>
    <p class="panel-note">What's left of November, in the order it leaves.</p>
    <div class="due-strip">${chips || '<p>Everything is settled. A rare and lovely sight.</p>'}</div>
  </section>

  <section class="grid kpis" style="margin-top:18px">
    <div class="kpi"><div class="kpi-label">Bills in total</div><div class="kpi-value num">${money(billsTotal(state))}</div><div class="kpi-note">every month, on fixed dates</div></div>
    <div class="kpi"><div class="kpi-label">Already out</div><div class="kpi-value num">${money(paidSum)}</div><div class="kpi-note">${state.bills.filter((b) => b.paid).length} of ${state.bills.length} bills settled</div></div>
    <div class="kpi red"><div class="kpi-label">Still to go</div><div class="kpi-value num">${money(dueSum)}</div><div class="kpi-note">gas on the 28th, school meals on the 30th</div></div>
    <div class="kpi brass"><div class="kpi-label">Biggest single bill</div><div class="kpi-value num">${money(Math.max(...state.bills.map((b) => b.amount)))}</div><div class="kpi-note">the mortgage, on the 1st</div></div>
  </section>

  <section class="panel" style="margin-top:18px">
    <h2>November's bills, in date order</h2>
    <div class="table-scroll"><table class="ledger">
      <thead><tr><th>Bill</th><th>Next due</th><th class="num">Amount</th><th>How</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="panel-note">Autopay covers the mortgage, the loans and the contracts — the three paid
    by hand (electricity, gas, school meals) are the ones that can ambush a month, so they are the
    ones this page watches.</p>
  </section>`;
}

export function wireBills(root, state, rerender) {
  root.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-bill-toggle]');
    if (!toggle) return;
    const bill = state.bills.find((b) => b.id === toggle.dataset.billToggle);
    bill.paid = !bill.paid;
    saveState(state);
    rerender();
  });
}
