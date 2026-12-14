import { escape, icon, textLink } from './components.mjs';

const films = {
  'cadai-solidworks': {
    label: 'CadAI / Illustrated SOLIDWORKS workflow',
    title: 'Model a pillow-block bearing housing inside SOLIDWORKS.',
    description: 'Procedural 3D illustration of the CadAI SOLIDWORKS Task Pane add-in: turn an engineering prompt into Sketch1, Boss-Extrude1, Mid-Plane arch pedestal, Ø34 through-bore, 4× Ø9 mounting holes, and bore chamfers.',
    file: 'cadai-solidworks',
    transcript: 'Illustrated SOLIDWORKS workflow (not a recorded live SOLIDWORKS session). Inside an illustrated SOLIDWORKS desktop with the CadAI Add-in docked in the Task Pane, an engineer requests a pillow-block bearing housing. CadAI generates C# SOLIDWORKS API operations and opens Sketch1 on the Top Plane, constraining a 124 by 56 millimeter base with R8 corners from under-defined blue to fully defined black. Boss-Extrude1 previews and commits the 12 millimeter AISI 304 steel base in the PropertyManager. Sketch2 on the Front Plane defines the 64 millimeter arch pedestal centered at Z equals 42, extruded Mid-Plane to 24 millimeters. Cut-Extrude1 removes the concentric 34 millimeter through-bore, Cut-Extrude2 adds four 9 millimeter mounting holes on a 94 by 28 millimeter pitch, and Chamfer1 bevels both bore faces at 1.5 millimeters by 45 degrees. CadAI verifies 9.5 millimeter minimum wall clearance, 0.92 kilogram estimated mass, one solid body, and zero rebuild errors in PillowBlock.SLDPRT.'
  },
  'cadkit-solidworks': {
    label: 'CadKit / Illustrated SOLIDWORKS workflow',
    title: 'Assemble a shaft coupling and export Section A–A in SOLIDWORKS.',
    description: 'Procedural 3D illustration of the CadKit .NET 10 SDK driving ISldWorks: fix DriveFlange, mate DrivenFlange and bronze CenteringSleeve, pattern 4× M8 bolts and nuts, verify 0 interferences in 3D Section View, then generate ShaftCoupling.SLDDRW with GD&T, BOM, and Rev A PDF.',
    file: 'cadkit-solidworks',
    transcript: 'Illustrated SOLIDWORKS workflow (not a recorded live SOLIDWORKS session). A CadKit .NET 10 C# recipe docked in the SOLIDWORKS Task Pane drives assembly creation in ShaftCoupling.SLDASM. DriveFlange with a 36.0 millimeter pilot spigot is fixed at the origin. DrivenFlange aligns concentrically clear of the spigot and slides coincident flush at X equals zero over the spigot into a 36.2 millimeter recess with 0.5 millimeter axial clearance. A bronze CenteringSleeve aligns concentrically outside the hub and glides into the 20.0 millimeter bore. Four M8 by 26 hex bolts and four matching M8 hex nuts seat on the 68 millimeter bolt circle. Interference detection confirms zero interferences across 11 parts, and a live 3D Front Plane section view verifies the 0.5 millimeter spigot gap and sleeve seating. DrawingSession then switches to ShaftCoupling.SLDDRW to lay out the Front view, hatched Section A-A, concentricity GD&T frame, Ra 1.6 machining finish, shaded isometric view, 11-part bill of materials, and Rev A PDF export.'
  },
  cadai: {
    label: 'CadAI / Illustrated CAD workflow',
    title: 'From blank sketch plane to verified flange.',
    description: 'Procedural 3D workflow illustration: sketch a dimensioned flange, grow the 12 mm extrusion, cut a Ø34 mm through-bore, pattern 4× Ø10 mm bolt holes, and bevel a 1.5 mm bore chamfer with synchronized feature history.',
    file: 'cadai-workflow',
    transcript: 'Illustrated CAD workflow in the AutoGenCAD Workbench. Starting from a blank Top Plane in Normal-To view, CadAI sketches and fully defines a 120 by 80 millimeter rounded flange with R16 corners. The camera orbits to 3D isometric as Boss-Extrude grows the solid flange to 12 millimeters. A concentric 34 millimeter bore sketch is cut all the way through the solid, followed by a 10 millimeter corner bolt hole expanded into a 2 by 2 pattern on an 88 by 48 millimeter pitch. After a closeup 1.5 millimeter by 45 degree chamfer on the central bore, the finished isometric view verifies all six synchronized features.'
  },
  cadkit: {
    label: 'CadKit / Illustrated CAD workflow',
    title: 'Mate five parts, verify fit, and cut Section A–A.',
    description: 'Procedural 3D workflow illustration: fix the base flange, insert and mate a bronze bushing, two spacer rings, and a retainer cap, check the 44 / 50 mm envelope, then generate a hatched Section A–A drawing with a 5-part BOM.',
    file: 'cadkit-workflow',
    transcript: 'Illustrated CAD workflow in the AutoGenCAD Workbench driven by a CadKit C# recipe in meters. The assembly fixes a 92 millimeter BaseFlange with an integral 28 millimeter guide shaft (top at 42 millimeters) at the origin. BronzeBushing (28.2 millimeter bore), two 8 millimeter SpacerRing instances (28.4 millimeter bores), and an anodized RetainerCap (29.0 millimeter counterbore) each move laterally above the shaft tip, align concentrically to the nominal shaft axis, and lower vertically to seat flush with coincident mates to reach a 44 millimeter total height. An envelope check confirms 6 millimeters of axial clearance and 2 millimeters of radial (4 millimeters diametral) clearance inside the 50 by 96 millimeter limit with zero collisions. A 3D midplane section cut verifies 1.0 millimeter axial and 0.5 millimeter radial (1.0 millimeter diametral) cap clearance over the shaft before transitioning into a synchronized Section A–A engineering drawing with isometric inset, callout balloons, and a bill of materials totaling five parts.'
  }
};

