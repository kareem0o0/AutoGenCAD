for (const lab of document.querySelectorAll('[data-revision-lab]')) {
  const holes = [...lab.querySelectorAll('[data-hole]')];
  const edgeLine = lab.querySelector('[data-edge-line]');
  const dimension = lab.querySelector('[data-edge-dim]');
  const view = lab.querySelector('[data-revision-view]');
  const result = lab.querySelector('[data-revision-result]');
  const check = lab.querySelector('[data-check-revision]');
  const apply = lab.querySelector('[data-apply-revision]');
  const reset = lab.querySelector('[data-reset-revision]');
  const radius = 4;
  const minimum = 5;
  const proposedOffset = 6;
  const correctedOffset = radius + minimum;

  function render(offset, reviewed) {
    const clearance = offset - radius;
    const meetsRule = clearance >= minimum;
    const inset = offset * 1.5;
    const x = 70 + inset;
    const y = 20 + inset;

    holes.forEach((hole, index) => {
      hole.setAttribute('cx', index % 2 ? 250 - inset : x);
      hole.setAttribute('cy', index < 2 ? y : 200 - inset);
    });
    edgeLine.setAttribute('d', `M${x} 20H54V${y}H${x}`);
    dimension.setAttribute('y', y + 3);
    dimension.textContent = offset + ' mm';
    view.textContent = (meetsRule ? 'Revised' : 'Proposed') + ' pattern · Ø8 mm holes';
    lab.dataset.reviewState = reviewed ? (meetsRule ? 'passes' : 'fails') : 'proposed';
    result.hidden = !reviewed;
    if (reviewed) {
      result.querySelector('strong').textContent = meetsRule ? 'Meets the example rule' : 'Edge clearance is too small';
      result.querySelector('p').textContent = meetsRule
        ? `${offset} mm − ${radius} mm = ${clearance} mm of material. Verify the revised pattern in native CAD before release.`
        : `${offset} mm − ${radius} mm = ${clearance} mm of material. Move the centers to at least ${correctedOffset} mm from each edge.`;
    }
    check.disabled = reviewed;
    apply.disabled = !reviewed || meetsRule;
    reset.hidden = !reviewed;
  }

  check.addEventListener('click', () => {
    render(proposedOffset, true);
    apply.focus();
  });
  apply.addEventListener('click', () => {
    render(correctedOffset, true);
    reset.focus();
  });
  reset.addEventListener('click', () => {
    render(proposedOffset, false);
    check.focus();
  });
}

const svgNamespace = 'http://www.w3.org/2000/svg';
function shape(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

for (const lab of document.querySelectorAll('[data-stack-lab]')) {
  const inputs = [...lab.querySelectorAll('[data-stack-input]')];
  const buttons = [...lab.querySelectorAll('[data-stack-view]')];
  const scenes = [...lab.querySelectorAll('[data-stack-scene]')];
  const parts = lab.querySelector('[data-stack-parts]');
  const section = lab.querySelector('[data-stack-section]');
  const title = lab.querySelector('[data-stack-svg-label]');
  const status = lab.querySelector('[data-stack-status]');
  const limit = 48;
  let view = 'assembly';

  function render() {
    const { count, thickness, gap } = Object.fromEntries(inputs.map(input => [input.dataset.stackInput, input.valueAsNumber]));
    const height = count * thickness + (count - 1) * gap;
    const remaining = limit - height;
    const scale = 150 / Math.max(limit, height);
    const projection = 125 / Math.max(limit, height);
    const bottom = 210;
    const physicalLimit = bottom - limit * scale;

    const assemblyParts = [];
    const sectionCuts = [];
    for (let i = 0; i < count; i++) {
      const top = 190 - (i * (thickness + gap) + thickness) * projection;
      const end = top + thickness * projection;
      const side = shape('path', { d: `M151 ${top} Q151 ${top + 31} 220 ${top + 31} T289 ${top} V${end} Q289 ${end + 31} 220 ${end + 31} T151 ${end}Z`, class:'stack-side' });
      const face = shape('ellipse', { cx:220, cy:top, rx:69, ry:20, class:'stack-face' });
      const bore = shape('ellipse', { cx:220, cy:top, rx:22, ry:6, class:'stack-bore' });
      assemblyParts.push(side, face, bore);

      const sectionTop = bottom - (i * (thickness + gap) + thickness) * scale;
      for (const x of [164,233]) {
        sectionCuts.push(shape('rect', { x, y:sectionTop, width:43, height:thickness * scale, class:'stack-section', fill:`url(#${parts.dataset.hatch})` }));
      }
    }
    parts.replaceChildren(...assemblyParts);
    section.replaceChildren(...sectionCuts);
    lab.querySelector('[data-envelope]').setAttribute('d', `M149 ${bottom}h148M149 ${physicalLimit}h148M292 ${physicalLimit}V${bottom}`);
    lab.querySelector('[data-envelope-label]').setAttribute('y', (physicalLimit + bottom) / 2 + 4);
    title.textContent = count + (count === 1 ? ' SPACER / ' : ' SPACERS / ') + (view === 'assembly' ? 'ASSEMBLY' : 'SECTION');
    lab.querySelector('[data-stack-height]').textContent = height + ' mm';
    lab.querySelector('[data-stack-clearance]').textContent = remaining + ' mm';
    lab.querySelector('[data-stack-count]').textContent = count;
    lab.dataset.fit = remaining < 0 ? 'exceeds' : 'fits';
    status.textContent = remaining < 0
      ? `Exceeds the mounting space by ${-remaining} mm.`
      : remaining === 0 ? 'Uses the full mounting space.' : 'Fits within the mounting space.';

    for (const input of inputs) {
      const value = input.value + input.dataset.unit;
      lab.querySelector(`[data-stack-out="${input.dataset.stackInput}"]`).textContent = value;
      input.setAttribute('aria-valuetext', value);
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      view = button.dataset.stackView;
      buttons.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      scenes.forEach(scene => scene.toggleAttribute('hidden', scene.dataset.stackScene !== view));
      render();
    });
  }
  inputs.forEach(input => input.addEventListener('input', render));
  render();
}
