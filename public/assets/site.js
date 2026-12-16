(() => {
  const nav = document.querySelector('.nav');
  const menu = nav.querySelector('.site-menu');
  const toggle = nav.querySelector('.menu-toggle');
  const dropdowns = [...nav.querySelectorAll('.nav-dropdown')];

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    if (!open) dropdowns.forEach(dropdown => { dropdown.open = false; });
  }

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => {
    if (event.target.closest('a') && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
    }
  });
  for (const dropdown of dropdowns) {
    dropdown.addEventListener('toggle', () => {
      if (!dropdown.open) return;
      dropdowns.filter(other => other !== dropdown).forEach(other => { other.open = false; });
    });
  }
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) setMenu(false);
    else {
      dropdowns.filter(dropdown => !dropdown.contains(event.target)).forEach(dropdown => {
        dropdown.open = false;
      });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = dropdowns.find(dropdown => dropdown.open);
    if (open) {
      open.open = false;
      open.querySelector('summary').focus();
    } else if (toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 920px)').addEventListener('change', () => setMenu(false));
  document.documentElement.classList.add('enhanced');

  // Precision scroll progress hairline under the sticky header
  const scrollBar = document.querySelector('.scroll-progress');
  if (scrollBar) {
    let scrollRaf = 0;
    const syncScroll = () => {
      scrollRaf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      scrollBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };
    window.addEventListener('scroll', () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScroll);
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScroll);
    }, { passive: true });
    syncScroll();
  }

  // Tabs (CadKit 5-engine explorer)
  for (const group of document.querySelectorAll('[data-tabs]')) {
    const list = group.querySelector('.tab-list');
    const tabs = [...list.querySelectorAll('a')];
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    list.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[index].id);
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].tabIndex = 0;
    });

    function activate(index) {
      tabs.forEach((tab, position) => {
        const active = index === position;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[position].hidden = !active;
      });
    }

    function activateFragment() {
      const index = tabs.findIndex(tab => tab.hash === location.hash);
      if (index >= 0) activate(index);
      return index;
    }

    function select(index) {
      activate(index);
      history.replaceState(null, '', tabs[index].hash);
    }

    if (activateFragment() < 0) activate(0);
    window.addEventListener('hashchange', activateFragment);
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(index);
      });
      tab.addEventListener('keydown', event => {
        const keys = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
          ' ': index,
          Enter: index
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        select(keys[event.key]);
        tabs[keys[event.key]].focus();
      });
    });
  }

  // Hero SOLIDWORKS Showcase Switcher
  for (const stage of document.querySelectorAll('[data-cad-stage]')) {
    const stageTabs = [...stage.querySelectorAll('[data-showcase-tab]')];
    const stagePanels = [...stage.querySelectorAll('[data-showcase-panel]')];
    const activateStage = (key) => {
      stageTabs.forEach(tab => {
        const active = tab.dataset.showcaseTab === key;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      stagePanels.forEach(panel => {
        const active = panel.dataset.showcasePanel === key;
        panel.hidden = !active;
        if (!active) {
          const vid = panel.querySelector('video');
          if (vid && !vid.paused) vid.pause();
        }
      });
    };
    stageTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateStage(tab.dataset.showcaseTab));
      tab.addEventListener('keydown', event => {
        const keys = {
          ArrowLeft: (index + stageTabs.length - 1) % stageTabs.length,
          ArrowRight: (index + 1) % stageTabs.length,
          Home: 0,
          End: stageTabs.length - 1
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        const next = stageTabs[keys[event.key]];
        activateStage(next.dataset.showcaseTab);
        next.focus();
      });
    });
  }

  // CAD Pointer-Reactive Motion System (desktop fine pointers + reduced-motion safe)
  const pointerMedia = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const formatCoord = (val) => (val >= 0 ? '+' : '-') + Math.abs(val).toFixed(1).padStart(5, '0');

  // 1. Blueprint Drafting Fields across EVERY light section on the page (unified single listener)
  const FIELD_SELECTOR = '[data-cad-field], .band, .feature-section, .solution-strip, .pricing-section, .trust-strip, .cta-wrap';
  let activeField = null;
  let fieldRaf = 0;
  let fieldClientX = 0;
  let fieldClientY = 0;
  let fieldTarget = null;

  const commitField = () => {
    fieldRaf = 0;
    const nextField = fieldTarget && fieldTarget.closest ? fieldTarget.closest(FIELD_SELECTOR) : null;
    if (activeField && activeField !== nextField) {
      activeField.classList.remove('is-tracking');
    }
    activeField = nextField;
    if (!activeField) return;
    const rect = activeField.getBoundingClientRect();
    activeField.style.setProperty('--gx', (fieldClientX - rect.left).toFixed(1) + 'px');
    activeField.style.setProperty('--gy', (fieldClientY - rect.top).toFixed(1) + 'px');
    activeField.classList.add('is-tracking');
  };

  document.addEventListener('pointermove', event => {
    if (!pointerMedia.matches || event.pointerType === 'touch') return;
    fieldClientX = event.clientX;
    fieldClientY = event.clientY;
    fieldTarget = event.target;
    if (!fieldRaf) fieldRaf = requestAnimationFrame(commitField);
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    if (activeField) {
      activeField.classList.remove('is-tracking');
      activeField = null;
    }
  }, { passive: true });

  // 2. Hero CAD Stage: damped orthogonal crosshairs + live millimeter coordinate telemetry + bezel glow
  for (const stage of document.querySelectorAll('[data-cad-stage]')) {
    const body = stage.querySelector('.cad-stage-body');
    const coords = stage.querySelector('[data-cad-coords]');
    if (!body) continue;
    let active = false;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0, bw = 1, bh = 1;

    const tick = () => {
      raf = 0;
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      body.style.setProperty('--sx', cx.toFixed(1) + 'px');
      body.style.setProperty('--sy', cy.toFixed(1) + 'px');
      if (coords) {
        const mmX = ((cx / Math.max(1, bw)) - 0.5) * 240;
        const mmY = (0.5 - (cy / Math.max(1, bh))) * 140;
        coords.textContent = `X ${formatCoord(mmX)} · Y ${formatCoord(mmY)} mm`;
      }
      if (active && (Math.abs(tx - cx) > 0.35 || Math.abs(ty - cy) > 0.35)) {
        raf = requestAnimationFrame(tick);
      }
    };

    body.addEventListener('pointerenter', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = body.getBoundingClientRect();
      bw = rect.width;
      bh = rect.height;
      tx = cx = event.clientX - rect.left;
      ty = cy = event.clientY - rect.top;
      active = true;
      stage.classList.add('is-tracking');
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    body.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = body.getBoundingClientRect();
      bw = rect.width;
      bh = rect.height;
      tx = Math.min(bw, Math.max(0, event.clientX - rect.left));
      ty = Math.min(bh, Math.max(0, event.clientY - rect.top));
      if (!active) {
        active = true;
        stage.classList.add('is-tracking');
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    body.addEventListener('pointerleave', () => {
      active = false;
      stage.classList.remove('is-tracking');
      if (coords) coords.textContent = 'X +000.0 · Y +000.0 mm';
    }, { passive: true });
  }

  // 3. 3D Perspective Tilt + Specular Cursor Spotlight on cards
  for (const card of document.querySelectorAll('[data-tilt]')) {
    const maxDeg = card.dataset.tilt === 'subtle' ? 3.2 : 4.4;
    let raf = 0;
    let rx = 0, ry = 0, px = 0, py = 0;
    const apply = () => {
      raf = 0;
      card.style.setProperty('--px', px.toFixed(1) + 'px');
      card.style.setProperty('--py', py.toFixed(1) + 'px');
      card.style.setProperty('--tilt-x', rx.toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', ry.toFixed(2) + 'deg');
    };
    card.addEventListener('pointerenter', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      card.classList.add('is-hovered');
    }, { passive: true });
    card.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      px = event.clientX - rect.left;
      py = event.clientY - rect.top;
      const nx = (px / Math.max(1, rect.width)) - 0.5;
      const ny = (py / Math.max(1, rect.height)) - 0.5;
      rx = -ny * maxDeg * 2;
      ry = nx * maxDeg * 2;
      if (!card.classList.contains('is-hovered')) card.classList.add('is-hovered');
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      card.classList.remove('is-hovered');
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    }, { passive: true });
  }

  // 4. Cursor-Tracked Surface & Border Illumination
  for (const el of document.querySelectorAll('[data-card-light]')) {
    let raf = 0;
    let px = 0, py = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty('--px', px.toFixed(1) + 'px');
      el.style.setProperty('--py', py.toFixed(1) + 'px');
    };
    el.addEventListener('pointerenter', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      el.classList.add('is-lit');
    }, { passive: true });
    el.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      px = event.clientX - rect.left;
      py = event.clientY - rect.top;
      if (!el.classList.contains('is-lit')) el.classList.add('is-lit');
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      el.classList.remove('is-lit');
    }, { passive: true });
  }

  // 5. Subtle Magnetic Pull + Specular Sheen on Primary CTAs
  for (const btn of document.querySelectorAll('.button.primary, .nav-cta')) {
    let raf = 0;
    let mx = 0, my = 0, px = 0, py = 0;
    const apply = () => {
      raf = 0;
      btn.style.setProperty('--mag-x', mx.toFixed(2) + 'px');
      btn.style.setProperty('--mag-y', my.toFixed(2) + 'px');
      btn.style.setProperty('--px', px.toFixed(1) + 'px');
      btn.style.setProperty('--py', py.toFixed(1) + 'px');
    };
    btn.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = btn.getBoundingClientRect();
      px = event.clientX - rect.left;
      py = event.clientY - rect.top;
      mx = ((px / Math.max(1, rect.width)) - 0.5) * 7;
      my = ((py / Math.max(1, rect.height)) - 0.5) * 5;
      btn.classList.add('is-magnetic');
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    btn.addEventListener('pointerleave', () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      btn.classList.remove('is-magnetic');
      btn.style.removeProperty('--mag-x');
      btn.style.removeProperty('--mag-y');
    }, { passive: true });
  }

  // 6. Empty-Space Interactive Mechanical Part Spawner (click -> drop; hold -> inflate balloon -> drop; drag -> cancel for text copy)
  (() => {
    const BLOCKED_SELECTOR = [
      'a', 'button', 'input', 'select', 'textarea', 'label', 'summary', 'details',
      'video', 'audio', 'code', 'pre', 'table', '[role="button"]', '[role="tab"]',
      '.site-header', '.site-footer', '.cad-stage', '.intake-form', '.roi-panel',
      '.tabs', '.code-panel', '.accordion', '.dropdown-panel', '.film', '.plan',
      '.role-row', '.role-sidebar', '.application-grid article', '.surface',
      '.trust-grid > div', '.upload-dropzone', '.cta-block'
    ].join(',');

    const PART_KINDS = ['gear', 'flange', 'bearing', 'hexNut', 'spacer', 'plate', 'coupling', 'pulley', 'sprocket', 'impeller', 'bracket', 'knob', 'cam'];
    const HOLD_DELAY_MS = 140;
    const HOLD_FULL_SEC = 2.1;
    const MAX_SCALE = 4.3;
    const CLICK_SCALE = 1.25;
    const DRAG_CANCEL_PX = 6;
    const BASE_RADIUS = 23;
    const GRAVITY = 1160;
    const MAX_PARTS = 28;
    // A held part dangles from the cursor on a spring and swings as the mouse moves.
    // Each part gets its own spring, rope length and grip strength, so no two cling the same way.
    const rand = (min, max) => min + Math.random() * (max - min);

    let canvas = null;
    let ctx = null;
    let dpr = 1;
    let cw = 0;
    let ch = 0;
    let raf = 0;
    let lastTs = 0;
    let lastKind = '';
    const parts = [];
    const rings = [];
    let pending = null;

    const isKitTheme = () => document.body.classList.contains('theme-kit');
    const accentHex = () => (isKitTheme() ? '#2c5d4e' : '#a73a29');

    function ensureCanvas() {
      if (canvas) return;
      canvas = document.createElement('canvas');
      canvas.className = 'cad-parts-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }

    function resizeCanvas() {
      if (!canvas) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pickKind() {
      let kind = PART_KINDS[Math.floor(Math.random() * PART_KINDS.length)];
      if (kind === lastKind) {
        kind = PART_KINDS[(PART_KINDS.indexOf(kind) + 1 + Math.floor(Math.random() * (PART_KINDS.length - 1))) % PART_KINDS.length];
      }
      lastKind = kind;
      return kind;
    }

    function pickFinish(kind) {
      if (kind === 'spacer' || kind === 'bearing') {
        return { fill: '#e5cfad', shade: '#c5a273', stroke: '#4d3a24', bore: '#f8f7f2' };
      }
      if (kind === 'flange' || kind === 'coupling') {
        return { fill: '#d6dfd9', shade: '#a4b5ac', stroke: '#2c3d37', bore: '#f8f7f2' };
      }
      return { fill: '#e1e5e1', shade: '#b3bdb7', stroke: '#26302d', bore: '#f8f7f2' };
    }

    function spawnRing(x, y, startR, endR) {
      rings.push({ x, y, r: startR, endR, alpha: 0.72, color: accentHex() });
    }

    function createPart(x, y, state) {
      const kind = pickKind();
      const finish = pickFinish(kind);
      const part = {
        kind,
        finish,
        x,
        y,
        vx: (Math.random() - 0.5) * 180,
        vy: -(135 + Math.random() * 115),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 5.2,
        scale: state === 'inflating' ? 0.62 : CLICK_SCALE * rand(0.85, 1.2),
        state,
        holdTime: 0,
        alpha: 1,
        teeth: kind === 'gear' ? (10 + Math.floor(Math.random() * 4)) : 16,
        spring: rand(38, 95),
        damping: rand(1.1, 2.6),
        rope: rand(18, 70),
        grip: rand(0.55, 1.7),
        bounceWalls: Math.random() < 0.6,
        bounceFloor: Math.random() < 0.55,
        bounced: false
      };
      parts.push(part);
      if (parts.length > MAX_PARTS) parts.shift();
      return part;
    }

    function drawCenterlines(c, r, color) {
      c.save();
      c.strokeStyle = color;
      c.globalAlpha *= 0.45;
      c.lineWidth = 0.85;
      c.setLineDash([3.5, 3]);
      c.beginPath();
      c.moveTo(-r * 1.12, 0);
      c.lineTo(r * 1.12, 0);
      c.moveTo(0, -r * 1.12);
      c.lineTo(0, r * 1.12);
      c.stroke();
      c.restore();
    }

    function drawPartShape(c, part) {
      const r = BASE_RADIUS;
      const { fill, shade, stroke } = part.finish;
      const accent = accentHex();
      const grad = c.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, fill);
      grad.addColorStop(1, shade);

      c.fillStyle = grad;
      c.strokeStyle = stroke;
      c.lineWidth = 1.45;
      c.lineJoin = 'round';

      if (part.kind === 'gear') {
        const n = part.teeth;
        const ro = r * 1.04;
        const ri = r * 0.8;
        c.beginPath();
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2;
          const step = (Math.PI * 2) / n;
          c.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
          c.lineTo(Math.cos(a0 + step * 0.18) * ro, Math.sin(a0 + step * 0.18) * ro);
          c.lineTo(Math.cos(a0 + step * 0.46) * ro, Math.sin(a0 + step * 0.46) * ro);
          c.lineTo(Math.cos(a0 + step * 0.64) * ri, Math.sin(a0 + step * 0.64) * ri);
        }
        c.closePath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const hx = Math.cos(a) * r * 0.54;
          const hy = Math.sin(a) * r * 0.54;
          c.moveTo(hx + r * 0.14, hy);
          c.arc(hx, hy, r * 0.14, 0, Math.PI * 2);
        }
        c.moveTo(r * 0.27, 0);
        c.arc(0, 0, r * 0.27, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        // Keyway notch + dashed pitch circle
        c.save();
        c.strokeStyle = accent;
        c.setLineDash([3, 2.5]);
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(0, 0, r * 0.91, 0, Math.PI * 2);
        c.stroke();
        c.restore();
        c.strokeRect(-r * 0.075, -r * 0.35, r * 0.15, r * 0.1);
      } else if (part.kind === 'flange') {
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const hx = Math.cos(a) * r * 0.76;
          const hy = Math.sin(a) * r * 0.76;
          c.moveTo(hx + r * 0.115, hy);
          c.arc(hx, hy, r * 0.115, 0, Math.PI * 2);
        }
        c.moveTo(r * 0.34, 0);
        c.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        c.beginPath();
        c.arc(0, 0, r * 0.52, 0, Math.PI * 2);
        c.stroke();

        // Dashed bolt circle
        c.save();
        c.strokeStyle = accent;
        c.setLineDash([3, 2.5]);
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(0, 0, r * 0.76, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      } else if (part.kind === 'bearing') {
        // Outer race ring (transparent center)
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.moveTo(r * 0.8, 0);
        c.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        // Race cage ring
        c.save();
        c.fillStyle = '#394643';
        c.beginPath();
        c.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        c.moveTo(r * 0.5, 0);
        c.arc(0, 0, r * 0.5, 0, Math.PI * 2);
        c.fill('evenodd');
        c.restore();

        // 8 metallic rolling balls
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const bx = Math.cos(a) * r * 0.65;
          const by = Math.sin(a) * r * 0.65;
          c.fillStyle = '#eef2ef';
          c.beginPath();
          c.arc(bx, by, r * 0.145, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }

        // Inner race ring (transparent bore)
        c.fillStyle = grad;
        c.beginPath();
        c.arc(0, 0, r * 0.5, 0, Math.PI * 2);
        c.moveTo(r * 0.3, 0);
        c.arc(0, 0, r * 0.3, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
      } else if (part.kind === 'hexNut') {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.moveTo(r * 0.4, 0);
        c.arc(0, 0, r * 0.4, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        // Chamfer ring
        c.beginPath();
        c.arc(0, 0, r * 0.78, 0, Math.PI * 2);
        c.stroke();

        // ISO thread dashed arc
        c.save();
        c.strokeStyle = accent;
        c.setLineDash([3, 2.5]);
        c.lineWidth = 1.05;
        c.beginPath();
        c.arc(0, 0, r * 0.52, -0.4, Math.PI * 1.45);
        c.stroke();
        c.restore();
      } else if (part.kind === 'spacer') {
        c.beginPath();
        c.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        c.moveTo(r * 0.44, 0);
        c.arc(0, 0, r * 0.44, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        c.beginPath();
        c.arc(0, 0, r * 0.84, 0, Math.PI * 2);
        c.stroke();
        drawCenterlines(c, r, accent);
      } else if (part.kind === 'plate') {
        const w = r * 1.72;
        const h = r * 1.24;
        const rad = r * 0.24;
        const hx = w * 0.34;
        const hy = h * 0.29;
        c.beginPath();
        c.roundRect(-w / 2, -h / 2, w, h, rad);
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          c.moveTo(sx * hx + r * 0.11, sy * hy);
          c.arc(sx * hx, sy * hy, r * 0.11, 0, Math.PI * 2);
        }
        c.moveTo(r * 0.3, 0);
        c.arc(0, 0, r * 0.3, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
        drawCenterlines(c, r * 0.9, accent);
      } else if (part.kind === 'coupling') {
        c.beginPath();
        c.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
          const bx = Math.cos(a) * r * 0.66;
          const by = Math.sin(a) * r * 0.66;
          c.moveTo(bx + r * 0.13, by);
          c.arc(bx, by, r * 0.13, 0, Math.PI * 2);
        }
        c.moveTo(r * 0.36, 0);
        c.arc(0, 0, r * 0.36, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        // Clamp split slot line
        c.beginPath();
        c.moveTo(0, r * 0.36);
        c.lineTo(0, r * 0.96);
        c.stroke();
        drawCenterlines(c, r, accent);
      } else if (part.kind === 'sprocket') {
        const n = 18;
        c.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const step = (Math.PI * 2) / n;
          c.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
          c.quadraticCurveTo(Math.cos(a + step * 0.5) * r * 1.16, Math.sin(a + step * 0.5) * r * 1.16, Math.cos(a + step) * r * 0.84, Math.sin(a + step) * r * 0.84);
        }
        c.closePath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          const hx = Math.cos(a) * r * 0.52;
          const hy = Math.sin(a) * r * 0.52;
          c.moveTo(hx + r * 0.13, hy);
          c.arc(hx, hy, r * 0.13, 0, Math.PI * 2);
        }
        c.moveTo(r * 0.22, 0);
        c.arc(0, 0, r * 0.22, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
        c.save();
        c.strokeStyle = accent;
        c.setLineDash([3, 2.5]);
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(0, 0, r * 0.94, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      } else if (part.kind === 'impeller') {
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.moveTo(r * 0.24, 0);
        c.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
        c.save();
        c.lineWidth = 1.6;
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI * 2) / 7;
          c.beginPath();
          c.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32);
          c.quadraticCurveTo(Math.cos(a + 0.55) * r * 0.62, Math.sin(a + 0.55) * r * 0.62, Math.cos(a + 1.05) * r * 0.94, Math.sin(a + 1.05) * r * 0.94);
          c.stroke();
        }
        c.restore();
        drawCenterlines(c, r * 0.4, accent);
      } else if (part.kind === 'bracket') {
        const t = r * 0.42;
        const L = r * 1.6;
        c.beginPath();
        c.moveTo(-L / 2, -L / 2);
        c.lineTo(-L / 2 + t, -L / 2);
        c.lineTo(-L / 2 + t, L / 2 - t);
        c.lineTo(L / 2, L / 2 - t);
        c.lineTo(L / 2, L / 2);
        c.lineTo(-L / 2, L / 2);
        c.closePath();
        for (const [hx, hy] of [[-L / 2 + t / 2, -L * 0.18], [L * 0.18, L / 2 - t / 2]]) {
          c.moveTo(hx + r * 0.1, hy);
          c.arc(hx, hy, r * 0.1, 0, Math.PI * 2);
        }
        c.fill('evenodd');
        c.stroke();
        c.save();
        c.strokeStyle = accent;
        c.globalAlpha *= 0.6;
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(-L / 2 + t, L / 2 - t, r * 0.18, Math.PI, Math.PI * 1.5);
        c.stroke();
        c.restore();
      } else if (part.kind === 'knob') {
        const n = 5;
        c.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const b = a + Math.PI / n;
          c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.38, a - Math.PI / 2, a + Math.PI / 2);
          c.lineTo(Math.cos(b) * r * 0.62, Math.sin(b) * r * 0.62);
        }
        c.closePath();
        c.moveTo(r * 0.2, 0);
        c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
        c.beginPath();
        c.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        c.stroke();
      } else if (part.kind === 'cam') {
        c.beginPath();
        c.moveTo(r * 0.62, 0);
        c.arc(0, 0, r * 0.62, 0, Math.PI, false);
        c.quadraticCurveTo(-r * 0.62, -r * 0.9, 0, -r * 1.12);
        c.quadraticCurveTo(r * 0.62, -r * 0.9, r * 0.62, 0);
        c.closePath();
        c.moveTo(r * 0.2, 0);
        c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();
        c.strokeRect(-r * 0.06, -r * 0.3, r * 0.12, r * 0.1);
        drawCenterlines(c, r * 0.7, accent);
      } else {
        // Timing pulley with transparent spoked slots & hub bore
        const n = 16;
        c.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const step = (Math.PI * 2) / n;
          c.lineTo(Math.cos(a) * r * 0.87, Math.sin(a) * r * 0.87);
          c.lineTo(Math.cos(a + step * 0.25) * r * 1.02, Math.sin(a + step * 0.25) * r * 1.02);
          c.lineTo(Math.cos(a + step * 0.65) * r * 1.02, Math.sin(a + step * 0.65) * r * 1.02);
        }
        c.closePath();
        for (let i = 0; i < 3; i++) {
          const a0 = (i * Math.PI * 2) / 3 + 0.18;
          const a1 = a0 + 1.35;
          c.moveTo(Math.cos(a0) * r * 0.64, Math.sin(a0) * r * 0.64);
          c.arc(0, 0, r * 0.64, a0, a1);
          c.arc(0, 0, r * 0.36, a1, a0, true);
          c.closePath();
        }
        c.moveTo(r * 0.2, 0);
        c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        c.fill('evenodd');
        c.stroke();

        c.beginPath();
        c.arc(0, 0, r * 0.76, 0, Math.PI * 2);
        c.stroke();
      }
    }

    function drawInflateHud(c, part) {
      const accent = accentHex();
      const ringR = BASE_RADIUS * part.scale + 11;
      const diamMm = Math.round(part.scale * 40);
      c.save();
      c.translate(part.x, part.y);
      c.strokeStyle = accent;
      c.lineWidth = 1.1;
      c.globalAlpha = 0.72;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.arc(0, 0, ringR, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);

      // 4 drafting reticle ticks
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        c.beginPath();
        c.moveTo(Math.cos(a) * (ringR - 4), Math.sin(a) * (ringR - 4));
        c.lineTo(Math.cos(a) * (ringR + 5), Math.sin(a) * (ringR + 5));
        c.stroke();
      }

      // Live millimeter callout tag
      c.font = '500 11px "Plex Mono", ui-monospace, monospace';
      const label = `Ø ${diamMm} mm`;
      const tw = c.measureText(label).width;
      const lx = ringR * 0.72 + 8;
      const ly = -ringR * 0.72 - 6;
      c.fillStyle = 'rgba(248, 247, 242, 0.92)';
      c.beginPath();
      c.roundRect(lx - 5, ly - 11, tw + 10, 17, 4);
      c.fill();
      c.strokeStyle = accent;
      c.lineWidth = 0.9;
      c.stroke();
      c.fillStyle = accent;
      c.fillText(label, lx, ly + 1.5);
      c.restore();
    }

    function releaseInflatingPart(part, poppedAtMax) {
      document.documentElement.classList.remove('is-holding-part');
      part.state = 'falling';
      // Keep the swing it already has, plus a small toss
      part.vx = (part.vx || 0) * 0.8 + (Math.random() - 0.5) * (poppedAtMax ? 120 : 150);
      part.vy = Math.min(0, (part.vy || 0) * 0.5) + (poppedAtMax ? -(115 + Math.random() * 55) : -(95 + Math.random() * 70));
      part.vr = (Math.random() - 0.5) * (poppedAtMax ? 3.2 : 4.6);
      spawnRing(part.x, part.y, BASE_RADIUS * part.scale * 0.6, BASE_RADIUS * part.scale * 1.2);
    }

    // The grip gave out while the mouse was still held: let it fall with its swing
    function dropHeldPart(part) {
      document.documentElement.classList.remove('is-holding-part');
      part.state = 'falling';
      part.vr = (Math.random() - 0.5) * 4 + part.vx * 0.01;
      spawnRing(part.x, part.y, BASE_RADIUS * part.scale * 0.7, BASE_RADIUS * part.scale * 1.3);
      if (pending && pending.part === part) {
        pending.releasedByMax = true;
        pending.part = null;
      }
    }

    function clearSelection() {
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed) sel.removeAllRanges();
    }

    // Bounce off the left and right edges of the window
    function bounceOffWalls(p) {
      const pr = BASE_RADIUS * p.scale * 0.92;
      if (p.x - pr < 0 && p.vx < 0) {
        p.x = pr;
        p.vx = -p.vx * 0.72;
        p.vr += p.vy * 0.004;
      } else if (p.x + pr > cw && p.vx > 0) {
        p.x = cw - pr;
        p.vx = -p.vx * 0.72;
        p.vr -= p.vy * 0.004;
      }
    }

    function step(ts) {
      raf = 0;
      if (!ctx) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      // Activate balloon inflation if the user held still past HOLD_DELAY_MS
      if (pending && !pending.cancelled && !pending.releasedByMax && !pending.part && ts - pending.startTime >= HOLD_DELAY_MS) {
        if (window.getSelection && window.getSelection().toString().trim().length > 0) {
          pending.cancelled = true;
        } else {
          pending.part = createPart(pending.cx, pending.cy, 'inflating');
          pending.part.vx = 0;
          pending.part.vy = 0;
          pending.part.vr = 0;
          pending.part.strain = 0;
          document.documentElement.classList.add('is-holding-part');
          clearSelection();
          spawnRing(pending.cx, pending.cy, 10, 34);
        }
      }

      // While a part is out, wipe any text selection before the browser paints it
      if (pending && pending.part && !pending.cancelled) clearSelection();

      ctx.clearRect(0, 0, cw, ch);

      // Update & render expanding blueprint rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.r += (ring.endR - ring.r) * Math.min(1, dt * 11);
        ring.alpha -= dt * 2.1;
        if (ring.alpha <= 0.02) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = ring.alpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & render mechanical parts
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.state === 'inflating') {
          p.holdTime += dt;
          const progress = Math.min(1, p.holdTime / HOLD_FULL_SEC);
          const baseScale = 0.62 + (MAX_SCALE - 0.62) * (1 - Math.pow(1 - progress, 1.45));
          const pulse = 1 + Math.sin(p.holdTime * 16) * 0.024 * progress;
          p.scale = baseScale * pulse;
          // Dangle from the cursor on a spring: pulled back toward rope length, swinging under gravity
          const held = pending && pending.part === p;
          const ax = held ? pending.cx : p.x;
          const ay = held ? pending.cy : p.y;
          const dx = p.x - ax;
          const dy = p.y - ay;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const rope = p.rope + BASE_RADIUS * p.scale * 0.55;
          const pull = (dist - rope) * p.spring;
          p.vx += (-(dx / dist) * pull - p.vx * p.damping) * dt;
          p.vy += (-(dy / dist) * pull - p.vy * p.damping + GRAVITY) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.bounceWalls) bounceOffWalls(p);
          p.rot += dt * (0.9 + progress * 1.4) + p.vx * dt * 0.006;

          // Heavier, bigger parts and hard yanks wear the grip; each part has its own grip strength
          const gripLimit = (rope + 90) * p.grip / (0.6 + 0.4 * p.scale);
          const stretch = dist - rope;
          p.strain = Math.max(0, (p.strain || 0) + (stretch > gripLimit * 0.55 ? dt : -dt * 0.5));
          if (held && (p.strain > 0.28 * p.grip || stretch > gripLimit * 1.6)) {
            dropHeldPart(p);
          } else if (progress >= 1) {
            p.scale = MAX_SCALE;
            releaseInflatingPart(p, true);
            if (pending && pending.part === p) {
              pending.releasedByMax = true;
              pending.part = null;
            }
          }
        } else {
          p.vy += GRAVITY * dt;
          p.vx *= Math.pow(0.985, dt * 60);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          if (p.bounceWalls) bounceOffWalls(p);
          const pr = BASE_RADIUS * p.scale;
          if (p.bounceFloor && !p.bounced && p.vy > 0 && p.y + pr * 0.9 > ch) {
            // One bounce off the bottom of the window, then it falls away
            p.bounced = true;
            p.y = ch - pr * 0.9;
            p.vy = -p.vy * rand(0.38, 0.55);
            p.vx *= 0.8;
            p.vr = -p.vr * 0.7 + p.vx * 0.01;
            spawnRing(p.x, ch - 2, pr * 0.4, pr * 1.1);
          }
          if (p.y > ch + pr + 90) {
            parts.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.scale, p.scale);
        ctx.shadowColor = 'rgba(20, 30, 26, 0.16)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        drawPartShape(ctx, p);
        ctx.restore();

        if (p.state === 'inflating') {
          drawInflateHud(ctx, p);
        }
      }

      const keepRunning = parts.length > 0 || rings.length > 0 || (pending && !pending.cancelled && !pending.releasedByMax);
      if (keepRunning) {
        raf = requestAnimationFrame(step);
      } else {
        lastTs = 0;
      }
    }

    function startLoop() {
      ensureCanvas();
      if (!raf) {
        lastTs = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    function cancelPending() {
      if (!pending) return;
      if (pending.part) {
        // A part that is already out falls rather than vanishing
        dropHeldPart(pending.part);
        startLoop();
      }
      pending.cancelled = true;
    }

    document.addEventListener('pointerdown', event => {
      if (!pointerMedia.matches || event.pointerType !== 'mouse' || event.button !== 0) return;
      if (event.detail > 1) return; // Never trigger on double/triple-click text selection
      if (event.target && event.target.closest && event.target.closest(BLOCKED_SELECTOR)) return;
      // Presses on the page scrollbar scroll the page and never make a part
      const root = document.documentElement;
      if (event.clientX >= root.clientWidth || event.clientY >= root.clientHeight) return;
      if (event.target === root) return;

      pending = {
        x: event.clientX,
        y: event.clientY,
        cx: event.clientX,
        cy: event.clientY,
        startTime: performance.now(),
        part: null,
        cancelled: false,
        releasedByMax: false
      };
      startLoop();
    }, { passive: true });

    document.addEventListener('pointermove', event => {
      if (!pending || pending.cancelled || pending.releasedByMax) return;
      pending.cx = event.clientX;
      pending.cy = event.clientY;
      if (pending.part) {
        // Already holding a part: it clings and swings instead of vanishing, so don't select text meanwhile
        clearSelection();
        return;
      }
      if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > DRAG_CANCEL_PX) {
        // User dragged away (e.g., selecting text to copy) — cancel cleanly
        cancelPending();
      }
    }, { passive: true });

    document.addEventListener('pointerup', event => {
      if (!pending) return;
      const state = pending;
      pending = null;
      if (state.cancelled || state.releasedByMax) return;
      if (state.part) {
        // Released during balloon inflation — drop at current size
        releaseInflatingPart(state.part, false);
        startLoop();
        return;
      }
      if (Math.hypot(event.clientX - state.x, event.clientY - state.y) > DRAG_CANCEL_PX) return;
      if (window.getSelection && window.getSelection().toString().trim().length > 0) return;
      // Crisp single click in empty space — spawn standard mechanical part and drop
      ensureCanvas();
      createPart(state.x, state.y, 'falling');
      spawnRing(state.x, state.y, 8, 36);
      startLoop();
    }, { passive: true });

    document.addEventListener('mousedown', event => {
      if (event.detail > 1) cancelPending(); // PointerEvent.detail is 0 in browsers; catch double/triple-click here
    }, { passive: true });

    // While a part is out, the mouse can cross text, links and pictures without
    // selecting, dragging or dropping the part
    const holding = () => pending && pending.part && !pending.cancelled;
    document.addEventListener('selectstart', event => { if (holding()) event.preventDefault(); });
    document.addEventListener('dragstart', event => { if (holding()) event.preventDefault(); });
    document.addEventListener('pointercancel', event => {
      if (holding() && event.pointerType === 'mouse') return; // keep it held until the button comes up
      cancelPending();
    }, { passive: true });
    document.addEventListener('mouseup', () => {
      // Backup release in case pointer events stopped mid-hold
      if (holding()) {
        const state = pending;
        pending = null;
        releaseInflatingPart(state.part, false);
        startLoop();
      }
    }, { passive: true });
    document.addEventListener('mousemove', event => {
      if (holding() && event.buttons & 1) {
        event.preventDefault(); // stops the browser from extending a text selection
        pending.cx = event.clientX;
        pending.cy = event.clientY;
      }
    });
    // Scrolling (wheel, keys, scrollbar or drag-to-scroll) before a part appears means no part
    window.addEventListener('scroll', () => {
      if (pending && !pending.part) pending.cancelled = true;
    }, { passive: true });
    window.addEventListener('blur', cancelPending, { passive: true });
  })();

  // Pricing Founding vs Standard toggle
  for (const pricing of document.querySelectorAll('[data-pricing]')) {
    const buttons = [...pricing.querySelectorAll('[data-stage]')];
    const status = pricing.querySelector('[data-price-status]');
    buttons.forEach(button => button.addEventListener('click', () => {
      const stage = button.dataset.stage;
      buttons.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      for (const price of pricing.querySelectorAll('[data-tier-price]')) {
        price.querySelector('[data-amount]').textContent = price.dataset[stage];
        const sub = price.parentElement.querySelector('[data-tier-sub]');
        if (sub) sub.textContent = sub.dataset[stage + 'Sub'];
      }
      if (status) status.textContent = 'Showing proposed ' + (stage === 'founding' ? 'Founding Partner' : 'Standard Commercial') + ' rates in USD.';
    }));
  }

  // Interactive Engineering Automation ROI Estimator
  for (const calc of document.querySelectorAll('[data-roi-calc]')) {
    const inputs = [...calc.querySelectorAll('[data-roi-in]')];
    const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
    function updateRoi() {
      const v = Object.fromEntries(inputs.map(el => [el.dataset.roiIn, el.valueAsNumber]));
      const savings = v.eng * v.cost * (v.rep / 100) * (v.save / 100);
      const fte = v.eng * (v.rep / 100) * (v.save / 100);
      const netY1 = 37500;
      const payback = savings > 0 ? netY1 / (savings / 12) : 99;
      const roiPct = ((savings - netY1) / netY1) * 100;
      calc.querySelector('[data-roi-out="eng"]').textContent = v.eng + ' engineers';
      calc.querySelector('[data-roi-out="cost"]').textContent = fmt(v.cost) + ' / yr';
      calc.querySelector('[data-roi-out="rep"]').textContent = v.rep + '%';
      calc.querySelector('[data-roi-out="save"]').textContent = v.save + '%';
      calc.querySelector('[data-roi-val="savings"]').textContent = fmt(savings) + ' / yr';
      calc.querySelector('[data-roi-val="fte"]').textContent = fte.toFixed(2) + ' FTE';
      calc.querySelector('[data-roi-val="payback"]').textContent = payback.toFixed(1) + ' months';
      calc.querySelector('[data-roi-val="roi"]').textContent = Math.round(roiPct) + '%';
    }
    inputs.forEach(el => el.addEventListener('input', updateRoi));
    updateRoi();
  }

  // Copy button for C# code blocks
  for (const button of document.querySelectorAll('[data-copy]')) {
    const panel = button.closest('.code-panel');
    const code = panel.querySelector('code');
    const label = button.querySelector('span');
    const status = panel.querySelector('[data-copy-status]');
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent);
        label.textContent = 'Copied';
        status.textContent = 'Code copied to clipboard.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent = 'Code selected';
        status.textContent = 'Code selected. Use your device’s copy command.';
      }
      timer = setTimeout(() => { label.textContent = 'Copy'; status.textContent = ''; }, 2500);
    });
  }

  // Readiness checklist scoring (runs locally; nothing is sent until the visitor submits)
  for (const form of document.querySelectorAll('[data-checklist]')) {
    const boxes = [...form.querySelectorAll('input[type="checkbox"][name="check"]')];
    const count = form.querySelector('[data-checklist-count]');
    const verdict = form.querySelector('[data-checklist-verdict]');
    const next = form.querySelector('[data-checklist-next]');
    const list = form.querySelector('[data-checklist-list]');
    const scoreInput = form.querySelector('[data-checklist-score]');
    const gapsInput = form.querySelector('[data-checklist-gaps]');
    const update = () => {
      const ticked = boxes.filter(b => b.checked).length;
      const open = boxes.filter(b => !b.checked);
      const total = boxes.length;
      if (count) count.textContent = String(ticked);
      let text;
      if (ticked === 0) text = 'Tick the statements that are already true for your team.';
      else if (ticked >= total - 2) text = 'Strong fit. Your product line looks ready to automate, and an audit would mostly confirm scope.';
      else if (ticked >= Math.ceil(total / 2)) text = 'Good fit with some groundwork. Sorting out the items below first makes automation faster and cheaper.';
      else text = 'Start with groundwork. The items below are worth fixing first, and they pay off even before any automation.';
      if (verdict) verdict.textContent = text;
      if (list) {
        list.replaceChildren(...open.slice(0, 4).map(b => {
          const li = document.createElement('li');
          li.textContent = b.dataset.tip || '';
          return li;
        }));
      }
      if (next) next.hidden = ticked === 0 || open.length === 0;
      if (scoreInput) scoreInput.value = `${ticked} of ${total}`;
      if (gapsInput) gapsInput.value = open.map(b => b.dataset.label).join(' | ');
    };
    boxes.forEach(b => b.addEventListener('change', update));
    form.addEventListener('reset', () => setTimeout(update, 0));
    update();
  }

  // Contact & Careers forms (with Resume upload + /api/submit native attachment + Web3Forms fallback)
  const WEB3FORMS_PUBLIC_KEY = 'afbcd96e-3ec4-414e-850e-d43ed5e86509';
  const MAX_RESUME_BYTES = 5 * 1024 * 1024;
  const ALLOWED_RESUME_RE = /\.(pdf|doc|docx|txt)$/i;
  const formatSize = (bytes) => bytes < 1024 ? bytes + ' B'
    : bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB'
    : (bytes / (1024 * 1024)).toFixed(2) + ' MB';

  // Cloudflare Turnstile spam check: only loads when the build set a public site key
  const turnstileKey = document.querySelector('meta[name="turnstile-site-key"]')?.content || '';
  const turnstileSlots = turnstileKey ? [...document.querySelectorAll('form [data-turnstile]')] : [];
  const turnstileIds = new Map();
  function resetTurnstile(form) {
    const slot = form.querySelector('[data-turnstile]');
    if (slot && turnstileIds.has(slot) && window.turnstile) window.turnstile.reset(turnstileIds.get(slot));
  }
  if (turnstileSlots.length) {
    window.onAutogencadTurnstile = () => {
      for (const slot of turnstileSlots) {
        slot.hidden = false;
        turnstileIds.set(slot, window.turnstile.render(slot, { sitekey: turnstileKey, theme: 'light', size: 'flexible' }));
      }
    };
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onAutogencadTurnstile';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  for (const form of document.querySelectorAll('[data-intake-form]')) {
    const startedInput = form.querySelector('input[name="startedAt"]');
    const select = form.querySelector('[data-topic-select]');
    const status = form.querySelector('[data-form-status]');
    const btn = form.querySelector('[data-submit-btn]');
    const uploadZone = form.querySelector('[data-upload-zone]');
    const resumeInput = form.querySelector('[data-resume-input]');
    const uploadPrompt = form.querySelector('[data-upload-prompt]');
    const uploadFileBox = form.querySelector('[data-upload-file]');
    const uploadName = form.querySelector('[data-upload-name]');
    const uploadClear = form.querySelector('[data-upload-clear]');
    let selectedResume = null;

    if (startedInput) startedInput.value = String(Date.now());

    function setResumeFile(file) {
      if (!file) {
        selectedResume = null;
        if (resumeInput) resumeInput.value = '';
        if (uploadPrompt) uploadPrompt.hidden = false;
        if (uploadFileBox) uploadFileBox.hidden = true;
        if (uploadZone) uploadZone.classList.remove('has-file');
        return true;
      }
      if (!ALLOWED_RESUME_RE.test(file.name)) {
        status.hidden = false;
        status.className = 'form-status is-err';
        status.textContent = 'Please upload a PDF, DOC, DOCX, or TXT file.';
        setResumeFile(null);
        return false;
      }
      if (file.size > MAX_RESUME_BYTES) {
        status.hidden = false;
        status.className = 'form-status is-err';
        status.textContent = 'Resume file must be 5 MB or smaller.';
        setResumeFile(null);
        return false;
      }
      selectedResume = file;
      if (status && status.classList.contains('is-err')) status.hidden = true;
      if (uploadName) uploadName.textContent = `${file.name} · ${formatSize(file.size)}`;
      if (uploadPrompt) uploadPrompt.hidden = true;
      if (uploadFileBox) uploadFileBox.hidden = false;
      if (uploadZone) uploadZone.classList.add('has-file');
      return true;
    }

    if (resumeInput && uploadZone) {
      resumeInput.addEventListener('change', () => setResumeFile(resumeInput.files?.[0] || null));
      uploadZone.addEventListener('dragover', event => {
        event.preventDefault();
        uploadZone.classList.add('is-dragover');
      });
      uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('is-dragover'));
      uploadZone.addEventListener('drop', event => {
        event.preventDefault();
        uploadZone.classList.remove('is-dragover');
        const file = event.dataTransfer?.files?.[0];
        if (file) setResumeFile(file);
      });
      if (uploadClear) {
        uploadClear.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          setResumeFile(null);
        });
      }
    }

    function applyHashOption() {
      if (!select || !location.hash) return;
      const hash = location.hash.slice(1);
      const opt = [...select.options].find(o => o.dataset.hash === hash);
      if (opt) select.value = opt.value;
    }
    applyHashOption();
    window.addEventListener('hashchange', applyHashOption);

    for (const trigger of document.querySelectorAll('[data-select-option]')) {
      trigger.addEventListener('click', event => {
        if (!select) return;
        event.preventDefault();
        select.value = trigger.dataset.selectOption;
        form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        const nameField = form.querySelector('input[name="name"]');
        if (nameField) setTimeout(() => nameField.focus({ preventScroll: true }), 260);
      });
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === 'string'));
      const resumeFile = selectedResume || (resumeInput?.files?.[0] || null);

      // Silent honeypot check
      if (String(raw.website || '').trim().length > 0) {
        status.hidden = false;
        status.className = 'form-status is-ok';
        status.textContent = 'Thank you. Your submission has been received.';
        form.reset();
        setResumeFile(null);
        return;
      }

      const started = Number(raw.startedAt || 0);
      if (started > 0 && Date.now() - started < 1200) {
        status.hidden = false;
        status.className = 'form-status is-err';
        status.textContent = 'Please review your message and submit again.';
        return;
      }

      const defaultHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      status.hidden = true;
      status.className = 'form-status';

      const isCareers = raw.formType === 'careers';
      const isEarly = raw.formType === 'early-access';
      const isChecklist = raw.formType === 'checklist';
      const subject = isChecklist
        ? `[AutoGenCAD Checklist] ${raw.score || ''} — ${raw.company || raw.email}`
        : isEarly
        ? `[AutoGenCAD Early Access] ${raw.topic || 'Updates'} — ${raw.company || raw.name || raw.email}`
        : isCareers
        ? `[AutoGenCAD Careers] ${raw.role || 'General Application'} — ${raw.name}`
        : `[AutoGenCAD Inquiry] ${raw.topic || 'General Inquiry'} — ${raw.company || raw.name}`;

      try {
        // 1. Our own backend first: it saves the lead, checks for spam and emails it on.
        //    Only when it isn't set up (or can't be reached) does the browser relay below take over.
        const apiFd = new FormData();
        for (const [k, v] of Object.entries(raw)) apiFd.append(k, v);
        if (isCareers && resumeFile && resumeFile.size > 0) apiFd.append('resume', resumeFile, resumeFile.name);
        let apiRes = null;
        let apiData = {};
        try {
          apiRes = await fetch('/api/submit', { method: 'POST', body: apiFd });
          apiData = await apiRes.json().catch(() => ({}));
        } catch {
          apiRes = null; // offline or local preview without functions
        }
        resetTurnstile(form);
        if (apiRes && apiRes.ok && apiData.ok) {
          status.hidden = false;
          status.classList.add('is-ok');
          status.textContent = apiData.message || 'Received. We will reply by email.';
          form.reset();
          setResumeFile(null);
          if (startedInput) startedInput.value = String(Date.now());
          return;
        }
        if (apiRes && [400, 403, 413, 415, 429].includes(apiRes.status)) {
          // A problem the visitor can fix (missing field, spam check, too many sends): say so, don't relay
          status.hidden = false;
          status.classList.add('is-err');
          status.textContent = apiData.error || 'Please check the form and send again.';
          return;
        }

        // 2. Browser relay fallback. With a resume, try a multipart upload first.
        if (isCareers && resumeFile && resumeFile.size > 0) {
          // Try Web3Forms multipart attachment (succeeds automatically if Web3Forms Pro is active)
          try {
            const w3Fd = new FormData();
            w3Fd.append('access_key', WEB3FORMS_PUBLIC_KEY);
            w3Fd.append('subject', subject);
            w3Fd.append('from_name', 'AutoGenCAD Careers');
            w3Fd.append('replyto', raw.email);
            w3Fd.append('Submission_Type', 'Career Application');
            w3Fd.append('Position', raw.role || 'General Application');
            w3Fd.append('Applicant_Name', raw.name);
            w3Fd.append('Email', raw.email);
            w3Fd.append('Location_TimeZone', raw.location || 'Not provided');
            w3Fd.append('Engagement_Preference', raw.availability || 'Not specified');
            w3Fd.append('Portfolio_URL', raw.portfolio || 'Not provided');
            w3Fd.append('Experience_Summary', raw.message);
            w3Fd.append('attachment', resumeFile, resumeFile.name);

            const w3Res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: w3Fd });
            const w3Data = await w3Res.json().catch(() => ({}));
            if (w3Res.ok && w3Data.success) {
              status.hidden = false;
              status.classList.add('is-ok');
              status.textContent = 'Application and resume received. We will review your background and reply by email.';
              form.reset();
              setResumeFile(null);
              if (startedInput) startedInput.value = String(Date.now());
              return;
            }
          } catch {
            // Fall through to JSON submission below so the application is never lost
          }
        }

        // Standard JSON delivery via Web3Forms (also graceful fallback when Web3Forms Free rejects binary file attachments)
        let resumeNote = 'Not uploaded';
        let resumeText = '';
        if (isCareers && resumeFile && resumeFile.size > 0) {
          resumeNote = `${resumeFile.name} (${formatSize(resumeFile.size)})`;
          if (/\.txt$/i.test(resumeFile.name) && resumeFile.size <= 50000) {
            resumeText = (await resumeFile.text().catch(() => '')).slice(0, 12000);
          } else {
            resumeNote += ' — request PDF/DOCX on reply (or review portfolio link)';
          }
        }

        const payload = isChecklist
          ? {
              access_key: WEB3FORMS_PUBLIC_KEY,
              subject,
              from_name: 'AutoGenCAD Checklist',
              replyto: raw.email,
              Submission_Type: 'Readiness checklist result',
              Score: raw.score || 'Not scored',
              Not_Yet_In_Place: raw.gaps || 'None listed',
              What_They_Build: raw.message || 'Not provided',
              Email: raw.email,
              Company: raw.company || 'Not provided'
            }
          : isEarly
          ? {
              access_key: WEB3FORMS_PUBLIC_KEY,
              subject,
              from_name: 'AutoGenCAD Early Access',
              replyto: raw.email,
              Submission_Type: 'Early-access signup',
              Interested_In: raw.topic || 'CadAI and automation',
              Name: raw.name || 'Not provided',
              Email: raw.email,
              Company: raw.company || 'Not provided'
            }
          : isCareers
          ? {
              access_key: WEB3FORMS_PUBLIC_KEY,
              subject,
              from_name: 'AutoGenCAD Careers',
              replyto: raw.email,
              Submission_Type: 'Career Application',
              Position: raw.role || 'General Application',
              Applicant_Name: raw.name,
              Email: raw.email,
              Location_TimeZone: raw.location || 'Not provided',
              Engagement_Preference: raw.availability || 'Not specified',
              Resume_File: resumeNote,
              ...(resumeText ? { Resume_Text: resumeText } : {}),
              Portfolio_URL: raw.portfolio || 'Not provided',
              Experience_Summary: raw.message
            }
          : {
              access_key: WEB3FORMS_PUBLIC_KEY,
              subject,
              from_name: 'AutoGenCAD Website',
              replyto: raw.email,
              Submission_Type: 'Client / Partner Inquiry',
              Inquiry_Topic: raw.topic || 'General Inquiry',
              Contact_Name: raw.name,
              Email: raw.email,
              Company_Role: raw.company || 'Not provided',
              SOLIDWORKS_Environment: raw.cadEnvironment || 'Not specified',
              Project_Details: raw.message
            };

        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        status.hidden = false;
        if (res.ok && data.success) {
          status.classList.add('is-ok');
          if (isCareers && resumeFile && !resumeText) {
            status.textContent = `Application received! We noted your resume (${resumeFile.name}) and will follow up by email if we need the file directly.`;
          } else {
            status.textContent = isChecklist
              ? "Result sent. We'll reply by email with a suggested first step."
              : isEarly
              ? "You're on the list. We'll email you when there is real progress to show."
              : isCareers
                ? 'Application received. We will review your background and reply by email.'
                : 'Inquiry received. We will review your requirements and reply by email.';
          }
          form.reset();
          setResumeFile(null);
          if (startedInput) startedInput.value = String(Date.now());
        } else {
          status.classList.add('is-err');
          status.textContent = data.message || 'Could not deliver your submission right now. Please try again shortly.';
        }
      } catch {
        status.hidden = false;
        status.classList.add('is-err');
        status.textContent = 'Network error while sending. Please check your connection and try again.';
      } finally {
        btn.disabled = false;
        btn.innerHTML = defaultHtml;
      }
    });
  }
})();
