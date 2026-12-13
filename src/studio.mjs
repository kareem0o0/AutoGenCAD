import { escape, icon } from './components.mjs';

const workflows = [
  {
    key: 'ring', label: 'Model a spacer', file: 'spacer-ring', prompt: 'Model a spacer ring with a 100 mm outer diameter, a 35 mm bore, and a 10 mm thickness.',
    features: ['Concentric sketch', 'Boss extrude · 10 mm', 'Verify diameters'],
    plan: 'Sketch two concentric circles, constrain the diameters, then extrude the annular profile 10 mm.',
    review: 'Check both diameters and the extrusion depth before using the part.'
  },
  {
    key: 'plate', label: 'Drill a mounting plate', file: 'mounting-plate', prompt: 'Make a 120 × 80 × 8 mm mounting plate with four Ø8 mm through-holes on a 96 × 56 mm pattern.',
    features: ['Base sketch · 120 × 80', 'Boss extrude · 8 mm', 'Through-hole pattern'],
    plan: 'Extrude the base plate, locate four hole centers from the edges, then cut through the full thickness.',
    review: 'Check the hole pattern and edge clearance against the mating component.'
  },
  {
    key: 'inspect', label: 'Inspect the holes', file: 'mounting-plate', prompt: 'Check whether the four mounting holes go all the way through the plate.',
    features: ['Select cylindrical faces', 'Check both plate faces', 'Review four candidates'],
    plan: 'Find cylindrical faces and compare each candidate’s ends with the upper and lower plate faces.',
    review: 'Four candidate through-holes in this example. Confirm the face references and units in native CAD.'
  }
];

const point = ([x, y, z]) => [260 + (x - y) * 2.06, 171 + (x + y) * .88 - z * 2.2];
const coord = result => result.map(number => number.toFixed(1)).join(' ');
const path = (points, close = true) => 'M' + points.map(vertex => coord(point(vertex))).join('L') + (close ? 'Z' : '');
const arc = (r, start, end, z, cx = 0, cy = 0, segments = 60) =>
  Array.from({length: segments + 1}, (_, i) => {
    const angle = start + (end - start) * i / segments;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle), z];
  });
const circle = (r, z, x = 0, y = 0) => path(arc(r, 0, Math.PI * 2, z, x, y));
const surface = (d, material, additional = '') =>
  `<path d="${d}" fill="url(#${material})" fill-rule="evenodd" stroke="#526171" stroke-width="1.25" ${additional}/>`;

