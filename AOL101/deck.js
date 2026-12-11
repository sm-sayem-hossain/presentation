const STAGE_W = 1600;
const STAGE_H = 900;

/* 4 Team Members (Muftasim excluded) */
const MEMBERS = {
  m1: { name: 'Muslima Binte Mohsin', id: '252-15-103' },
  m2: { name: 'S. M. Sayem Hossain', id: '252-15-104' },
  m3: { name: 'Raad Zoha Khan', id: '252-15-286' },
  m4: { name: 'MD Mosabbir Hossain', id: '252-15-309' },
};

const SLIDE_META = [
  { section: 'Introduction', presenter: MEMBERS.m1 },
  { section: 'Team', presenter: MEMBERS.m1 },
  { section: 'Context', presenter: MEMBERS.m1 },
  { section: 'Survey Metrics', presenter: MEMBERS.m2 },
  { section: 'Platforms', presenter: MEMBERS.m2 },
  { section: 'Scam Tactics', presenter: MEMBERS.m2 },
  { section: 'Behavior', presenter: MEMBERS.m3 },
  { section: 'Channels', presenter: MEMBERS.m3 },
  { section: 'Posters', presenter: MEMBERS.m3 },
  { section: 'Takeaways', presenter: MEMBERS.m4 },
  { section: 'Helplines', presenter: MEMBERS.m4 },
  { section: 'Closing', presenter: MEMBERS.m4 },
];

const slides = Array.from(document.querySelectorAll('.slide'));
const total = slides.length;
const progressFill = document.getElementById('progressFill');
const stage = document.getElementById('stage');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');

let current = 0;
let isAnimating = false;

