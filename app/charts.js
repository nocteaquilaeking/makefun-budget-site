// charts.js — the site's charts, drawn as inline SVG strings.
// No library: a donut for where the money went, grouped bars for
// the six-month trend, and a two-line projection for the what-if
// studio. Each builder takes plain data and returns markup the
// views drop into the page.

import { money } from './format.js';

function polar(cx, cy, radius, angleDegrees) {
  const radians = ((angleDegrees - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
}

// Donut of spending by category. segments: [{label, value, color}].
// The centre carries the total; slices under 4% are drawn but not
// labelled, so small categories never collide.
export function donutChart(segments, centreLabel) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const outer = 104;
  const inner = 66;
  let angle = 0;
  const paths = [];
  for (const segment of segments) {
    const sweep = (segment.value / total) * 360;
    if (sweep > 0.5) {
      const [x1, y1] = polar(cx, cy, outer, angle);
      const [x2, y2] = polar(cx, cy, outer, angle + sweep);
      const [x3, y3] = polar(cx, cy, inner, angle + sweep);
      const [x4, y4] = polar(cx, cy, inner, angle);
      const large = sweep > 180 ? 1 : 0;
      paths.push(
        `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${outer} ${outer} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} ` +
        `L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" ` +
        `fill="${segment.color}"><title>${segment.label}: ${money(segment.value)}</title></path>`,
      );
    }
    angle += sweep;
  }
  return (
    `<svg viewBox="0 0 220 220" class="chart donut" role="img" aria-label="Spending by category, total ${money(total)}">` +
    paths.join('') +
    `<text x="${cx}" y="${cy - 6}" class="chart-centre-top" text-anchor="middle">${centreLabel}</text>` +
    `<text x="${cx}" y="${cy + 18}" class="chart-centre-value" text-anchor="middle">${money(total)}</text>` +
    `</svg>`
  );
}

// Grouped bars: for each month, income (sage) against spending
// (brass), with the saved amount noted under the month name. The
// bar width adapts to the number of months, so a full year of
// groups never crowds its neighbours.
export function trendChart(history) {
  const width = 640;
  const height = 250;
  const base = 208;
  const top = 18;
  const max = Math.max(...history.map((row) => Math.max(row.income, row.spent))) * 1.08;
  const groupWidth = width / history.length;
  const barWidth = Math.min(26, (groupWidth - 9) / 2);
  const scale = (value) => (value / max) * (base - top);
  const parts = [
    `<line x1="0" y1="${base}" x2="${width}" y2="${base}" class="chart-axis"/>`,
  ];
  history.forEach((row, index) => {
    const gx = index * groupWidth + groupWidth / 2;
    const incomeHeight = scale(row.income);
    const spentHeight = scale(row.spent);
    parts.push(
      `<rect x="${(gx - barWidth - 3).toFixed(1)}" y="${(base - incomeHeight).toFixed(1)}" width="${barWidth}" height="${incomeHeight.toFixed(1)}" class="bar-income"><title>${row.month} income ${money(row.income)}</title></rect>`,
      `<rect x="${(gx + 3).toFixed(1)}" y="${(base - spentHeight).toFixed(1)}" width="${barWidth}" height="${spentHeight.toFixed(1)}" class="bar-spent"><title>${row.month} spent ${money(row.spent)}</title></rect>`,
      `<text x="${gx}" y="${base + 18}" class="chart-label" text-anchor="middle">${row.month}</text>`,
      `<text x="${gx}" y="${base + 34}" class="chart-sublabel" text-anchor="middle">${money(row.saved)}</text>`,
    );
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="chart trend" role="img" aria-label="Income against spending for the last twelve months">${parts.join('')}</svg>`;
}

// Two cumulative lines over 12 months: savings under the current
// plan against savings under the visitor's what-if scenario.
export function projectionChart(currentMonthly, scenarioMonthly, startSaved) {
  const width = 640;
  const height = 250;
  const base = 210;
  const top = 16;
  const left = 8;
  const right = width - 8;
  const months = 12;
  const endCurrent = startSaved + currentMonthly * months;
  const endScenario = startSaved + scenarioMonthly * months;
  const max = Math.max(endCurrent, endScenario) * 1.05 || 1;
  const point = (monthIndex, value) => {
    const x = left + (monthIndex / months) * (right - left);
    const y = base - (value / max) * (base - top);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const line = (monthly, className) => {
    const points = [];
    for (let m = 0; m <= months; m += 1) points.push(point(m, startSaved + monthly * m));
    return `<polyline points="${points.join(' ')}" class="${className}"/>`;
  };
  const endY = (value) => base - (value / max) * (base - top);
  return (
    `<svg viewBox="0 0 ${width} ${height}" class="chart projection" role="img" aria-label="Projected savings over twelve months">` +
    `<line x1="${left}" y1="${base}" x2="${right}" y2="${base}" class="chart-axis"/>` +
    line(currentMonthly, 'line-current') +
    line(scenarioMonthly, 'line-scenario') +
    `<circle cx="${right}" cy="${endY(endCurrent).toFixed(1)}" r="4" class="dot-current"/>` +
    `<circle cx="${right}" cy="${endY(endScenario).toFixed(1)}" r="4" class="dot-scenario"/>` +
    `<text x="${right - 4}" y="${(endY(endCurrent) - 10).toFixed(1)}" class="chart-endlabel current" text-anchor="end">Plan: ${money(endCurrent)}</text>` +
    `<text x="${right - 4}" y="${(endY(endScenario) + 18).toFixed(1)}" class="chart-endlabel scenario" text-anchor="end">Scenario: ${money(endScenario)}</text>` +
    `<text x="${left}" y="${base + 20}" class="chart-label">Dec</text>` +
    `<text x="${right}" y="${base + 20}" class="chart-label" text-anchor="end">Next Nov</text>` +
    `</svg>`
  );
}

// A slim planned-vs-actual bar for one category or line: the track
// is the plan, the fill is what has been spent, and the fill turns
// red-ink past 100%.
export function planBar(planned, actual) {
  const ratio = planned > 0 ? actual / planned : 0;
  const widthPercent = Math.min(100, ratio * 100);
  const over = ratio > 1;
  return (
    `<span class="planbar${over ? ' over' : ''}"><span class="planbar-fill" style="width:${widthPercent.toFixed(1)}%"></span></span>` +
    `<span class="planbar-note">${Math.round(ratio * 100)}% of plan</span>`
  );
}
