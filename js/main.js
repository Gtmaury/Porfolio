// ════════════════════════════════════════════════════════════════
// MAURICIO GONZÁLEZ — ULTRA PORTFOLIO INTERACTIVE ENGINE
// Verlet Rope Lanyard · Filters · Index Preview · Drawer · ⌘K
// ════════════════════════════════════════════════════════════════

let lang = 'en';

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem('portfolio-lang', lang);
  const langBtn = document.getElementById('lang-btn');
  if (langBtn) langBtn.textContent = lang === 'es' ? 'EN' : 'ES';
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-es]').forEach((el) => {
    const target = el.getAttribute('data-' + lang);
    if (target) el.textContent = target;
  });

  const cmdInput = document.getElementById('cmd-input');
  if (cmdInput) {
    cmdInput.placeholder = lang === 'es'
      ? 'Buscar secciones, proyectos o acciones...'
      : 'Search sections, projects, or actions...';
  }
}

function toggleLang() {
  setLang(lang === 'es' ? 'en' : 'es');
  showToast(lang === 'es' ? 'Idioma: Español' : 'Language: English');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2100);
}

// ── THEME TOGGLE WITH CIRCULAR RIPPLE TRANSITION ──
function applyTheme(nextTheme) {
  if (nextTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  localStorage.setItem('portfolio-theme', nextTheme);
}

function toggleTheme(event) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const btn = document.getElementById('theme-toggle');
  const rect = btn ? btn.getBoundingClientRect() : null;
  const x = event && typeof event.clientX === 'number' && event.clientX > 0
    ? event.clientX
    : (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
  const y = event && typeof event.clientY === 'number' && event.clientY > 0
    ? event.clientY
    : (rect ? rect.top + rect.height / 2 : 0);

  if (!document.startViewTransition || prefersReduced) {
    document.documentElement.classList.add('theme-animating');
    applyTheme(nextTheme);
    setTimeout(() => document.documentElement.classList.remove('theme-animating'), 500);
  } else {
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = document.startViewTransition(() => {
      applyTheme(nextTheme);
    });
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 620,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  }

  showToast(
    nextTheme === 'dark'
      ? (lang === 'es' ? 'Modo oscuro activado' : 'Dark mode enabled')
      : (lang === 'es' ? 'Modo claro activado' : 'Light mode enabled')
  );
}

(function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.addEventListener('click', toggleTheme);
})();

// ── LIVE ACCENT PERSONALITY SWITCHER ──
(function initAccentSwitcher() {
  const swatches = document.querySelectorAll('.accent-swatch[data-accent]');
  if (!swatches.length) return;

  function applyAccent(name, announce = false) {
    const cleanName = name || 'cobalt';
    if (cleanName === 'cobalt') {
      document.documentElement.removeAttribute('data-accent');
      localStorage.setItem('portfolio-accent', 'cobalt');
    } else {
      document.documentElement.setAttribute('data-accent', cleanName);
      localStorage.setItem('portfolio-accent', cleanName);
    }
    swatches.forEach((s) => s.classList.toggle('is-active', s.dataset.accent === cleanName));
    const label = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    const activeNameEl = document.getElementById('accent-active-name');
    if (activeNameEl) activeNameEl.textContent = label;
    if (announce) {
      showToast(lang === 'es' ? `Acento: ${label}` : `Accent: ${label}`);
    }
  }

  const saved = localStorage.getItem('portfolio-accent') || 'cobalt';
  applyAccent(saved, false);

  swatches.forEach((s) => {
    s.addEventListener('click', () => applyAccent(s.dataset.accent, true));
  });
})();

