import { icon } from './components.mjs';

export const sample = `using var part = PartSession.Create(
    swApp,
    description: "Spacer ring");

part.AnnularDisk(
    outerDiameter: 0.100,
    innerDiameter: 0.035,
    thickness: 0.010,
    featureName: "Ring",
    sketchName: "RingProfile");`;

export function accordions(items) {
  return `<div class="accordion">${items.map(([title, content]) => `<details><summary>${title}${icon('down')}</summary><div>${content}</div></details>`).join('')}</div>`;
}

export function tabs(id, items) {
  return `<div class="tabs" data-tabs>
    <div class="tab-list" aria-label="Choose a topic">${items.map(([name], index) => `<a href="#${id}-${index}" id="${id}-tab-${index}">${name}</a>`).join('')}</div>
    ${items.map(([name, content], index) => `<section class="tab-panel" id="${id}-${index}" aria-labelledby="${id}-tab-${index}"><h3>${name}</h3>${content}</section>`).join('')}
  </div>`;
}
