// main.js — the router. One page, six views, hash routes:
//   #/          Overview     — the month at a glance
//   #/planner   Planner      — every figure editable
//   #/whatif    What-if      — levers that re-price the year
//   #/goals     Goals        — what the money is for
//   #/bills     Bills        — when the money leaves
//   #/guide     Guide        — the method, checked live
//
// State is loaded once from the store and shared by every view.
// Each draw swaps in a fresh <main> element before wiring, so a
// view's event listeners live exactly as long as its markup does
// and never stack up across re-renders.

import { loadState } from './store.js';
import { renderOverview, renderGuide } from './views.js';
import {
  renderPlanner, wirePlanner,
  renderWhatIf, wireWhatIf,
  renderGoals, wireGoals,
  renderBills, wireBills,
} from './planner.js';

const state = loadState();
let view = document.querySelector('#view');

const ROUTES = {
  '/': { nav: 'overview', render: renderOverview, wire: null },
  '/planner': { nav: 'planner', render: renderPlanner, wire: wirePlanner },
  '/whatif': { nav: 'whatif', render: renderWhatIf, wire: wireWhatIf },
  '/goals': { nav: 'goals', render: renderGoals, wire: wireGoals },
  '/bills': { nav: 'bills', render: renderBills, wire: wireBills },
  '/guide': { nav: 'guide', render: renderGuide, wire: null },
};

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function draw() {
  const route = ROUTES[currentPath()];
  const fresh = view.cloneNode(false);
  view.replaceWith(fresh);
  view = fresh;
  view.innerHTML = route.render(state);
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === route.nav);
  });
  if (route.wire) route.wire(view, state, draw);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', draw);
draw();