function fitStage() {
  const contain = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const cover = Math.max(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const scale = Math.min(cover, contain * 1.12);
  stage.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', fitStage);
fitStage();

/* Inject permanent Student ID tab flush at bottom-left of every slide */
slides.forEach((slide, i) => {
  const meta = SLIDE_META[i];
  const footer = document.createElement('div');
  footer.className = 'slide-footer';
  footer.innerHTML = `<span class="slide-id-tab">${meta.presenter.id}</span>`;
  slide.appendChild(footer);
});

/* Kinetic animations triggered freshly when entering a slide */
let activeTimers = [];

function clearActiveTimers() {
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
}

function triggerMotionElements(slide) {
  clearActiveTimers();

  // 1. Count-up numbers (0 -> target % with smooth stagger)
  slide.querySelectorAll('[data-count]').forEach((el, idx) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dec = el.dataset.dec !== undefined ? parseInt(el.dataset.dec, 10) : 1;
    const delay = 260 + idx * 140;
    const dur = 1150;

    el.textContent = (0).toFixed(dec) + suffix;

    const timer = window.setTimeout(() => {
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, delay);
    activeTimers.push(timer);
  });

  // 2. Segmented Tick-Bars (Slide 4: animate 0 -> target % sequentially)
  slide.querySelectorAll('.tick-row').forEach((row, rowIdx) => {
    const pct = parseFloat(row.dataset.pct || '0');
    const ticks = Array.from(row.querySelectorAll('.tick'));
    const filled = Math.round((pct / 100) * ticks.length);
    const baseDelay = 260 + rowIdx * 140;

    ticks.forEach((t) => {
      t.classList.remove('is-on', 'is-fade');
      t.style.transitionDelay = '0ms';
    });

    requestAnimationFrame(() => requestAnimationFrame(() => {
      ticks.forEach((t, idx) => {
        if (idx < filled) {
          t.style.transitionDelay = `${baseDelay + idx * 45}ms`;
          t.classList.add(idx >= filled - 2 ? 'is-fade' : 'is-on');
        }
      });
    }));
  });

  // 3. Vertical Bars (Slide 5)
  slide.querySelectorAll('.vbar-fill').forEach((bar, idx) => {
    bar.style.height = '0px';
    bar.style.transitionDelay = `${150 + idx * 95}ms`;
    const h = bar.dataset.h || '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.height = h; }));
  });

  // 4. Horizontal Bars & Sliders (Slides 6 & 7)
  slide.querySelectorAll('.hbar-fill, .slider-fill').forEach((bar, idx) => {
    bar.style.width = '0%';
    bar.style.transitionDelay = `${160 + idx * 100}ms`;
    const w = bar.dataset.w || '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = w; }));
  });

  // 5. Concentric SVG Rings (Slide 8)
  slide.querySelectorAll('.ring-arc').forEach((arc, idx) => {
    const circ = parseFloat(arc.dataset.circ);
    const pct = parseFloat(arc.dataset.pct);
    arc.style.strokeDasharray = `${circ}`;
    arc.style.strokeDashoffset = `${circ}`;
    arc.style.transitionDelay = `${180 + idx * 140}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      arc.style.strokeDashoffset = `${circ * (1 - pct / 100)}`;
    }));
  });
}

function goTo(targetIndex) {
  const nextIdx = Math.max(0, Math.min(total - 1, targetIndex));
  if (nextIdx === current || isAnimating) return;

  const dir = nextIdx > current ? 1 : -1;
  const prevSlide = slides[current];
  const nextSlide = slides[nextIdx];

  isAnimating = true;
  prevSlide.setAttribute('data-dir', String(dir));
  nextSlide.setAttribute('data-dir', String(dir));

  prevSlide.classList.remove('is-active', 'is-entering');
  prevSlide.classList.add('is-exiting');

  nextSlide.classList.remove('is-exiting');
  nextSlide.classList.add('is-active', 'is-entering');

  current = nextIdx;
  progressFill.style.width = `${((current + 1) / total) * 100}%`;
  triggerMotionElements(nextSlide);

  window.setTimeout(() => {
    prevSlide.classList.remove('is-exiting');
    nextSlide.classList.remove('is-entering');
    isAnimating = false;
  }, 880);
}

const nextSlide = () => goTo(current + 1);
const prevSlide = () => goTo(current - 1);

/* 3 Bottom-Right Borderless Controls */
document.getElementById('btnPrev').addEventListener('click', prevSlide);
document.getElementById('btnNext').addEventListener('click', nextSlide);
document.getElementById('btnFs').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

/* Keyboard Navigation */
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    lightbox.classList.remove('is-open');
    return;
  }
  if (lightbox.classList.contains('is-open')) return;

  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) {
    e.preventDefault();
    nextSlide();
  } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    prevSlide();
  } else if (e.key === 'Home') {
    e.preventDefault();
    goTo(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    goTo(total - 1);
  } else if (e.key === 'f' || e.key === 'F') {
    document.getElementById('btnFs').click();
  }
});

/* Wheel & Touch Swipe */
let wheelLock = false;
window.addEventListener('wheel', (e) => {
  if (wheelLock || lightbox.classList.contains('is-open')) return;
  if (Math.abs(e.deltaY) < 40) return;
  wheelLock = true;
  if (e.deltaY > 0) nextSlide();
  else prevSlide();
  setTimeout(() => { wheelLock = false; }, 800);
}, { passive: true });

let touchX = 0;
window.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
window.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 55) {
    if (dx < 0) nextSlide();
    else prevSlide();
  }
}, { passive: true });

/* Poster click-to-zoom Lightbox */
document.querySelectorAll('.poster-card').forEach((card) => {
  card.addEventListener('click', () => {
    lightboxImg.src = card.querySelector('img').src;
    lightbox.classList.add('is-open');
  });
});
lightbox.addEventListener('click', () => lightbox.classList.remove('is-open'));

/* Init via ?slide=N or Slide 1 */
const rawSlide = new URLSearchParams(window.location.search).get('slide');
const startIdx = rawSlide ? Math.max(0, Math.min(total - 1, (parseInt(rawSlide, 10) || 1) - 1)) : 0;
current = startIdx;
slides[current].classList.add('is-active');
progressFill.style.width = `${((current + 1) / total) * 100}%`;
triggerMotionElements(slides[current]);