// ── HERO WORDMARK PER-LETTER WAVE ENTRANCE ──
(function initWordmarkChars() {
  const wordmark = document.getElementById('hero-wordmark');
  if (!wordmark || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const text = wordmark.textContent || '';
  let ci = 0;
  wordmark.innerHTML = Array.from(text).map((ch) => {
    if (ch === ' ') return '<span class="w-space">&nbsp;</span>';
    const span = `<span class="w-char" style="--ci:${ci}">${ch}</span>`;
    ci++;
    return span;
  }).join('');
})();

// ── ID CARD "CURRENTLY BUILDING" ROTATING TICKER ──
(function initBuildingTicker() {
  const ticker = document.getElementById('id-building-ticker');
  if (!ticker) return;
  const items = ['Vesper', 'Vitrina', 'Focus Lofi Room', 'NextGame'];
  let i = 0;
  setInterval(() => {
    ticker.style.opacity = '0';
    setTimeout(() => {
      i = (i + 1) % items.length;
      ticker.textContent = items[i];
      ticker.style.opacity = '1';
    }, 280);
  }, 2800);
})();

// ── MAGNETIC PULL ON PRIMARY CTA BUTTONS ──
(function initMagneticButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.pill-cta, .github-card-btn, .drawer-cta').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

// ── HERO AMBIENT & CARD SPOTLIGHT + MICRO-TILT ──
(function initSpotlights() {
  const hero = document.getElementById('top');
  if (hero) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mouse-x', `${x.toFixed(1)}%`);
      hero.style.setProperty('--mouse-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      card.style.setProperty('--card-x', `${lx.toFixed(0)}px`);
      card.style.setProperty('--card-y', `${ly.toFixed(0)}px`);

      if (!reduceMotion && !document.getElementById('projects-grid')?.classList.contains('is-list')) {
        const rx = ((ly / rect.height) - 0.5) * -3.5;
        const ry = ((lx / rect.width) - 0.5) * 3.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// Maker Dock quick-open Vesper in drawer
document.querySelectorAll('[data-open-vesper="true"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const idx = Array.from(document.querySelectorAll('#projects-grid .project-card')).findIndex((c) => c.dataset.title === 'Vesper');
    if (idx >= 0) openDrawer(idx);
  });
});

// ── INITIALIZE LANGUAGE ──
(function initLang() {
  const savedLang = localStorage.getItem('portfolio-lang');
  setLang(savedLang === 'es' || savedLang === 'en' ? savedLang : 'en');
})();

// ── MOBILE NAV ──
(function initMobileNav() {
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if (!nav || !toggle || !links) return;

  const closeNav = () => {
    nav.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('modal-open');
  };

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('modal-open', open);
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });
})();

// ── SCROLL PROGRESS & STICKY NAV ──
(function initScrollChrome() {
  const nav = document.getElementById('site-nav');
  const scrollBar = document.getElementById('scroll-bar');

  const update = () => {
    const y = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('scrolled', y > 60);
    if (scrollBar && docHeight > 0) {
      scrollBar.style.width = Math.min(100, Math.max(0, (y / docHeight) * 100)) + '%';
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// ── SCROLL REVEALS ──
(function initReveals() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), (idx % 3) * 65);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  elements.forEach((el) => observer.observe(el));
})();

// ── LIVE LOCAL CLOCK ──
(function initClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  const tick = () => {
    const now = new Date();
    const formatted = now.toLocaleTimeString(lang === 'es' ? 'es-ES' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    el.textContent = formatted;
  };
  tick();
  setInterval(tick, 1000);
})();

// ── COPY EMAIL ──
async function copyEmail() {
  try {
    await navigator.clipboard.writeText('gtmauan@gmail.com');
  } catch (_) {
    const tmp = document.createElement('textarea');
    tmp.value = 'gtmauan@gmail.com';
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
  }
  const btn = document.getElementById('copy-email-btn');
  if (btn) {
    btn.textContent = lang === 'es' ? 'Copiado' : 'Copied';
    setTimeout(() => {
      btn.textContent = lang === 'es' ? 'Copiar' : 'Copy';
    }, 1800);
  }
  showToast(lang === 'es' ? 'Email copiado: gtmauan@gmail.com' : 'Copied: gtmauan@gmail.com');
}

(function initCopyEmail() {
  const btn = document.getElementById('copy-email-btn');
  if (btn) btn.addEventListener('click', copyEmail);
})();

// ════════════════════════════════════════════════════════════════
// PROJECTS — FILTER, GRID/INDEX VIEW, HOVER PREVIEW & DRAWER
// ════════════════════════════════════════════════════════════════
const projectCards = Array.from(document.querySelectorAll('#projects-grid .project-card'));
const projectsGrid = document.getElementById('projects-grid');
const projectsCount = document.getElementById('projects-count');
const hoverPreview = document.getElementById('hover-preview');
const hoverPreviewImg = document.getElementById('hover-preview-img');

let activeFilter = 'all';
let activeView = 'grid';
let drawerIdx = 0;

function updateProjectCount() {
  if (!projectsCount) return;
  const visible = projectCards.filter((c) => !c.classList.contains('is-hidden')).length;
  projectsCount.textContent = String(visible).padStart(2, '0');
}

document.querySelectorAll('.filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    activeFilter = pill.dataset.filter || 'all';
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
    pill.classList.add('is-active');

    projectCards.forEach((card) => {
      const cat = card.dataset.category;
      const show = activeFilter === 'all' || cat === activeFilter;
      card.classList.toggle('is-hidden', !show);
      if (show) card.classList.add('visible');
    });

    const githubTile = document.querySelector('.github-card-tile');
    if (githubTile) githubTile.style.display = activeFilter === 'all' ? '' : 'none';

    updateProjectCount();
  });
});