function model(id, type) {
  const isRing = type === 'ring';
  const z = isRing ? 10 : 8;
  const top = id + '-top';
  const edge = id + '-edge';
  const bore = id + '-bore';
  const gold = '#ad3b27';
  const holes = [[-48,-28],[48,-28],[-48,28],[48,28]];
  const front = isRing
    ? surface(path([...arc(50, -Math.PI / 4, 3 * Math.PI / 4, z), ...arc(50, 3 * Math.PI / 4, -Math.PI / 4, 0)]), edge)
    : surface(path([[-60,40,z],[60,40,z],[60,40,0],[-60,40,0]]), edge)
      + surface(path([[60,40,z],[60,-40,z],[60,-40,0],[60,40,0]]), bore);
  const cutouts = isRing ? circle(17.5, z) : holes.map(([x,y]) => circle(4,z,x,y)).join('');
  const topPath = isRing ? circle(50,z) : path([[-60,-40,z],[60,-40,z],[60,40,z],[-60,40,z]]);
  const cavities = isRing
    ? surface(path([...arc(17.5, 3 * Math.PI / 4, 7 * Math.PI / 4, z), ...arc(17.5, 7 * Math.PI / 4, 3 * Math.PI / 4, 0)]), bore)
      + `<path d="${path(arc(17.5, .04, 3.10, z + .05), false)}" fill="none" stroke="#637889"/>`
    : holes.map(([x,y]) => surface(circle(4,z,x,y), bore)).join('');
  const lines = isRing ? `<g class="model-measure" fill="none" stroke="${gold}" stroke-width="1">
    <path d="M101 175v89m318-89v89M101 255h318m-318 0 8-4m-8 4 8 4m310-4-8-4m8 4-8 4"/>
    <path d="M267 145h118l33-44h56M418 211l31 12h25"/>
    <circle cx="267" cy="145" r="2.3" fill="${gold}"/>
  </g><g class="model-dim measure-label" fill="${gold}"><text x="260" y="276" text-anchor="middle">Ø100 mm</text><text x="425" y="94">Ø35 mm</text><text x="441" y="217">10 mm</text></g>`
    : `<g class="model-measure" fill="none" stroke="${gold}" stroke-width="1">
    <path d="M44 165v96m432-96v96M44 251h432m-432 0 8-4m-8 4 8 4m424-4-8-4m8 4-8 4"/>
    <path d="M337 174h65l32-55h47"/>
    <circle cx="337" cy="174" r="2.3" fill="${gold}"/>
    ${type === 'inspect' ? holes.map(([x,y]) => `<path d="${circle(6.6,z+.1,x,y)}" stroke-dasharray="3 3"/>`).join('') : ''}
  </g><g class="model-dim measure-label" fill="${gold}"><text x="260" y="272" text-anchor="middle">120 × 80 mm</text><text x="428" y="111">4 × Ø8</text></g>`;

  return `<svg class="studio-model" viewBox="0 0 520 330" role="img" aria-label="${isRing ? 'Isometric spacer ring with diameter and thickness callouts' : 'Isometric mounting plate with four drilled holes'}">
    <defs>
      <linearGradient id="${top}" x2=".85" y2="1"><stop stop-color="#edf4fa"/><stop offset=".46" stop-color="#c5d2df"/><stop offset="1" stop-color="#99abbd"/></linearGradient>
      <linearGradient id="${edge}" x2="1" y2=".2"><stop stop-color="#9babba"/><stop offset="1" stop-color="#536879"/></linearGradient>
      <linearGradient id="${bore}" x2=".3" y2="1"><stop stop-color="#9cacbd"/><stop offset="1" stop-color="#485b6b"/></linearGradient>
      <radialGradient id="${id}-shadow"><stop stop-color="#536879" stop-opacity=".23"/><stop offset="1" stop-color="#536879" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="260" cy="220" rx="177" ry="49" fill="url(#${id}-shadow)"/>
    <g class="model-assembly"><g>${front}${cavities}${surface(topPath + cutouts, top)}${isRing ? `<path d="${path(arc(48.1, .07, 3.08, z), false)}" fill="none" stroke="#f5f8fc" stroke-opacity=".63"/>` : ''}</g>
    ${lines}</g>
    <g transform="translate(47 292)" stroke-width="1.5" fill="none"><path d="M0 0v-22" stroke="#4c75a4"/><path d="M0 0l-17 8" stroke="#b74e42"/><path d="M0 0l17 8" stroke="#527c6a"/></g>
    <g class="model-dim" fill="#4f595d"><text x="43" y="264">Z</text><text x="19" y="305">X</text><text x="68" y="305">Y</text></g>
  </svg>`;
}

