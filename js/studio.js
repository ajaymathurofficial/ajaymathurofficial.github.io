/**
 * Ajay Mathur — Studio Interactions
 * Scroll progress · Editorial cursor · Scrollspy · Rotating focus · Counters
 * Interactive Capabilities Ledger · Sliding Filter Bar · Case-Study Dialog
 * Copy Email Toast · Scroll-drawn Timeline · Marquee Pause Toggle
 */
(() => {
  'use strict';

  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  /* ── 1. LIVE NEW DELHI CLOCK ─────────────────────────────────────────── */
  const clockEl = qs('#local-time');
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const updateClock = () => {
      clockEl.textContent = `${fmt.format(new Date())} IST`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ── 2. SCROLL PROGRESS + PROCESS TIMELINE LINE ─────────────────────── */
  const progressBar = qs('#scroll-progress');
  const timeline = qs('#process-timeline');
  const timelineProgress = qs('#timeline-progress');
  const processSteps = qsa('.step');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) {
        progressBar.style.transform = `scaleX(${docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0})`;
      }

      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.78;
        const end = vh * 0.25;
        const total = rect.height + (start - end);
        const passed = start - rect.top;
        const ratio = Math.min(1, Math.max(0, passed / Math.max(1, total)));
        timelineProgress.style.transform = `scaleY(${ratio})`;

        processSteps.forEach(step => {
          const sr = step.getBoundingClientRect();
          step.classList.toggle('is-reached', sr.top < vh * 0.72);
        });
      }

      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ── 3. SCROLLSPY FOR LEFT STICKY RAIL ──────────────────────────────── */
  const sections = qsa('section[id]');
  const railLinks = qsa('.rail__link');
  if (sections.length && railLinks.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      railLinks.forEach(link => {
        const match = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', match);
        if (match) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const spy = new IntersectionObserver((entries) => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-28% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] });

    sections.forEach(sec => spy.observe(sec));
  }

  /* ── 4. BELOW-THE-FOLD REVEALS ──────────────────────────────────────── */
  const revealEls = qsa('.reveal');
  if (revealEls.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
      revealEls.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight + 60) {
          el.classList.add('is-visible');
        }
      });

      const io = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add('is-visible');
            io.unobserve(target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });

      revealEls.forEach(el => {
        if (!el.classList.contains('is-visible')) io.observe(el);
      });
    }
  }

  /* ── 5. SLOT-MACHINE ROTATING ROLE ──────────────────────────────────── */
  const rotatorTrack = qs('#rotator-track');
  if (rotatorTrack && !reducedMotion) {
    const items = qsa('.rotator__item', rotatorTrack);
    if (items.length > 1) {
      let idx = 0;
      setInterval(() => {
        idx = (idx + 1) % items.length;
        rotatorTrack.style.transform = `translateY(-${idx * 1.35}em)`;
      }, 2800);
    }
  }

  /* ── 6. ANIMATED METRIC COUNT-UP ────────────────────────────────────── */
  if (!reducedMotion) {
    qsa('[data-count]').forEach(el => {
      const finalText = el.dataset.final || el.textContent.trim();
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const pad = parseInt(el.dataset.pad || '0', 10);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        const val = target * eased;
        let numStr = decimals ? val.toFixed(decimals) : String(Math.round(val));
        if (pad && !decimals) numStr = numStr.padStart(pad, '0');
        el.textContent = p < 1 ? `${prefix}${numStr}${suffix}` : finalText;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ── 7. MARQUEE PAUSE / PLAY TOGGLE ─────────────────────────────────── */
  const marqueeBand = qs('#marquee-band');
  const marqueeBtn = qs('#marquee-toggle');
  if (marqueeBand && marqueeBtn) {
    marqueeBtn.addEventListener('click', () => {
      const paused = marqueeBand.classList.toggle('is-paused');
      marqueeBtn.textContent = paused ? 'Play' : 'Pause';
      marqueeBtn.setAttribute('aria-label', paused ? 'Resume scrolling skills ribbon' : 'Pause scrolling skills ribbon');
    });
  }

  /* ── 8. INTERACTIVE CAPABILITIES ACCORDION ──────────────────────────── */
  const capItems = qsa('.cap-item');
  capItems.forEach(item => {
    const trigger = qs('.cap-trigger', item);
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      capItems.forEach(other => {
        other.classList.remove('is-open');
        const btn = qs('.cap-trigger', other);
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ── 9. SLIDING FILTER PILL + REAL PROJECT REFLOW ───────────────────── */
  const filterBar = qs('#filter-bar');
  const filterBg = qs('#filter-pill-bg');
  const filterBtns = qsa('.filter-btn');
  const projectCards = qsa('.project-card');

  const moveFilterBg = (activeBtn) => {
    if (!filterBar || !filterBg || !activeBtn) return;
    const barRect = filterBar.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    filterBg.style.width = `${btnRect.width}px`;
    filterBg.style.transform = `translateX(${btnRect.left - barRect.left - 4.8}px)`;
  };

  if (filterBtns.length && projectCards.length) {
    const initialActive = qs('.filter-btn.is-active') || filterBtns[0];
    requestAnimationFrame(() => moveFilterBg(initialActive));
    window.addEventListener('resize', () => {
      moveFilterBg(qs('.filter-btn.is-active'));
    }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => moveFilterBg(qs('.filter-btn.is-active')));
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach(b => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        moveFilterBg(btn);

        let visibleIdx = 0;
        projectCards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !show);
          card.classList.remove('is-entering', 'project-card--featured');
          if (show) {
            if (visibleIdx === 0 && filter === 'all') {
              card.classList.add('project-card--featured');
            }
            card.style.animationDelay = `${Math.min(visibleIdx * 55, 280)}ms`;
            void card.offsetWidth;
            card.classList.add('is-entering');
            visibleIdx++;
          }
        });
      });
    });
  }

  /* ── 10. EDITORIAL CURSOR, MAGNETIC BUTTONS & SPOTLIGHT TILT ────────── */
  if (finePointer) {
    const dot = qs('#cursor-dot');
    const badge = qs('#cursor-badge');
    const labelEl = qs('#cursor-label');

    if (dot && badge && labelEl) {
      document.body.classList.add('has-cursor');
      let mx = -100, my = -100, bx = -100, by = -100;
      const lerp = (a, b, t) => a + (b - a) * t;

      document.addEventListener('mousemove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0)`;
        document.body.classList.add('cursor-active');
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-active');
      });

      const loop = () => {
        bx = lerp(bx, mx, 0.14);
        by = lerp(by, my, 0.14);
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

    // Magnetic buttons
    qsa('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });

    // Card spotlight & subtle 3D tilt (zero grid jumping)
    if (!reducedMotion) {
      projectCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--mx', `${px * 100}%`);
          card.style.setProperty('--my', `${py * 100}%`);
          const rx = (0.5 - py) * 3.5;
          const ry = (px - 0.5) * 3.5;
          card.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.015)`;
          card.style.transition = 'border-color 0.3s ease, box-shadow 0.35s ease, transform 0.16s ease-out';
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          card.style.transition = '';
        });
      });
    }
  }

  /* ── 11. NATIVE <dialog> CASE-STUDY LIGHTBOX (with exit fallback) ───── */
  const dialog = qs('#case-dialog');
  if (dialog) {
    const dlgUrl = qs('#dlg-url');
    const dlgImg = qs('#dlg-img');
    const dlgCat = qs('#dlg-cat');
    const dlgTitle = qs('#dlg-title');
    const dlgDesc = qs('#dlg-desc');
    const dlgStack = qs('#dlg-stack');
    const dlgLive = qs('#dlg-live');
    const dlgClose = qs('#dlg-close');

    let supportsDisplayTransition;
    const canTransitionDisplay = () => {
      if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
      if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
        return false;
      }
      const probe = document.createElement('div');
      probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
      document.body.appendChild(probe);
      getComputedStyle(probe).display;
      probe.style.display = 'none';
      supportsDisplayTransition = getComputedStyle(probe).display === 'block';
      probe.remove();
      return supportsDisplayTransition;
    };

    const supportsTopLayerExit = () =>
      window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();

    const closeDialog = async () => {
      if (!dialog.open) return;
      document.body.classList.remove('dialog-open');
      if (!supportsTopLayerExit()) {
        dialog.setAttribute('data-closing', '');
        const anims = dialog.getAnimations({ subtree: true });
        if (anims.length) {
          await Promise.race([
            Promise.allSettled(anims.map(a => a.finished)),
            new Promise(r => setTimeout(r, 500)),
          ]);
        }
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
      }
      dialog.close();
    };

    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog();
    });

    if (dlgClose) dlgClose.addEventListener('click', closeDialog);

    // Light-dismiss fallback when closedby is unsupported (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && isOutside(e)) closeDialog(); });
    }

    dialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
    });

    qsa('[data-preview]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.project-card');
        if (!card) return;
        dlgUrl.textContent = card.dataset.url.replace(/^https?:\/\//, '');
        dlgImg.src = card.dataset.img;
        dlgImg.alt = `${card.dataset.title} preview`;
        dlgCat.textContent = card.dataset.badge;
        dlgTitle.textContent = card.dataset.title;
        dlgDesc.textContent = card.dataset.desc;
        dlgStack.textContent = card.dataset.stack;
        dlgLive.href = card.dataset.url;
        document.body.classList.add('dialog-open');
        dialog.showModal();
      });
    });
  }

  /* ── 12. COPY EMAIL + TOAST ─────────────────────────────────────────── */
  const copyBtn = qs('#copy-email-btn');
  const toast = qs('#toast');
  let toastTimer;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2400);
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.copy;
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('is-copied');
      showToast('Email copied to clipboard');
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('is-copied');
      }, 2200);
    });
  }
  /* ── 13. ANIMATED COBALT CONSTELLATION BACKGROUND ─────────────────────── */
  const bgCanvas = qs('#bg-canvas');
  if (bgCanvas && !reducedMotion) {
    const ctx = bgCanvas.getContext('2d');
    if (ctx) {
      let w = 0, h = 0, dpr = 1, rafId = 0;
      const pointer = { x: -9999, y: -9999 };
      const particles = [];

      const initParticles = () => {
        particles.length = 0;
        const count = w < 768 ? 24 : 48;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: Math.random() * 1.6 + 0.8,
            alpha: Math.random() * 0.45 + 0.2,
          });
        }
      };

      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        bgCanvas.width = Math.floor(w * dpr);
        bgCanvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!particles.length) initParticles();
      };

      resize();
      window.addEventListener('resize', () => {
        resize();
        initParticles();
      }, { passive: true });

      if (finePointer) {
        document.addEventListener('mousemove', (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        }, { passive: true });
        document.addEventListener('mouseleave', () => {
          pointer.x = -9999;
          pointer.y = -9999;
        });
      }

      const draw = () => {
        if (document.hidden) return;
        ctx.clearRect(0, 0, w, h);
        const linkDist = w < 768 ? 110 : 145;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = w + 10;
          else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          else if (p.y > h + 10) p.y = -10;

          // Subtle pointer repulsion/glow
          const dxm = p.x - pointer.x;
          const dym = p.y - pointer.y;
          const distM = Math.hypot(dxm, dym);
          if (distM < 130 && distM > 0) {
            p.x += (dxm / distM) * 0.45;
            p.y += (dym / distM) * 0.45;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(96, 165, 250, ${p.alpha})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < linkDist) {
              const lineAlpha = (1 - dist / linkDist) * 0.16;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(59, 130, 246, ${lineAlpha})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
        rafId = requestAnimationFrame(draw);
      };

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAnimationFrame(rafId);
        else rafId = requestAnimationFrame(draw);
      });

      rafId = requestAnimationFrame(draw);
    }
  }
})();
