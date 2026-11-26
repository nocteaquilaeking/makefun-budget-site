// data.js — the seed book for Hearth & Ledger.
//
// Everything the site opens with lives here: the Hartley household,
// their November 2026 plan (income, budget lines by category, the
// savings transfers, the recurring bills and the savings goals), the
// recent transactions for the overview, and twelve months of history for
// the trend chart. The figures are one consistent set: category
// totals, bill amounts and goal contributions all tie back to the
// same lines, so every page of the site tells the same story.
//
// store.js clones this seed into editable state; nothing here is
// mutated at run time.

export const HOUSEHOLD = {
  name: 'The Hartleys',
  members: 'Maya, Daniel, June (9) and Theo (6)',
  home: 'A terraced house on Willow Lane, Maplewood',
  monthLabel: 'November 2026',
  todayLabel: 'Thursday 26 November 2026',
  dayOfMonth: 26,
  daysInMonth: 30,
};

export const SEED = {
  income: [
    { id: 'inc-maya', name: 'Maya — salary, Maplewood Primary School', amount: 3720 },
    { id: 'inc-daniel', name: 'Daniel — salary, Hartley Design Co.', amount: 2610 },
    { id: 'inc-stall', name: 'Weekend market stall — plants & preserves', amount: 140 },
  ],

  // kind: 'need' lines are the costs of running the house; 'want'
  // lines are the choices. The guide page reads the split live.
  categories: [
    {
      id: 'housing', name: 'Housing', kind: 'need', color: '#2e5d3a',
      lines: [
        { id: 'h1', name: 'Mortgage payment', planned: 1745, actual: 1745 },
        { id: 'h2', name: 'Home insurance', planned: 96, actual: 96 },
        { id: 'h3', name: 'Repairs & upkeep', planned: 120, actual: 45 },
      ],
    },
    {
      id: 'utilities', name: 'Utilities & running the house', kind: 'need', color: '#6d8f3f',
      lines: [
        { id: 'u1', name: 'Electricity', planned: 132, actual: 118 },
        { id: 'u2', name: 'Gas (heating)', planned: 84, actual: 79 },
        { id: 'u3', name: 'Water', planned: 46, actual: 46 },
        { id: 'u4', name: 'Internet (fibre)', planned: 55, actual: 55 },
        { id: 'u5', name: 'Mobile phones (two)', planned: 68, actual: 68 },
      ],
    },
    {
      id: 'groceries', name: 'Groceries & household', kind: 'need', color: '#c98a2d',
      lines: [
        { id: 'g1', name: 'Weekly supermarket shops', planned: 640, actual: 512 },
        { id: 'g2', name: 'Market & bakery', planned: 110, actual: 96 },
        { id: 'g3', name: 'Cleaning & household supplies', planned: 60, actual: 41 },
      ],
    },
    {
      id: 'transport', name: 'Transport', kind: 'need', color: '#4a7d8c',
      lines: [
        { id: 't1', name: 'Car loan', planned: 289, actual: 289 },
        { id: 't2', name: 'Fuel', planned: 170, actual: 141 },
        { id: 't3', name: 'Car insurance & tax', planned: 118, actual: 118 },
        { id: 't4', name: 'Parking & transit passes', planned: 45, actual: 38 },
      ],
    },
    {
      id: 'health', name: 'Health', kind: 'need', color: '#7d6ba8',
      lines: [
        { id: 'he1', name: 'Health insurance top-up', planned: 142, actual: 142 },
        { id: 'he2', name: 'Pharmacy & dental', planned: 80, actual: 63 },
        { id: 'he3', name: 'Gym (Maya)', planned: 39, actual: 39 },
      ],
    },
    {
      id: 'kids', name: 'Kids & school', kind: 'need', color: '#c25e7e',
      lines: [
        { id: 'k1', name: 'School meals (two kids)', planned: 156, actual: 132 },
        { id: 'k2', name: 'Clubs & swimming lessons', planned: 88, actual: 88 },
        { id: 'k3', name: 'Clothes & shoes', planned: 90, actual: 74 },
      ],
    },
    {
      id: 'dining', name: 'Dining & takeaways', kind: 'want', color: '#b3402a',
      lines: [
        { id: 'd1', name: 'Restaurants', planned: 160, actual: 188 },
        { id: 'd2', name: 'Takeaway nights', planned: 90, actual: 118 },
        { id: 'd3', name: 'Coffee out', planned: 45, actual: 39 },
      ],
    },
    {
      id: 'fun', name: 'Fun & going out', kind: 'want', color: '#a8552f',
      lines: [
        { id: 'f1', name: 'Streaming & music', planned: 34, actual: 34 },
        { id: 'f2', name: 'Cinema & days out', planned: 85, actual: 62 },
        { id: 'f3', name: 'Books & games', planned: 40, actual: 27 },
      ],
    },
    {
      id: 'subs', name: 'Subscriptions & tools', kind: 'want', color: '#64748b',
      lines: [
        { id: 's1', name: 'Cloud storage & apps', planned: 21, actual: 21 },
        { id: 's2', name: 'News & magazines', planned: 18, actual: 18 },
        { id: 's3', name: "Daniel's design software", planned: 29, actual: 29 },
      ],
    },
    {
      id: 'personal', name: 'Personal & clothing', kind: 'want', color: '#946b54',
      lines: [
        { id: 'p1', name: 'Clothing (adults)', planned: 110, actual: 88 },
        { id: 'p2', name: 'Haircuts & care', planned: 55, actual: 40 },
      ],
    },
    {
      id: 'gifts', name: 'Gifts & giving', kind: 'want', color: '#5b7d5a',
      lines: [
        { id: 'gi1', name: 'Gifts', planned: 75, actual: 60 },
        { id: 'gi2', name: 'Charity & community', planned: 40, actual: 40 },
      ],
    },
    {
      id: 'buffer', name: 'Buffer for surprises', kind: 'need', color: '#8a6d3b',
      lines: [
        { id: 'b1', name: 'Unplanned & miscellaneous', planned: 150, actual: 96 },
      ],
    },
  ],

  // Money that leaves on payday, before the month starts spending.
  // Each transfer feeds a goal below (or the investing pot).
  transfers: [
    { id: 'tr-emergency', name: 'Emergency fund', amount: 350, goalId: 'goal-emergency' },
    { id: 'tr-holiday', name: 'Family holiday fund', amount: 200, goalId: 'goal-holiday' },
    { id: 'tr-bigbuys', name: 'Big buys (washing machine)', amount: 80, goalId: 'goal-washer' },
    { id: 'tr-gifts', name: 'Birthdays & gifts fund', amount: 60, goalId: 'goal-gifts' },
    { id: 'tr-invest', name: 'Long-term investing', amount: 120, goalId: null },
  ],

  goals: [
    {
      id: 'goal-emergency', name: 'Emergency fund', color: '#2e5d3a',
      target: 13200, saved: 6450, monthly: 350,
      note: 'Just under three months of essential spending (about $4,500 a month), so a broken boiler or a lost job is a problem, not a crisis.',
    },
    {
      id: 'goal-holiday', name: 'Family holiday — Lisbon, next summer', color: '#c98a2d',
      target: 2400, saved: 1150, monthly: 200,
      note: 'Flights, a week in a small apartment near the Alfama, and enough left over for pastéis every day.',
    },
    {
      id: 'goal-washer', name: 'New washing machine', color: '#4a7d8c',
      target: 650, saved: 410, monthly: 80,
      note: 'The current one sounds like a small aircraft. Replacing it before it floods the kitchen.',
    },
    {
      id: 'goal-gifts', name: 'Birthdays & gifts fund', color: '#c25e7e',
      target: 600, saved: 240, monthly: 60,
      note: 'So December and the spring birthday run never land on the credit card.',
    },
  ],

  // The fixed dates money leaves the account. Amounts tie back to
  // the planner lines above; the bills page is the calendar view of
  // the same money.
  bills: [
    { id: 'bill-mortgage', name: 'Mortgage', day: 1, amount: 1745, autopay: true, paid: true },
    { id: 'bill-car', name: 'Car loan', day: 5, amount: 289, autopay: true, paid: true },
    { id: 'bill-health', name: 'Health insurance top-up', day: 8, amount: 142, autopay: true, paid: true },
    { id: 'bill-internet', name: 'Internet (fibre)', day: 12, amount: 55, autopay: true, paid: true },
    { id: 'bill-phones', name: 'Mobile phones', day: 15, amount: 68, autopay: true, paid: true },
    { id: 'bill-electric', name: 'Electricity', day: 21, amount: 118, autopay: false, paid: true },
    { id: 'bill-water', name: 'Water', day: 24, amount: 46, autopay: true, paid: true },
    { id: 'bill-gas', name: 'Gas (heating)', day: 28, amount: 79, autopay: false, paid: false },
    { id: 'bill-meals', name: 'School meals top-up', day: 30, amount: 52, autopay: false, paid: false },
  ],
};

