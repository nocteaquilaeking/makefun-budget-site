// store.js — the household's book: editable state, persistence,
// and every total the site shows, computed in one place so all six
// pages agree with each other.
//
// State starts as a clone of the seed in data.js. Any edit a visitor
// makes is saved to localStorage under one key and read back on the
// next visit; if storage is unavailable (a private window, an old
// browser) the site keeps working on the in-memory copy.

import { SEED } from './data.js';

const STORAGE_KEY = 'hearth-ledger-book-v1';

function cloneSeed() {
  return JSON.parse(JSON.stringify(SEED));
}

let memoryFallback = null;

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.categories && parsed.income) return parsed;
    }
  } catch {
    if (memoryFallback) return memoryFallback;
  }
  return cloneSeed();
}

export function saveState(state) {
  memoryFallback = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage refused; the in-memory copy above still carries the visit.
  }
}

export function resetState() {
  const fresh = cloneSeed();
  saveState(fresh);
  return fresh;
}

// ---- totals ------------------------------------------------------

export function sumLines(lines, field) {
  return lines.reduce((total, line) => total + (Number(line[field]) || 0), 0);
}

export function categoryTotals(category) {
  return {
    planned: sumLines(category.lines, 'planned'),
    actual: sumLines(category.lines, 'actual'),
  };
}

export function incomeTotal(state) {
  return state.income.reduce((total, source) => total + (Number(source.amount) || 0), 0);
}

export function transfersTotal(state) {
  return state.transfers.reduce((total, transfer) => total + (Number(transfer.amount) || 0), 0);
}

export function spendingTotals(state) {
  let planned = 0;
  let actual = 0;
  for (const category of state.categories) {
    const totals = categoryTotals(category);
    planned += totals.planned;
    actual += totals.actual;
  }
  return { planned, actual };
}

// Planned spending split by the seed's need/want kinds, for the
// guide page's 50/30/20 comparison.
export function kindTotals(state) {
  let needs = 0;
  let wants = 0;
  for (const category of state.categories) {
    const { planned } = categoryTotals(category);
    if (category.kind === 'want') wants += planned;
    else needs += planned;
  }
  return { needs, wants };
}

export function billsTotal(state) {
  return state.bills.reduce((total, bill) => total + (Number(bill.amount) || 0), 0);
}

// The whole month on one line: what comes in, what is planned to go
// out (spending plus the payday transfers), and the cushion nobody
// has assigned yet.
export function monthSummary(state) {
  const income = incomeTotal(state);
  const transfers = transfersTotal(state);
  const spending = spendingTotals(state);
  return {
    income,
    transfers,
    plannedSpend: spending.planned,
    actualSpend: spending.actual,
    leftToSpend: spending.planned - spending.actual,
    unassigned: income - transfers - spending.planned,
    savingsRate: income ? transfers / income : 0,
  };
}

let idCounter = 0;
export function newId(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}
