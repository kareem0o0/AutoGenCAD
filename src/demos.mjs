import { codeBlock, escape, icon } from './components.mjs';

export const sample = `using var part = PartSession.Create(
    swApp,
    description: "Spacer ring");

part.AnnularDisk(
    outerDiameter: 0.100,
    innerDiameter: 0.035,
    thickness: 0.010,
    featureName: "Ring",
    sketchName: "RingProfile");`;

const field = (id, key, label, min, max, value) => `<div class="param"><label for="${id}-${key}">${label}</label><output for="${id}-${key}" data-value="${key}">${value} mm</output><input id="${id}-${key}" data-param="${key}" type="range" min="${min}" max="${max}" value="${value}" aria-valuetext="${value} mm"></div>`;

export function geometryDemo(id) {
  return `<div class="workbench geometry-demo" data-geometry id="${id}">
    <div class="panel-bar"><span>${icon('cube')} Parametric spacer ring</span><span class="panel-label">Interactive simulation</span></div>
    <div class="geometry-layout">
      <div class="geometry-stage">
        <svg viewBox="0 0 500 316" role="img" aria-label="Dimensioned top and section views of a spacer ring">
          <defs>
            <pattern id="${id}-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#cbd7cd"/></pattern>
            <radialGradient id="${id}-metal"><stop stop-color="#c6d6d0"/><stop offset="1" stop-color="#92aea5"/></radialGradient>
            <pattern id="${id}-hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><path d="M0 0v6" stroke="#547765" stroke-width="1.5"/></pattern>
          </defs>
          <path fill="url(#${id}-grid)" d="M0 0h500v316H0z"/>
          <text x="22" y="29" class="svg-label">TOP VIEW</text>
          <path d="M26 128h448M250 36v191" class="centerline"/>
          <path data-profile d="M184 128a66 66 0 1 0 132 0a66 66 0 1 0-132 0M226.9 128a23.1 23.1 0 1 0 46.2 0a23.1 23.1 0 1 0-46.2 0" fill="url(#${id}-metal)" fill-rule="evenodd" stroke="#42685b" stroke-width="1.8"/>
          <path d="M250 45v166M164 128h172" class="centerline"/>
          <text x="332" y="111" data-dimension="outer" class="svg-dimension">Ø100</text>
          <text x="332" y="150" data-dimension="bore" class="svg-dimension">Ø35</text>
          <path d="M326 107h-12m12 39h-49" class="centerline"/>
          <path d="M22 232h456" stroke="#b2c0b4"/>
          <text x="22" y="256" class="svg-label">SECTION</text>
          <rect x="184" y="267" width="42.9" height="12" data-section="left" fill="url(#${id}-hatch)" stroke="#42685b"/>
          <rect x="273.1" y="267" width="42.9" height="12" data-section="right" fill="url(#${id}-hatch)" stroke="#42685b"/>
          <text x="332" y="278" data-dimension="thickness" class="svg-dimension">10 mm</text>
        </svg>
      </div>
      <div class="geometry-controls">
        <h3>Part parameters</h3>
        ${field(id,'outer','Outer diameter',60,135,100)}
        ${field(id,'bore','Bore diameter',15,55,35)}
        ${field(id,'thickness','Thickness',4,24,10)}
        <p class="fine">Dimensions in millimeters. The C# example uses meters. The browser draws a preview without running SOLIDWORKS.</p>
      </div>
    </div>
    ${codeBlock('Illustrative C# recipe', sample)}
  </div>`;
}

export function accordions(items) {
  return `<div class="accordion">${items.map(([title, content]) => `<details><summary>${title}${icon('down')}</summary><div>${content}</div></details>`).join('')}</div>`;
}

export function tabs(id, items) {
  return `<div class="tabs" data-tabs>
    <div class="tab-list" aria-label="Choose a topic">${items.map(([name], index) => `<a href="#${id}-${index}" id="${id}-tab-${index}">${name}</a>`).join('')}</div>
    ${items.map(([name, content], index) => `<section class="tab-panel" id="${id}-${index}" aria-labelledby="${id}-tab-${index}"><h3>${name}</h3>${content}</section>`).join('')}
  </div>`;
}