export function film(key) {
  const item = films[key];
  return `<figure class="film" data-card-light>
    <video controls playsinline muted preload="none" poster="/assets/media/${item.file}.webp" width="1280" height="720" aria-label="${escape(item.title)}">
      <source src="/assets/media/${item.file}.mp4" type="video/mp4">
      <track kind="captions" src="/assets/media/${item.file}.vtt" srclang="en" label="English">
      <a href="/assets/media/${item.file}.mp4">Play the workflow film</a>
    </video>
    <figcaption><span>${item.label}</span><h3>${item.title}</h3><p>${item.description}</p><details class="transcript"><summary>Read video transcript</summary><p>${item.transcript}</p></details></figcaption>
  </figure>`;
}

const showcasePanels = [
  {
    key: 'cadkit',
    tab: 'CadKit · .SLDASM → .SLDDRW',
    glyph: 'layers',
    file: 'ShaftCoupling.SLDASM → .SLDDRW',
    filmKey: 'cadkit-solidworks',
    heading: 'Deterministic assembly & Section A–A.',
    summary: 'Drive native Desktop SOLIDWORKS assemblies, collision checks, free-space 2D drawing views, GD&T callouts, and BOMs from maintainable C#/.NET 10 engines.',
    specs: [
      ['Execution', '100% offline C# / .NET 10 IPC'],
      ['Verification', '0 interferences · 11-part BOM'],
      ['Deliverables', '.SLDASM, .SLDDRW, Rev A PDF'],
      ['Deployment', 'Customer-licensed Desktop SOLIDWORKS']
    ],
    ctaUrl: '/cadkit/',
    ctaLabel: 'Explore CadKit Platform'
  },
  {
    key: 'cadai',
    tab: 'CadAI · Task Pane → .SLDPRT',
    glyph: 'ai',
    file: 'PillowBlock.SLDPRT · Task Pane',
    filmKey: 'cadai-solidworks',
    heading: 'Local-first AI inside the Task Pane.',
    summary: 'Translate unstructured RFQ requirements and company design rules into typed SOLIDWORKS operations behind a mandatory human review gate—zero cloud CAD uploads.',
    specs: [
      ['AI Privacy', 'Local LLM or private ZDR tenant'],
      ['Control Gate', 'Engineer reviews plan before execution'],
      ['Part Output', 'Fully defined sketches & features'],
      ['Validation', 'Wall-clearance & mass verification']
    ],
    ctaUrl: '/cadai/',
    ctaLabel: 'Explore Private CadAI'
  }
];

export function heroShowcase() {
  return `<div class="cad-stage" id="home-showcase" data-cad-stage>
    <div class="cad-stage-chrome">
      <div class="cad-stage-tabs" role="tablist" aria-label="SOLIDWORKS workflow showcase">
        ${showcasePanels.map((p, i) => `<button type="button" role="tab" id="stage-tab-${p.key}" aria-controls="stage-panel-${p.key}" aria-selected="${i === 0}" data-showcase-tab="${p.key}">${icon(p.glyph)}<span>${p.tab}</span></button>`).join('')}
      </div>
      <div class="cad-stage-telemetry">
        <span class="cad-coords" data-cad-coords aria-hidden="true">X +000.0 · Y +000.0 mm</span>
        <span class="cad-stage-badge"><i></i> Illustrated SOLIDWORKS workflow</span>
      </div>
    </div>
    <div class="cad-stage-body">
      <span class="cad-axis-x" aria-hidden="true"></span>
      <span class="cad-axis-y" aria-hidden="true"></span>
      ${showcasePanels.map((p, i) => {
        const media = films[p.filmKey];
        return `<div class="cad-stage-panel" id="stage-panel-${p.key}" role="tabpanel" aria-labelledby="stage-tab-${p.key}" data-showcase-panel="${p.key}"${i ? ' hidden' : ''}>
          <div class="cad-stage-viewport">
            <video controls playsinline muted preload="${i === 0 ? 'metadata' : 'none'}" poster="/assets/media/${media.file}.webp" width="1280" height="720" aria-label="${escape(media.title)}">
              <source src="/assets/media/${media.file}.mp4" type="video/mp4">
              <track kind="captions" src="/assets/media/${media.file}.vtt" srclang="en" label="English">
              <a href="/assets/media/${media.file}.mp4">Play the workflow film</a>
            </video>
          </div>
          <aside class="cad-stage-specs">
            <p class="cad-stage-file"><i></i> ${p.file}</p>
            <h2>${p.heading}</h2>
            <p class="cad-stage-copy">${p.summary}</p>
            <dl class="cad-spec-list">
              ${p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
            </dl>
            <div class="cad-stage-actions">${textLink(p.ctaUrl, p.ctaLabel)}</div>
          </aside>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}
