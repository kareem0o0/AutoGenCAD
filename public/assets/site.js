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

  for (const studio of document.querySelectorAll('[data-studio]')) {
    const choices = [...studio.querySelectorAll('[data-studio-choice]')];
    const models = [...studio.querySelectorAll('[data-model]')];
    const prompt = studio.querySelector('[data-studio-prompt]');
    const file = studio.querySelector('[data-model-file]');
    const result = studio.querySelector('[data-studio-result]');
    const plan = studio.querySelector('[data-studio-plan]');
    const features = studio.querySelector('[data-studio-features]');
    const review = studio.querySelector('[data-studio-review]');
    const status = studio.querySelector('[data-studio-status]');
    const measures = studio.querySelector('[data-measures]');
    let selected = choices[0];

    choices.forEach(button => button.addEventListener('click', () => {
      selected = button;
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
      models.forEach(model => { model.hidden = model.dataset.model !== button.dataset.studioChoice; });
      file.textContent = button.dataset.file;
      prompt.textContent = button.dataset.prompt;
      result.hidden = true;
      status.textContent = button.textContent.trim() + ' selected.';
    }));
    studio.querySelector('[data-studio-run]').addEventListener('click', () => {
      plan.textContent = selected.dataset.plan;
      review.textContent = selected.dataset.review;
      features.replaceChildren(...selected.dataset.features.split('|').map(feature => {
        const item = document.createElement('li');
        item.textContent = feature;
        return item;
      }));
      result.hidden = false;
      status.textContent = selected.dataset.plan + ' ' + selected.dataset.review;
    });
    measures.addEventListener('click', () => {
      const visible = measures.getAttribute('aria-pressed') === 'true';
      measures.setAttribute('aria-pressed', String(!visible));
      studio.classList.toggle('measure-off', visible);
      measures.lastElementChild.textContent = visible ? '○' : '●';
    });
  }

  const stage = document.querySelector('[data-pointer-stage] .studio-canvas');
  if (stage) {
    const pointerEffects = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame;
    function resetStage() {
      cancelAnimationFrame(frame);
      for (const property of ['--mx', '--my', '--dx', '--dy']) stage.style.removeProperty(property);
    }
    stage.addEventListener('pointermove', event => {
      if (!pointerEffects.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        stage.style.setProperty('--mx', 100 * x + '%');
        stage.style.setProperty('--my', 100 * y + '%');
        stage.style.setProperty('--dx', 12 * (x - .5) + 'px');
        stage.style.setProperty('--dy', 12 * (y - .5) + 'px');
      });
    }, { passive: true });
    stage.addEventListener('pointerleave', resetStage);
    pointerEffects.addEventListener('change', resetStage);
  }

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

  for (const calc of document.querySelectorAll('[data-roi-calc]')) {
    const inputs = [...calc.querySelectorAll('[data-roi-in]')];
    const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
    function updateRoi() {
      const v = Object.fromEntries(inputs.map(el => [el.dataset.roiIn, el.valueAsNumber]));
      const savings = v.eng * v.cost * (v.rep / 100) * (v.save / 100);
      const fte = v.eng * (v.rep / 100) * (v.save / 100);
      const netY1 = 37500; // $5,000 Audit (50% credited) + $35,000 Founding Tier-B build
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

  for (const demo of document.querySelectorAll('[data-geometry]')) {
    const inputs = [...demo.querySelectorAll('[data-param]')];
    const code = demo.querySelector('code');
    const profile = demo.querySelector('[data-profile]');
    const left = demo.querySelector('[data-section="left"]');
    const right = demo.querySelector('[data-section="right"]');
    const recipe = code.textContent;
    const set = (element, attributes) => {
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    };
    const circle = (radius) =>
      `M${250 - radius} 128a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;

    function draw() {
      const dimensions = Object.fromEntries(inputs.map(input => [input.dataset.param, input.valueAsNumber]));
      const { outer, bore, thickness } = dimensions;
      const outerRadius = outer * .66;
      const boreRadius = bore * .66;
      set(profile, { d: circle(outerRadius) + circle(boreRadius) });
      const section = { y: 273 - thickness * .6, width: outerRadius - boreRadius, height: thickness * 1.2 };
      set(left, { ...section, x: 250 - outerRadius });
      set(right, { ...section, x: 250 + boreRadius });

      for (const input of inputs) {
        const key = input.dataset.param;
        const millimeters = dimensions[key] + ' mm';
        demo.querySelector(`[data-value="${key}"]`).textContent = millimeters;
        demo.querySelector(`[data-dimension="${key}"]`).textContent =
          key === 'thickness' ? millimeters : 'Ø' + dimensions[key];
        input.setAttribute('aria-valuetext', millimeters);
      }
      const meters = value => (value / 1000).toFixed(3);
      code.textContent = recipe.replace(/(outerDiameter|innerDiameter|thickness): [0-9.]+/g, (_, parameter) => {
        const values = { outerDiameter: outer, innerDiameter: bore, thickness };
        return parameter + ': ' + meters(values[parameter]);
      });
    }

    inputs.forEach(input => input.addEventListener('input', draw));
    draw();
  }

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
      setTimeout(() => { label.textContent = 'Copy'; status.textContent = ''; }, 2500);
    });
  }

  const WEB3FORMS_PUBLIC_KEY = 'afbcd96e-3ec4-414e-850e-d43ed5e86509';

  for (const form of document.querySelectorAll('[data-intake-form]')) {
    const startedInput = form.querySelector('input[name="startedAt"]');
    const select = form.querySelector('[data-topic-select]');
    const status = form.querySelector('[data-form-status]');
    const btn = form.querySelector('[data-submit-btn]');
    if (startedInput) startedInput.value = String(Date.now());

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
      const raw = Object.fromEntries(new FormData(form).entries());

      // Silent honeypot check
      if (String(raw.website || '').trim().length > 0) {
        status.hidden = false;
        status.className = 'form-status is-ok';
        status.textContent = 'Thank you. Your submission has been received.';
        form.reset();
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
      const subject = isCareers
        ? `[AutoGenCAD Careers] ${raw.role || 'General Application'} — ${raw.name}`
        : `[AutoGenCAD Inquiry] ${raw.topic || 'General Inquiry'} — ${raw.company || raw.name}`;

      const payload = isCareers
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

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        status.hidden = false;
        if (res.ok && data.success) {
          status.classList.add('is-ok');
          status.textContent = isCareers
            ? 'Application received. Our engineering team will review your background and follow up by email.'
            : 'Inquiry received. Our engineering team will review your requirements and respond by email.';
          form.reset();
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
