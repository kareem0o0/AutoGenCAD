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

  // 1. Blueprint Drafting Fields (illuminated drafting grid tracking mouse across hero & page intros)
  for (const field of document.querySelectorAll('[data-cad-field]')) {
    let raf = 0;
    let lx = 0;
    let ly = 0;
    const commit = () => {
      raf = 0;
      field.style.setProperty('--gx', lx + 'px');
      field.style.setProperty('--gy', ly + 'px');
    };
    field.addEventListener('pointerenter', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      field.classList.add('is-tracking');
    }, { passive: true });
    field.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || event.pointerType === 'touch') return;
      const rect = field.getBoundingClientRect();
      lx = event.clientX - rect.left;
      ly = event.clientY - rect.top;
      if (!field.classList.contains('is-tracking')) field.classList.add('is-tracking');
      if (!raf) raf = requestAnimationFrame(commit);
    }, { passive: true });
    field.addEventListener('pointerleave', () => {
      field.classList.remove('is-tracking');
    }, { passive: true });
  }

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

  // Contact & Careers forms (with Resume upload + /api/submit native attachment + Web3Forms fallback)
  const WEB3FORMS_PUBLIC_KEY = 'afbcd96e-3ec4-414e-850e-d43ed5e86509';
  const MAX_RESUME_BYTES = 5 * 1024 * 1024;
  const ALLOWED_RESUME_RE = /\.(pdf|doc|docx|txt)$/i;
  const formatSize = (bytes) => bytes < 1024 ? bytes + ' B'
    : bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB'
    : (bytes / (1024 * 1024)).toFixed(2) + ' MB';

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
      const subject = isCareers
        ? `[AutoGenCAD Careers] ${raw.role || 'General Application'} — ${raw.name}`
        : `[AutoGenCAD Inquiry] ${raw.topic || 'General Inquiry'} — ${raw.company || raw.name}`;

      try {
        // When a resume file is attached, try /api/submit first (supports native PDF/DOCX attachments via Resend free tier)
        if (isCareers && resumeFile && resumeFile.size > 0) {
          const uploadFd = new FormData();
          for (const [k, v] of Object.entries(raw)) uploadFd.append(k, v);
          uploadFd.append('resume', resumeFile, resumeFile.name);

          try {
            const apiRes = await fetch('/api/submit', { method: 'POST', body: uploadFd });
            const apiData = await apiRes.json().catch(() => ({}));
            if (apiRes.ok && apiData.ok) {
              status.hidden = false;
              status.classList.add('is-ok');
              status.textContent = apiData.message || 'Application and resume received. Our engineering team will review your background and reply by email.';
              form.reset();
              setResumeFile(null);
              if (startedInput) startedInput.value = String(Date.now());
              return;
            }
          } catch {
            // Local dev or /api/submit not configured yet — fall through to Web3Forms
          }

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
              status.textContent = 'Application and resume received. Our engineering team will review your background and reply by email.';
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
            status.textContent = isCareers
              ? 'Application received. Our engineering team will review your background and reply by email.'
              : 'Inquiry received. Our engineering team will review your requirements and respond by email.';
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