document.querySelectorAll('.view-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeView = btn.dataset.view || 'grid';
    document.querySelectorAll('.view-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    if (projectsGrid) projectsGrid.classList.toggle('is-list', activeView === 'list');
    // Immediately reveal all visible cards so switching to compact Index mode leaves ZERO blank gaps!
    projectCards.forEach((c) => {
      if (!c.classList.contains('is-hidden')) c.classList.add('visible');
    });
    if (hoverPreview && activeView !== 'list') hoverPreview.classList.remove('is-visible');
  });
});

// Floating hover preview in Index mode
if (hoverPreview && hoverPreviewImg) {
  let targetX = -999;
  let targetY = -999;
  let curX = -999;
  let curY = -999;

  projectCards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (activeView !== 'list') return;
      hoverPreviewImg.src = card.dataset.img || '';
      hoverPreviewImg.alt = card.dataset.title || '';
      hoverPreview.classList.add('is-visible');
    });
    card.addEventListener('mouseleave', () => {
      hoverPreview.classList.remove('is-visible');
    });
  });

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX + 24;
    targetY = e.clientY - 82;
  }, { passive: true });

  const animatePreview = () => {
    curX += (targetX - curX) * 0.16;
    curY += (targetY - curY) * 0.16;
    if (hoverPreview.classList.contains('is-visible')) {
      hoverPreview.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(1)`;
    }
    requestAnimationFrame(animatePreview);
  };
  requestAnimationFrame(animatePreview);
}

// Slide-Over Case-Study Drawer
const drawer = document.getElementById('project-drawer');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const drawerClose = document.getElementById('drawer-close');
const drawerIndex = document.getElementById('drawer-index');
const drawerImg = document.getElementById('drawer-img');
const drawerTitle = document.getElementById('drawer-title');
const drawerDesc = document.getElementById('drawer-desc');
const drawerTags = document.getElementById('drawer-tags');
const drawerLiveBtn = document.getElementById('drawer-live-btn');
const drawerPrev = document.getElementById('drawer-prev');
const drawerNext = document.getElementById('drawer-next');

function openDrawer(index) {
  if (!drawer || !projectCards.length) return;
  drawerIdx = (index + projectCards.length) % projectCards.length;
  const card = projectCards[drawerIdx];
  const descEl = card.querySelector('.project-desc');
  const tagsEl = card.querySelector('.project-tags');

  if (drawerIndex) drawerIndex.textContent = `${card.dataset.index || '01'} / ${String(projectCards.length).padStart(2, '0')}`;
  if (drawerImg) {
    drawerImg.src = card.dataset.img || '';
    drawerImg.alt = card.dataset.title || '';
  }
  if (drawerTitle) drawerTitle.textContent = card.dataset.title || '';
  if (drawerDesc && descEl) drawerDesc.textContent = descEl.getAttribute('data-' + lang) || descEl.textContent;
  if (drawerTags && tagsEl) drawerTags.innerHTML = tagsEl.innerHTML;
  if (drawerLiveBtn) drawerLiveBtn.href = card.dataset.href || '#';

  drawer.classList.add('is-open');
  drawerBackdrop.classList.add('is-open');
  document.body.classList.add('modal-open');
}

function closeDrawer() {
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawerBackdrop.classList.remove('is-open');
  document.body.classList.remove('modal-open');
}

projectCards.forEach((card, i) => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    openDrawer(i);
  });
});

if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
if (drawerPrev) drawerPrev.addEventListener('click', () => openDrawer(drawerIdx - 1));
if (drawerNext) drawerNext.addEventListener('click', () => openDrawer(drawerIdx + 1));

// ════════════════════════════════════════════════════════════════
// COMMAND PALETTE (Ctrl+K / ⌘K)
// ════════════════════════════════════════════════════════════════
const cmdBackdrop = document.getElementById('cmd-backdrop');
const cmdInput = document.getElementById('cmd-input');
const cmdList = document.getElementById('cmd-list');
const cmdTrigger = document.getElementById('cmd-trigger');

function getCommands() {
  const base = [
    { label: lang === 'es' ? 'Ir a Proyectos' : 'Jump to Projects', meta: 'Section', run: () => document.getElementById('proyectos')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: lang === 'es' ? 'Ir a Habilidades' : 'Jump to Skills', meta: 'Section', run: () => document.getElementById('habilidades')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: lang === 'es' ? 'Ir a Contacto' : 'Jump to Contact', meta: 'Section', run: () => document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: lang === 'es' ? 'Abrir Focus Lofi Room' : 'Open Focus Lofi Room', meta: 'App', run: () => { window.location.href = 'focus-lofi-room/index.html'; } },
    { label: lang === 'es' ? 'Abrir Juegos / Arcade' : 'Open Games / Arcade', meta: 'Page', run: () => { window.location.href = 'games.html'; } },
    { label: lang === 'es' ? 'Girar tarjeta ID' : 'Flip ID badge', meta: 'Action', run: () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const b = document.getElementById('badge-anchor');
      if (b) { b.classList.add('interacted'); b.classList.toggle('is-flipped'); }
    }},
    { label: lang === 'es' ? 'Copiar email (gtmauan@gmail.com)' : 'Copy email (gtmauan@gmail.com)', meta: 'Action', run: copyEmail },
    { label: lang === 'es' ? 'Cambiar tema (Claro / Oscuro)' : 'Toggle theme (Light / Dark)', meta: 'Action', run: () => toggleTheme() },
    { label: lang === 'es' ? 'Cambiar idioma (EN / ES)' : 'Switch language (EN / ES)', meta: 'Action', run: toggleLang },
  ];

  const projects = projectCards.map((card, i) => ({
    label: card.dataset.title || 'Project',
    meta: lang === 'es' ? 'Proyecto' : 'Project',
    run: () => openDrawer(i)
  }));

  return [...base, ...projects];
}

let cmdSelected = 0;
let filteredCmds = [];

function renderCommands(query = '') {
  if (!cmdList) return;
  const q = query.trim().toLowerCase();
  filteredCmds = getCommands().filter((c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
  cmdSelected = 0;

  cmdList.innerHTML = filteredCmds.map((item, idx) => `
    <button type="button" class="cmd-item ${idx === 0 ? 'is-selected' : ''}" data-cmd-idx="${idx}">
      <span>${item.label}</span>
      <span class="cmd-item-meta">${item.meta}</span>
    </button>
  `).join('');

  cmdList.querySelectorAll('.cmd-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cmdIdx);
      closeCmd();
      if (filteredCmds[idx]) filteredCmds[idx].run();
    });
  });
}

function openCmd() {
  if (!cmdBackdrop || !cmdInput) return;
  closeDrawer();
  cmdInput.value = '';
  renderCommands('');
  cmdBackdrop.classList.add('is-open');
  document.body.classList.add('modal-open');
  setTimeout(() => cmdInput.focus(), 50);
}

function closeCmd() {
  if (!cmdBackdrop) return;
  cmdBackdrop.classList.remove('is-open');
  document.body.classList.remove('modal-open');
}

if (cmdTrigger) cmdTrigger.addEventListener('click', openCmd);
if (cmdBackdrop) {
  cmdBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmd();
  });
}
if (cmdInput) {
  cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdBackdrop?.classList.contains('is-open')) closeCmd();
    else openCmd();
    return;
  }

  if (e.key === 'Escape') {
    closeCmd();
    closeDrawer();
    return;
  }

  if (drawer?.classList.contains('is-open')) {
    if (e.key === 'ArrowRight') openDrawer(drawerIdx + 1);
    if (e.key === 'ArrowLeft') openDrawer(drawerIdx - 1);
    return;
  }

  if (cmdBackdrop?.classList.contains('is-open') && filteredCmds.length) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdSelected = (cmdSelected + 1) % filteredCmds.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cmdSelected = (cmdSelected - 1 + filteredCmds.length) % filteredCmds.length;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredCmds[cmdSelected];
      closeCmd();
      if (chosen) chosen.run();
      return;
    } else {
      return;
    }

    cmdList?.querySelectorAll('.cmd-item').forEach((el, idx) => {
      el.classList.toggle('is-selected', idx === cmdSelected);
    });
  }
});

// ════════════════════════════════════════════════════════════════
// VERLET ROPE PHYSICS LANYARD v2.0
// Multi-segment stitched webbing ropes that bend, slack & whip
// ════════════════════════════════════════════════════════════════
(function initVerletLanyard() {
  const stage = document.getElementById('lanyard-stage');
  const badge = document.getElementById('badge-anchor');
  const shadow = document.getElementById('badge-shadow');
  const strapLeft = document.getElementById('strap-left');
  const strapRight = document.getElementById('strap-right');
  const strapShadowLeft = document.getElementById('strap-shadow-left');
  const strapShadowRight = document.getElementById('strap-shadow-right');
  const stitchLeft = document.getElementById('strap-stitch-left');
  const stitchRight = document.getElementById('strap-stitch-right');

  if (!stage || !badge || !strapLeft || !strapRight) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEGMENTS = 9;
  const ITERATIONS = 7;

  let width = stage.clientWidth;
  let height = stage.clientHeight;
  let badgeW = badge.offsetWidth || 280;
  let rest = { x: width * 0.5, y: 185 };
  let anchorLeft = { x: width * 0.5 - 92, y: -14 };
  let anchorRight = { x: width * 0.5 + 92, y: -14 };

  // Gentle noticeable breeze + welcoming initial sway so users immediately see it moves!
  let px = rest.x + (prefersReduced ? 0 : 62);
  let py = rest.y - (prefersReduced ? 0 : 12);
  let vx = 0;
  let vy = 0;
  let angle = prefersReduced ? 0 : -0.10;
  let angVel = 0;
  let smoothSheen = 0;

  let leftNodes = [];
  let rightNodes = [];
  let segLen = 24;

  function makeRope(ax, ay, bx, by) {
    const arr = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const f = i / SEGMENTS;
      const x = ax + (bx - ax) * f;
      const y = ay + (by - ay) * f;
      arr.push({ x, y, ox: x, oy: y });
    }
    return arr;
  }

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    badgeW = badge.offsetWidth || 240;

    const badgeH = badge.offsetHeight || (badgeW * 1.355 + 42);
    const isStacked = width <= 860;

    // Dynamically measure hero corners & bottom wordmark so the badge NEVER collides at ANY viewport size!
    const stageRect = stage.getBoundingClientRect();
    const cornersEl = document.querySelector('.hero-corners');
    const wordmarkEl = document.querySelector('.hero-wordmark-wrap');
    const cornersBottom = cornersEl ? Math.max(0, cornersEl.getBoundingClientRect().bottom - stageRect.top) : 140;
    const wordmarkTop = wordmarkEl ? (wordmarkEl.getBoundingClientRect().top - stageRect.top) : (height - 110);

    const spread = Math.min(108, Math.max(54, width * 0.08));
    anchorLeft = { x: width * 0.5 - spread, y: -14 };
    anchorRight = { x: width * 0.5 + spread, y: -14 };

    let restY;
    if (isStacked) {
      // Mobile/tablet: place clasp strictly BELOW stacked hero text with generous breathing room
      const minBelowText = cornersBottom + 44;
      const maxAboveWordmark = wordmarkTop - badgeH - 36;
      if (maxAboveWordmark >= minBelowText) {
        restY = minBelowText + (maxAboveWordmark - minBelowText) * 0.4;
      } else {
        restY = minBelowText;
      }
    } else {
      // Desktop/laptop: center cleanly between top edge & bottom wordmark with clear margin for the hint
      const idealTop = Math.max(92, Math.min(height * 0.21, 185));
      const maxTop = wordmarkTop - badgeH - 38;
      restY = Math.max(76, Math.min(idealTop, maxTop));
    }

    rest = { x: width * 0.5, y: restY };

    // Clamp live badge position back inside safe bounds on resize/orientation change
    px = Math.max(badgeW * 0.5 + 16, Math.min(width - badgeW * 0.5 - 16, px || rest.x));
    py = Math.max(64, Math.min(Math.max(120, wordmarkTop - badgeH - 18), py || rest.y));

    const baseDist = Math.hypot(rest.x - anchorLeft.x, rest.y - anchorLeft.y);
    segLen = Math.max(14, (baseDist * 1.03) / SEGMENTS);
    if (!leftNodes.length) {
      leftNodes = makeRope(anchorLeft.x, anchorLeft.y, px - 5, py + 2);
      rightNodes = makeRope(anchorRight.x, anchorRight.y, px + 5, py + 2);
    }
  }

  measure();
  // Re-measure once webfonts & layout settle so exact corners/wordmark heights are guaranteed!
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measure();
      px = rest.x + (prefersReduced ? 0 : 52);
      py = rest.y - (prefersReduced ? 0 : 10);
      angle = prefersReduced ? 0 : -0.085;
    });
  }
  window.addEventListener('resize', measure, { passive: true });

  // Soft tactile welcome nudge on first hover so users feel it's alive & draggable
  badge.addEventListener('pointerenter', () => {
    if (!isDragging && !prefersReduced) {
      vx += 1.65;
      angVel -= 0.008;
    }
  });

  // Pointer drag state (smooth weighted target interpolation)
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let targetX = px;
  let targetY = py;
  let totalDragDist = 0;
  let t = 0;
  let lastTime = performance.now();

  badge.addEventListener('pointerdown', (e) => {
    isDragging = true;
    badge.classList.add('dragging', 'interacted');
    badge.setPointerCapture(e.pointerId);
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    totalDragDist = 0;

    const rect = stage.getBoundingClientRect();
    grabOffsetX = (e.clientX - rect.left) - px;
    grabOffsetY = (e.clientY - rect.top) - py;
    targetX = px;
    targetY = py;
  });

  badge.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const rect = stage.getBoundingClientRect();
    totalDragDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);

    targetX = Math.max(44, Math.min(width - 44, (e.clientX - rect.left) - grabOffsetX));
    targetY = Math.max(48, Math.min(height * 0.68, (e.clientY - rect.top) - grabOffsetY));
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    badge.classList.remove('dragging');
    try { badge.releasePointerCapture(e.pointerId); } catch (_) {}

    if (totalDragDist < 8) {
      badge.classList.toggle('is-flipped');
      angVel += badge.classList.contains('is-flipped') ? 0.018 : -0.018;
    }
  }

  badge.addEventListener('pointerup', endDrag);
  badge.addEventListener('pointercancel', endDrag);
  badge.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      badge.classList.add('interacted');
      badge.classList.toggle('is-flipped');
    }
  });

  function solveRope(nodes, ax, ay, bx, by, dt) {
    const gravity = 0.28 * dt;
    const damping = Math.pow(0.88, dt);

    for (let i = 1; i < nodes.length - 1; i++) {
      const n = nodes[i];
      const nvx = (n.x - n.ox) * damping;
      const nvy = (n.y - n.oy) * damping;
      n.ox = n.x;
      n.oy = n.y;
      n.x += nvx;
      n.y += nvy + gravity;
    }

    for (let k = 0; k < ITERATIONS; k++) {
      nodes[0].x = ax;
      nodes[0].y = ay;
      nodes[nodes.length - 1].x = bx;
      nodes[nodes.length - 1].y = by;

      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (dist - segLen) / dist;
        if (i === 0) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else if (i === nodes.length - 2) {
          a.x += dx * diff;
          a.y += dy * diff;
        } else {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        }
      }
    }
  }

  function ropeToPath(nodes, offX = 0, offY = 0) {
    let d = `M ${(nodes[0].x + offX).toFixed(1)} ${(nodes[0].y + offY).toFixed(1)}`;
    for (let i = 1; i < nodes.length - 1; i++) {
      const xc = ((nodes[i].x + nodes[i + 1].x) * 0.5) + offX;
      const yc = ((nodes[i].y + nodes[i + 1].y) * 0.5) + offY;
      d += ` Q ${(nodes[i].x + offX).toFixed(1)} ${(nodes[i].y + offY).toFixed(1)} ${xc.toFixed(1)} ${yc.toFixed(1)}`;
    }
    const last = nodes[nodes.length - 1];
    d += ` L ${(last.x + offX).toFixed(1)} ${(last.y + offY).toFixed(1)}`;
    return d;
  }

  function step(now) {
    // Frame-rate independent delta (normalized to 60fps so 120Hz/144Hz feels identical & calm!)
    const dt = Math.min(1.5, Math.max(0.25, (now - lastTime) / 16.667));
    lastTime = now;
    t += 0.012 * dt;

    const MAX_VEL = 16;
    const MAX_ANG_VEL = 0.042;
    const MAX_ANGLE = 0.44; // ~25 degrees max calm tilt

    if (isDragging) {
      // Weighted, velvety smooth follow while dragging
      const follow = 1 - Math.pow(1 - 0.22, dt);
      const nextX = px + (targetX - px) * follow;
      const nextY = py + (targetY - py) * follow;

      vx = Math.max(-MAX_VEL, Math.min(MAX_VEL, (nextX - px) / dt));
      vy = Math.max(-MAX_VEL, Math.min(MAX_VEL, (nextY - py) / dt));
      px = nextX;
      py = nextY;

      // Gentle lag tilt reacting smoothly to movement direction
      const desiredAngle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, -vx * 0.022));
      angVel += (desiredAngle - angle) * 0.10 * dt;
      angVel *= Math.pow(0.76, dt);
      angVel = Math.max(-MAX_ANG_VEL, Math.min(MAX_ANG_VEL, angVel));
      angle += angVel * dt;
    } else {
      // Noticeable gentle breathing sway so the badge visibly reads as live physics
      const breezeX = prefersReduced ? 0 : Math.sin(t * 0.78) * 11.5;
      const breezeY = prefersReduced ? 0 : Math.cos(t * 0.52) * 2.4;
      const fx = (rest.x + breezeX - px) * 0.022;
      const fy = (rest.y + breezeY - py) * 0.028;

      const linDamp = Math.pow(0.86, dt);
      vx = Math.max(-MAX_VEL, Math.min(MAX_VEL, (vx + fx * dt) * linDamp));
      vy = Math.max(-MAX_VEL, Math.min(MAX_VEL, (vy + fy * dt) * linDamp));
      px += vx * dt;
      py += vy * dt;

      // Controlled damped pendulum motion
      const torque = (-Math.sin(angle) * 0.028 - fx * 0.0085) * dt;
      const angDamp = Math.pow(0.88, dt);
      angVel = Math.max(-MAX_ANG_VEL, Math.min(MAX_ANG_VEL, (angVel + torque) * angDamp));
      angle += angVel * dt;
    }

    angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));
    // Soft horizontal guard so the swinging card never clips outside narrow mobile screens
    const halfCard = badgeW * 0.5 + 14;
    px = Math.max(halfCard, Math.min(width - halfCard, px));
    const deg = (angle * 180) / Math.PI;

    const tx = px - badgeW * 0.5;
    const ty = py - 10;
    badge.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg)`;

    const targetSheen = (deg * 2.0) + ((px - rest.x) * 0.1);
    smoothSheen += (targetSheen - smoothSheen) * 0.12;
    badge.style.setProperty('--sheen-x', `${smoothSheen.toFixed(1)}px`);

    if (shadow) {
      const pull = Math.max(0, (py - rest.y) * 0.05);
      const sx = tx + 16 + (px - rest.x) * 0.12;
      const sy = ty + 48 + pull;
      const sc = 0.94 + Math.min(0.12, Math.abs(deg) * 0.002 + pull * 0.003);
      shadow.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${(deg * 0.9).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      shadow.style.opacity = Math.max(0.12, 0.24 - Math.abs(px - rest.x) * 0.00025).toFixed(2);
    }

    solveRope(leftNodes, anchorLeft.x, anchorLeft.y, px - 5, py + 2, dt);
    solveRope(rightNodes, anchorRight.x, anchorRight.y, px + 5, py + 2, dt);

    const dL = ropeToPath(leftNodes);
    const dR = ropeToPath(rightNodes);
    strapLeft.setAttribute('d', dL);
    strapRight.setAttribute('d', dR);
    stitchLeft.setAttribute('d', dL);
    stitchRight.setAttribute('d', dR);
    strapShadowLeft.setAttribute('d', ropeToPath(leftNodes, 14, 14));
    strapShadowRight.setAttribute('d', ropeToPath(rightNodes, 14, 14));

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
