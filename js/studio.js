/**
 * Ajay Mathur — Portfolio Interactions
 */
(() => {
  'use strict';

  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  /* ── 1. OPENING BOOT PRELOADER ──────────────────────────────────────── */
  const preloader = qs('#preloader');
  const preNum = qs('#preloader-num');
  const preBar = qs('#preloader-bar');
  if (preloader) {
    if (reducedMotion) {
      preloader.classList.add('is-done');
    } else {
      const start = performance.now();
      const dur = 820;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 2);
        const val = Math.round(eased * 100);
        if (preNum) preNum.textContent = String(val).padStart(3, '0');
        if (preBar) preBar.style.width = `${val}%`;
        if (p < 1) requestAnimationFrame(tick);
        else setTimeout(() => preloader.classList.add('is-done'), 140);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ── 2. THEME ROCKER (DARK <-> LIGHT) ───────────────────────────────── */
  const schemeMeta = qs('meta[name="color-scheme"]');
  const themeColorMeta = qs('meta[name="theme-color"]');
  const themeBtns = qsa('[data-theme-toggle]');

  const syncTheme = (mode) => {
    const isLight = mode === 'light';
    themeBtns.forEach(btn => {
      const lbl = qs('.theme-rocker__label', btn);
      if (lbl) lbl.textContent = isLight ? 'LIGHT' : 'DARK';
      btn.setAttribute('aria-pressed', String(isLight));
    });
    if (themeColorMeta) themeColorMeta.content = isLight ? '#e8e4e0' : '#1a1818';
  };

  if (schemeMeta) {
    syncTheme(schemeMeta.content === 'dark' ? 'dark' : 'light');
    themeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const next = schemeMeta.content === 'dark' ? 'light' : 'dark';
        schemeMeta.content = next;
        syncTheme(next);
        try { localStorage.setItem('ajay-theme', next); } catch {}
      });
    });
    window.addEventListener('storage', (e) => {
      if (e.key === 'ajay-theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        schemeMeta.content = e.newValue;
        syncTheme(e.newValue);
      }
    });
  }

  /* ── 3. LIVE NEW DELHI CLOCK ────────────────────────────────────────── */
  const clockEl = qs('#local-time');
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true,
    });
    const updateClock = () => { clockEl.textContent = fmt.format(new Date()).toLowerCase(); };
    updateClock();
    setInterval(updateClock, 15000);
  }

  /* ── 4. TOPBAR COLLAPSE, SCROLL PROGRESS & JOURNEY ODOMETER ─────────── */
  const topbar = qs('#topbar');
  const progressBar = qs('#scroll-progress');
  const floatTop = qs('#float-top');
  const journeyTimeline = qs('#journey-timeline');
  const journeyFill = qs('#journey-fill');
  const milestones = qsa('.milestone');
  const odoTens = qs('#odo-tens');
  const odoOnes = qs('#odo-ones');
  const odoBar = qs('#odo-bar');
  const odoStep = qs('#odo-step');
  const odoLabel = qs('#odo-label');
  const odoPeriod = qs('#odo-period');
  const sections = qsa('section[id], footer[id]');
  const topLinks = qsa('.topbar__link');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) progressBar.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, y / maxScroll) : 0})`;
      if (topbar) topbar.classList.toggle('is-scrolled', y > 160);
      if (floatTop) floatTop.classList.toggle('is-visible', y > 520);

      // Journey timeline & rolling year odometer
      if (journeyTimeline && journeyFill) {
        const rect = journeyTimeline.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.78;
        const end = vh * 0.28;
        const total = rect.height + (start - end);
        const passed = start - rect.top;
        const ratio = Math.min(1, Math.max(0, passed / Math.max(1, total)));
        journeyFill.style.transform = `scaleY(${ratio})`;

        let activeIdx = 0;
        milestones.forEach((m, i) => {
          const mr = m.getBoundingClientRect();
          const reached = mr.top < vh * 0.65;
          m.classList.toggle('is-reached', reached);
          if (reached) activeIdx = i;
        });

        if (odoTens) odoTens.style.transform = `translateY(-${activeIdx}em)`;
        if (odoOnes) odoOnes.style.transform = `translateY(-${activeIdx}em)`;
        if (odoBar) odoBar.style.width = `${((activeIdx + 1) / milestones.length) * 100}%`;
        if (odoStep) odoStep.textContent = `0${activeIdx + 1} / 0${milestones.length}`;
        if (milestones[activeIdx]) {
          if (odoLabel) odoLabel.textContent = milestones[activeIdx].dataset.label || '';
          if (odoPeriod) odoPeriod.textContent = milestones[activeIdx].dataset.era || '';
        }
      }

      // Active top nav link
      const scrollMid = y + 180;
      let activeId = 'hero';
      sections.forEach(s => {
        if (scrollMid >= s.offsetTop) activeId = s.id;
      });
      topLinks.forEach(link => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
      });

      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ── 5. 3D KINETIC STACKED ROLE DECK ────────────────────────────────── */
  const deck = qs('#kinetic-deck');
  const deckLabel = qs('#deck-label');
  const deckCount = qs('#deck-count');
  if (deck && deckLabel && deckCount) {
    const roles = [
      'Custom Website Development',
      'WordPress · Elementor Pro',
      'Shopify Storefronts',
      'Core Web Vitals · 100',
      'Technical SEO & Audits',
      'Custom PHP & ACF Pro',
      'AWS, Linux & Docker Ops',
    ];
    let idx = 0;
    const fmt = (n) => String(n).padStart(2, '0');
    const cycleDeck = () => {
      idx = (idx + 1) % roles.length;
      if (!reducedMotion) {
        deck.classList.remove('is-shuffling');
        void deck.offsetWidth;
        deck.classList.add('is-shuffling');
        setTimeout(() => {
          deckLabel.textContent = roles[idx];
          deckCount.textContent = `${fmt(idx + 1)} / ${fmt(roles.length)}`;
        }, 170);
      } else {
        deckLabel.textContent = roles[idx];
        deckCount.textContent = `${fmt(idx + 1)} / ${fmt(roles.length)}`;
      }
    };
    deck.addEventListener('click', cycleDeck);
    if (!reducedMotion) {
      setInterval(() => { if (!document.hidden) cycleDeck(); }, 2500);
    }
  }

  /* ── 6. PORTRAIT 3D TILT PEDESTAL ───────────────────────────────────── */
  const pedestal = qs('#portrait-pedestal');
  const portraitFrame = qs('.portrait-frame', pedestal || document);
  if (pedestal && portraitFrame && finePointer && !reducedMotion) {
    pedestal.addEventListener('mousemove', (e) => {
      const r = portraitFrame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 10;
      const ry = (px - 0.5) * 12;
      portraitFrame.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    pedestal.addEventListener('mouseleave', () => {
      portraitFrame.style.transform = '';
    });
  }

  /* ── 7. HERO TELEMETRY COUNT-UP ─────────────────────────────────────── */
  if (!reducedMotion) {
    qsa('[data-count]').forEach(el => {
      const finalText = el.dataset.final || el.textContent.trim();
      const target = parseFloat(el.dataset.count);
      const pad = parseInt(el.dataset.pad || '0', 10);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const dur = 1100;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const val = Math.round(target * (1 - Math.pow(1 - p, 4)));
        el.textContent = p < 1 ? `${pad ? String(val).padStart(pad, '0') : val}${suffix}` : finalText;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ── 8. SCROLL REVEALS ──────────────────────────────────────────────── */
  const reveals = qsa('.reveal');
  if (reveals.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'));
    } else {
      reveals.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight + 60) el.classList.add('is-visible');
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) { target.classList.add('is-visible'); io.unobserve(target); }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });
      reveals.forEach(el => { if (!el.classList.contains('is-visible')) io.observe(el); });
    }
  }

  /* ── 9. MARQUEE PAUSE TOGGLE ────────────────────────────────────────── */
  const marqueeBand = qs('#marquee-band');
  const marqueeBtn = qs('#marquee-toggle');
  if (marqueeBand && marqueeBtn) {
    marqueeBtn.addEventListener('click', () => {
      const paused = marqueeBand.classList.toggle('is-paused');
      marqueeBtn.textContent = paused ? 'Play' : 'Pause';
      marqueeBtn.setAttribute('aria-label', paused ? 'Resume scrolling capabilities ribbon' : 'Pause scrolling capabilities ribbon');
    });
  }

  /* ── 10. FILTER BAR + MONOLITH JUMP LINKS ───────────────────────────── */
  const filterBar = qs('#filter-bar');
  const filterBg = qs('#filter-pill-bg');
  const filterBtns = qsa('.filter-btn');
  const projectCards = qsa('.project-card');

  const moveFilterBg = (btn) => {
    if (!filterBar || !filterBg || !btn) return;
    const br = filterBar.getBoundingClientRect();
    const ar = btn.getBoundingClientRect();
    filterBg.style.width = `${ar.width}px`;
    filterBg.style.transform = `translateX(${ar.left - br.left - 4.8}px)`;
  };

  const applyFilter = (filter) => {
    const targetBtn = filterBtns.find(b => b.dataset.filter === filter) || filterBtns[0];
    filterBtns.forEach(b => {
      const active = b === targetBtn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    moveFilterBg(targetBtn);

    let idx = 0;
    projectCards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !show);
      card.classList.remove('is-entering', 'project-card--featured');
      if (show) {
        if (idx === 0 && filter === 'all') card.classList.add('project-card--featured');
        card.style.animationDelay = `${Math.min(idx * 45, 240)}ms`;
        void card.offsetWidth;
        card.classList.add('is-entering');
        idx++;
      }
    });
  };

  if (filterBtns.length) {
    requestAnimationFrame(() => moveFilterBg(qs('.filter-btn.is-active')));
    window.addEventListener('resize', () => moveFilterBg(qs('.filter-btn.is-active')), { passive: true });
    if (document.fonts?.ready) document.fonts.ready.then(() => moveFilterBg(qs('.filter-btn.is-active')));
    filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));
  }

  qsa('[data-jump-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.jumpFilter);
      qs('#work')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  });

  /* ── 11. TOP-LAYER DIALOG HELPER (CASE STUDY, STUDIO CARD, NAV DRAWER) ─ */
  let supportsDisplayTransition;
  const canTransitionDisplay = () => {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  };
  const supportsTopLayerExit = () => window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();

  const wireModal = (dlg, closeBtn) => {
    if (!dlg) return () => {};
    const closeDlg = async () => {
      if (!dlg.open) return;
      document.body.classList.remove('dialog-open');
      if (!supportsTopLayerExit()) {
        dlg.setAttribute('data-closing', '');
        const anims = dlg.getAnimations({ subtree: true });
        if (anims.length) await Promise.race([Promise.allSettled(anims.map(a => a.finished)), new Promise(r => setTimeout(r, 450))]);
        if (!dlg.hasAttribute('data-closing')) return;
        dlg.removeAttribute('data-closing');
      }
      dlg.close();
    };
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDlg(); });
    if (closeBtn) closeBtn.addEventListener('click', closeDlg);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let outside = false;
      const checkOut = (e) => { const r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
      dlg.addEventListener('pointerdown', (e) => { outside = checkOut(e); });
      dlg.addEventListener('pointerup', (e) => { if (outside && checkOut(e)) closeDlg(); });
    }
    dlg.addEventListener('close', () => document.body.classList.remove('dialog-open'));
    return closeDlg;
  };

  // Nav Drawer
  const menuPill = qs('#menu-pill');
  const navDrawer = qs('#nav-drawer');
  if (menuPill && navDrawer) {
    const closeDrawer = wireModal(navDrawer, qs('#drawer-close'));
    navDrawer.addEventListener('close', () => menuPill.setAttribute('aria-expanded', 'false'));
    menuPill.addEventListener('click', () => {
      menuPill.setAttribute('aria-expanded', 'true');
      document.body.classList.add('dialog-open');
      navDrawer.showModal();
    });
    qsa('.drawer-link', navDrawer).forEach(a => a.addEventListener('click', () => closeDrawer()));
  }

  // Case Study Quick View Dialog
  const caseDialog = qs('#case-dialog');
  if (caseDialog) {
    wireModal(caseDialog, qs('#dlg-close'));
    const dlgUrl = qs('#dlg-url');
    const dlgImg = qs('#dlg-img');
    const dlgMedia = qs('#dlg-media');
    const dlgCat = qs('#dlg-cat');
    const dlgTitle = qs('#dlg-title');
    const dlgDesc = qs('#dlg-desc');
    const dlgStack = qs('#dlg-stack');
    const dlgLive = qs('#dlg-live');
    const viewDesktop = qs('#dlg-view-desktop');
    const viewMobile = qs('#dlg-view-mobile');

    const setViewport = (isMob) => {
      dlgMedia?.classList.toggle('is-mobile', isMob);
      viewDesktop?.classList.toggle('is-active', !isMob);
      viewMobile?.classList.toggle('is-active', isMob);
      viewDesktop?.setAttribute('aria-pressed', String(!isMob));
      viewMobile?.setAttribute('aria-pressed', String(isMob));
    };
    viewDesktop?.addEventListener('click', () => setViewport(false));
    viewMobile?.addEventListener('click', () => setViewport(true));

    qsa('[data-preview]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.project-card');
        if (!card) return;
        setViewport(false);
        dlgUrl.textContent = card.dataset.url.replace(/^https?:\/\//, '');
        dlgImg.src = card.dataset.img;
        dlgImg.alt = `${card.dataset.title} preview`;
        dlgCat.textContent = card.dataset.badge;
        dlgTitle.textContent = card.dataset.title;
        dlgDesc.textContent = card.dataset.desc;
        dlgStack.textContent = card.dataset.stack;
        dlgLive.href = card.dataset.url;
        document.body.classList.add('dialog-open');
        caseDialog.showModal();
      });
    });
  }

  // Holographic 3D Studio Card Modal
  const passDialog = qs('#pass-dialog');
  const studioPass = qs('#studio-pass');
  if (passDialog && studioPass) {
    wireModal(passDialog, qs('#pass-close'));
    const openPass = () => {
      studioPass.classList.remove('is-flipped', 'is-tilting');
      studioPass.style.transform = '';
      document.body.classList.add('dialog-open');
      passDialog.showModal();
    };
    qs('#pass-trigger')?.addEventListener('click', openPass);
    qs('#footer-pass-btn')?.addEventListener('click', openPass);
    qsa('[data-open-pass]').forEach(el => el.addEventListener('click', openPass));

    const toggleFlip = () => {
      studioPass.classList.remove('is-tilting');
      studioPass.style.transform = '';
      studioPass.classList.toggle('is-flipped');
    };
    qs('#pass-flip-btn')?.addEventListener('click', toggleFlip);
    studioPass.addEventListener('click', (e) => { if (!e.target.closest('a, button')) toggleFlip(); });
    studioPass.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); } });

    if (finePointer && !reducedMotion) {
      studioPass.addEventListener('mousemove', (e) => {
        const r = studioPass.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const baseY = studioPass.classList.contains('is-flipped') ? 180 : 0;
        studioPass.classList.add('is-tilting');
        studioPass.style.transform = `rotateX(${(0.5 - py) * 18}deg) rotateY(${baseY + (px - 0.5) * 20}deg)`;
        studioPass.style.setProperty('--hx', `${px * 100}%`);
        studioPass.style.setProperty('--hy', `${py * 100}%`);
      });
      studioPass.addEventListener('mouseleave', () => {
        studioPass.classList.remove('is-tilting');
        studioPass.style.transform = '';
      });
    }
  }

  /* ── 12. CURSOR, MAGNETIC BUTTONS & CARD SPOTLIGHT ──────────────────── */
  if (finePointer) {
    const dot = qs('#cursor-dot');
    const badge = qs('#cursor-badge');
    const labelEl = qs('#cursor-label');
    if (dot && badge && labelEl) {
      document.body.classList.add('has-cursor');
      let mx = -100, my = -100, bx = -100, by = -100;
      const lerp = (a, b, t) => a + (b - a) * t;
      document.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0)`;
        document.body.classList.add('cursor-active');
      }, { passive: true });
      document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
      const loop = () => {
        bx = lerp(bx, mx, 0.14); by = lerp(by, my, 0.14);
        const half = badge.offsetWidth / 2;
        badge.style.transform = `translate3d(${bx - half}px, ${by - half}px, 0)`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);

      document.addEventListener('mouseover', (e) => {
        const labeled = e.target.closest('[data-cursor]');
        const interactive = e.target.closest('a, button');
        if (labeled) {
          labelEl.textContent = labeled.dataset.cursor;
          document.body.classList.add('cursor-labeled');
          document.body.classList.remove('cursor-link');
        } else if (interactive) {
          document.body.classList.add('cursor-link');
          document.body.classList.remove('cursor-labeled');
        } else {
          document.body.classList.remove('cursor-link', 'cursor-labeled');
        }
      }, { passive: true });
    }

    qsa('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate3d(${(e.clientX - (r.left + r.width / 2)) * 0.2}px, ${(e.clientY - (r.top + r.height / 2)) * 0.2}px, 0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });

    if (!reducedMotion) {
      projectCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--mx', `${px * 100}%`);
          card.style.setProperty('--my', `${py * 100}%`);
          card.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * 3.5}deg) rotateY(${(px - 0.5) * 3.5}deg) translateY(-6px) scale(1.012)`;
          card.style.transition = 'border-color 0.3s ease, box-shadow 0.35s ease, transform 0.16s ease-out';
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; card.style.transition = ''; });
      });
    }
  }

  /* ── 13. COPY EMAIL, FOOTER CONSOLE PING & TOAST ────────────────────── */
  const toast = qs('#toast');
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2400);
  };

  qsa('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try { await navigator.clipboard.writeText(value); }
      catch {
        const ta = document.createElement('textarea');
        ta.value = value; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied ✓';
      btn.classList.add('is-copied');
      showToast('Email copied to clipboard');
      setTimeout(() => { btn.textContent = prev; btn.classList.remove('is-copied'); }, 2200);
    });
  });

  const studioConsole = qs('#studio-console');
  const consoleText = qs('#console-text');
  if (studioConsole) {
    studioConsole.addEventListener('click', () => {
      studioConsole.classList.remove('is-pinging');
      void studioConsole.offsetWidth;
      studioConsole.classList.add('is-pinging');
      if (consoleText) consoleText.textContent = 'PING SENT · OPENING WHATSAPP';
      showToast('Opening WhatsApp chat...');
      setTimeout(() => {
        if (consoleText) consoleText.textContent = 'AJAY MATHUR · AVAILABLE';
        window.open('https://wa.me/919310282075', '_blank', 'noopener,noreferrer');
      }, 450);
    });
  }

  /* ── 14. ANIMATED COBALT CONSTELLATION CANVAS ───────────────────────── */
  const bgCanvas = qs('#bg-canvas');
  if (bgCanvas && !reducedMotion) {
    const ctx = bgCanvas.getContext('2d');
    if (ctx) {
      let w = 0, h = 0, dpr = 1, rafId = 0;
      const pointer = { x: -9999, y: -9999 };
      const pts = [];
      const init = () => {
        pts.length = 0;
        const count = w < 768 ? 24 : 46;
        for (let i = 0; i < count; i++) {
          pts.push({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.42, vy: (Math.random() - 0.5) * 0.42,
            r: Math.random() * 1.6 + 0.8, alpha: Math.random() * 0.45 + 0.2,
          });
        }
      };
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth; h = window.innerHeight;
        bgCanvas.width = Math.floor(w * dpr); bgCanvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!pts.length) init();
      };
      resize();
      window.addEventListener('resize', () => { resize(); init(); }, { passive: true });
      if (finePointer) {
        document.addEventListener('mousemove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
        document.addEventListener('mouseleave', () => { pointer.x = -9999; pointer.y = -9999; });
      }
      const draw = () => {
        if (document.hidden) return;
        ctx.clearRect(0, 0, w, h);
        const linkDist = w < 768 ? 110 : 145;
        const isLight = schemeMeta?.content !== 'dark';
        const dotRgb = isLight ? '107, 92, 92' : '214, 178, 110';
        const lineRgb = isLight ? '140, 90, 24' : '214, 178, 110';
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
          const dxm = p.x - pointer.x, dym = p.y - pointer.y;
          const dm = Math.hypot(dxm, dym);
          if (dm < 130 && dm > 0) { p.x += (dxm / dm) * 0.45; p.y += (dym / dm) * 0.45; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${dotRgb}, ${p.alpha})`; ctx.fill();
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < linkDist) {
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / linkDist) * 0.16})`;
              ctx.lineWidth = 0.8; ctx.stroke();
            }
          }
        }
        rafId = requestAnimationFrame(draw);
      };
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAnimationFrame(rafId); else rafId = requestAnimationFrame(draw);
      });
      rafId = requestAnimationFrame(draw);
    }
  }
})();