export function studio(id, { hero = false } = {}) {
  const first = workflows[0];
  return `<div class="studio${hero ? ' studio-hero' : ''}" id="${id}" data-studio${hero ? ' data-pointer-stage' : ''}>
    <div class="studio-bar"><span class="studio-brand">${icon('cube')} AutoGenCAD <b>Workbench</b></span><span class="studio-label"><i></i> Browser simulation</span></div>
    <div class="studio-grid">
      <div class="studio-canvas">
        <div class="canvas-top"><span><i></i> <span data-model-file>${first.file}</span></span><span>Isometric / mm</span></div>
        ${workflows.map(({key}, index) => `<div class="model-view" data-model="${key}"${index ? ' hidden' : ''}>${model(id + '-' + key, key)}</div>`).join('')}
        <div class="canvas-bottom"><span>Model preview</span><button type="button" class="measure-toggle" data-measures aria-pressed="true">Dimensions <span aria-hidden="true">●</span></button></div>
      </div>
      <div class="studio-chat">
        <div class="chat-head"><span class="chat-icon">${icon('ai')}</span><div><h3>CadAI</h3><p>Guided design session</p></div></div>
        <div class="studio-choices" role="group" aria-label="Example design tasks">
          ${workflows.map((item,index) => `<button type="button" data-studio-choice="${item.key}" aria-pressed="${!index}" data-file="${item.file}" data-prompt="${escape(item.prompt)}" data-plan="${escape(item.plan)}" data-review="${escape(item.review)}" data-features="${escape(item.features.join('|'))}">${item.label}</button>`).join('')}
        </div>
        <div class="studio-prompt" data-studio-prompt>${first.prompt}</div>
        <button type="button" class="button primary run-studio" data-studio-run>${icon('play')} Run example</button>
        <div class="studio-result" data-studio-result hidden>
          <p><strong>Proposed plan</strong> <span data-studio-plan></span></p>
          <ol data-studio-features></ol>
          <p><strong>Review</strong> <span data-studio-review></span></p>
        </div>
        <p class="studio-note" data-studio-note>Prepared examples · No SOLIDWORKS connection</p>
        <p class="sr-only" data-studio-status role="status"></p>
      </div>
    </div>
  </div>`;
}

const films = {
  cadai: { title: 'A sketch, an extrusion, a check.', description: 'Choose a spacer-ring prompt, review the proposed modeling steps, then inspect the dimensions.', file: 'cadai-workflow', transcript: 'The CadAI workbench opens on an isometric spacer ring. The operator runs the spacer example, revealing a concentric sketch, an extrusion and a diameter check. They then switch to a mounting plate and run a through-hole inspection.' },
  'cadai-revision': { title: 'A revision that clears the edge.', description: 'Check the proposed 6 mm center offset and compare it with the corrected 9 mm offset.', file: 'cadai-revision', transcript: 'An engineer asks to place four Ø8 mm holes 6 mm from the plate edges. The browser subtracts the 4 mm radius and finds only 2 mm of material. The operator reviews a corrected 9 mm offset, leaving the 5 mm required by the example rule.' },
  cadkit: { title: 'Change the part with three numbers.', description: 'Adjust a spacer ring and see the drawing and C# update from the same inputs.', file: 'cadkit-workflow', transcript: 'The CadKit workbench opens on a 100 mm spacer ring. The operator changes the outer diameter, bore and thickness. The top and section views update, as do the three numbers in the C# recipe.' },
  'cadkit-stack': { title: 'From stack parameters to a drawing.', description: 'Try a stack that exceeds the envelope, inspect the section view, then reduce the part count.', file: 'cadkit-stack', transcript: 'The assembly begins with three spacers in a 48 mm envelope. The operator adds spacers until there are six, making the stack 10 mm too tall. They switch to the section drawing and reduce the quantity to four, leaving 10 mm of available space.' }
};

export function film(key) {
  const item = films[key];
  return `<figure class="film">
    <video controls playsinline muted preload="none" poster="/assets/media/${item.file}.webp" width="1280" height="720" aria-label="${escape(item.title)}">
      <source src="/assets/media/${item.file}.mp4" type="video/mp4">
      <track kind="captions" src="/assets/media/${item.file}.vtt" srclang="en" label="English">
      <a href="/assets/media/${item.file}.mp4">Play the workflow recording</a>
    </video>
    <figcaption><span>${key.startsWith('cadai') ? 'CadAI' : 'CadKit'} / Recorded browser demo</span><h3>${item.title}</h3><p>${item.description}</p><details class="transcript"><summary>Read video transcript</summary><p>${item.transcript}</p></details></figcaption>
  </figure>`;
}
