// format.js — small display helpers shared by every view:
// money with commas and no pennies on whole dollars, signed money
// for transactions, percents, and the calendar maths for bills and
// goal dates. Pure functions, no state.

export function money(value) {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${digits}`;
}

export function moneyExact(value) {
  // For transaction rows, where the cents are the point.
  const sign = value < 0 ? '-' : '+';
  const fixed = Math.abs(value).toFixed(2);
  const [whole, cents] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${grouped}.${cents}`;
}

export function percent(part, whole, digits = 0) {
  if (!whole) return '0%';
  return `${((part / whole) * 100).toFixed(digits)}%`;
}

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// The book is set in November 2026; "today" is the 26th.
export const TODAY = { year: 2026, month: 11, day: 26 };
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function monthName(monthNumber) {
  return MONTH_NAMES[monthNumber - 1];
}

// The next date a bill falls due, on or after today, as words:
// "Saturday 28 November" — plus how far away it is.
export function nextDue(dayOfMonth) {
  let year = TODAY.year;
  let month = TODAY.month;
  if (dayOfMonth < TODAY.day) {
    month += 1;
    if (month > 12) { month = 1; year += 1; }
  }
  const date = new Date(year, month - 1, dayOfMonth);
  const daysAway = Math.round((date - new Date(TODAY.year, TODAY.month - 1, TODAY.day)) / 86400000);
  const label = `${DAY_NAMES[date.getDay()]} ${dayOfMonth} ${MONTH_NAMES[month - 1]}`;
  const when = daysAway === 0 ? 'today' : daysAway === 1 ? 'tomorrow' : `in ${daysAway} days`;
  return { label, when, daysAway };
}

// When a goal completes at a steady monthly contribution:
// "June 2027 (7 months away)".
export function goalEta(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return { label: 'Reached', months: 0 };
  if (goal.monthly <= 0) return { label: 'No monthly amount set', months: Infinity };
  const months = Math.ceil(remaining / goal.monthly);
  const index = (TODAY.month - 1) + months;
  const label = `${MONTH_NAMES[index % 12]} ${TODAY.year + Math.floor(index / 12)}`;
  return { label, months };
}