// Recent activity for the overview page, newest first.
export const TRANSACTIONS = [
  { date: '25 Nov', label: 'GreenMart Supermarket', category: 'Groceries & household', amount: -86.4 },
  { date: '24 Nov', label: 'Maya — salary in', category: 'Income', amount: 3720 },
  { date: '24 Nov', label: 'Fuel, Route 9 petrol station', category: 'Transport', amount: -52.1 },
  { date: '23 Nov', label: 'Bella Italia — family dinner', category: 'Dining & takeaways', amount: -64.0 },
  { date: '22 Nov', label: 'Electricity bill paid', category: 'Utilities & running the house', amount: -118.0 },
  { date: '21 Nov', label: 'Market stall takings', category: 'Income', amount: 140.0 },
  { date: '20 Nov', label: "Kids' swimming club", category: 'Kids & school', amount: -44.0 },
  { date: '19 Nov', label: 'PharmaCity', category: 'Health', amount: -23.6 },
  { date: '18 Nov', label: 'Transfer to emergency fund', category: 'Savings', amount: -350.0 },
];

// Twelve months of the book so far, for the overview trend chart.
// November is the live plan: its spent figure is the plan total,
// and its saved figure is the month's payday transfers.
export const HISTORY = [
  { month: 'Dec', income: 6590, spent: 5920, saved: 720 },
  { month: 'Jan', income: 6310, spent: 5340, saved: 690 },
  { month: 'Feb', income: 6470, spent: 5510, saved: 750 },
  { month: 'Mar', income: 6470, spent: 5690, saved: 810 },
  { month: 'Apr', income: 6590, spent: 5420, saved: 780 },
  { month: 'May', income: 6470, spent: 5380, saved: 840 },
  { month: 'Jun', income: 6310, spent: 5480, saved: 690 },
  { month: 'Jul', income: 6470, spent: 5905, saved: 565 },
  { month: 'Aug', income: 6470, spent: 5240, saved: 810 },
  { month: 'Sep', income: 6590, spent: 5610, saved: 830 },
  { month: 'Oct', income: 6470, spent: 5180, saved: 860 },
  { month: 'Nov', income: 6470, spent: 5325, saved: 810 },
];
