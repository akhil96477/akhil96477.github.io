// FAILSAFE: If preloader gets stuck for any reason, force hide it after 4 seconds
setTimeout(() => {
  const p = document.getElementById('preloader');
  if (p && p.style.display !== 'none') {
    p.style.display = 'none';
    document.body.classList.remove('preloading');
  }
}, 4000);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── CINEMATIC PRELOADER ──
document.addEventListener('DOMContentLoaded', () => {
  const preloader = document.getElementById('preloader');
  const progress = document.querySelector('.intro-progress');
  const title = document.querySelector('.intro-title');

  if (!preloader || !progress || !title) return;

  if (prefersReducedMotion) {
    preloader.style.display = 'none';
    document.body.classList.remove('preloading');
    return;
  }

  progress.style.transition = 'width 0.7s cubic-bezier(0.85, 0, 0.15, 1)';
  progress.style.width = '100%';

  setTimeout(() => {
    progress.style.opacity = '0';
    title.classList.add('show');

    setTimeout(() => {
      title.classList.add('fill');

      setTimeout(() => {
        title.classList.add('zoom');
        preloader.classList.add('hide');

        setTimeout(() => {
          document.body.classList.remove('preloading');
          preloader.style.display = 'none';
        }, 1200);
      }, 1400);
    }, 800);
  }, 700);
});

/* ================================================
   DAVULA AKHIL — PORTFOLIO V2+ JS
   Lenis · Scroll Reveals · Tilt · Designs Lightbox
   ================================================ */

// ── LENIS SMOOTH SCROLL ──
let lenis = null;
if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

// ── SCROLL PROGRESS FALLBACK ──
const scrollProgressBar = document.querySelector('.scroll-progress');
if (scrollProgressBar && !CSS.supports('animation-timeline: scroll()')) {
  const updateProgress = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    scrollProgressBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// ── SCROLL REVEAL ──
document.querySelectorAll(
  '.section-header, .section-tag, .section-title, .bento-card, .motion-stage, .design-card, .about-text, .about-media, .about-info, .stack-card, .cta-title, .cta-btn, .cta-links'
).forEach((el) => el.setAttribute('data-reveal', ''));

if (prefersReducedMotion) {
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('visible'));
} else {
  const revealAllVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll('[data-reveal]:not(.visible)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.98 && rect.bottom > 0) {
        el.classList.add('visible');
      }
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const parent = entry.target.parentElement;
        const siblings = parent ? Array.from(parent.children).filter((c) => c.hasAttribute('data-reveal')) : [];
        const idx = Math.max(0, siblings.indexOf(entry.target));
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(idx * 60, 300));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
  window.addEventListener('scroll', revealAllVisible, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealAllVisible, 80));
  window.addEventListener('load', revealAllVisible);
  setTimeout(revealAllVisible, 300);
}

// ── 3D TILT FOR BENTO & DESIGN CARDS ──
if (window.innerWidth > 768 && !prefersReducedMotion) {
  document.querySelectorAll('.bento-card, .design-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateX = (0.5 - y) * 6;
      const rotateY = (x - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.01)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Magnetic pull on primary CTA buttons
  document.querySelectorAll('.cta-btn, .nav-cta').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ── SMOOTH ANCHOR SCROLL ──
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const t = document.querySelector(href);
    if (t) {
      e.preventDefault();
      if (lenis) lenis.scrollTo(t);
      else t.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  });
});

// ── NAV BACKDROP ON SCROLL ──
const nav = document.querySelector('.nav');
if (nav) {
  const updateNav = () => {
    if (window.scrollY > 60) {
      nav.classList.add('is-scrolled');
    } else {
      nav.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
}

// ── TEXT SCRAMBLE (NAV LINKS ONLY, WITH CLEAN RESET) ──
if (!prefersReducedMotion) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  document.querySelectorAll('.nav-links a').forEach((el) => {
    const original = el.textContent.trim();
    el.dataset.value = original;

    el.addEventListener('mouseenter', () => {
      let iterations = 0;
      clearInterval(el.scrambleInterval);

      el.scrambleInterval = setInterval(() => {
        el.textContent = original
          .split('')
          .map((char, index) => {
            if (char === ' ' || char === '↗') return char;
            if (index < iterations) return original[index];
            return letters[Math.floor(Math.random() * 26)];
          })
          .join('');

        if (iterations >= original.length) {
          clearInterval(el.scrambleInterval);
          el.textContent = original;
        }
        iterations += 0.5;
      }, 24);
    });

    el.addEventListener('mouseleave', () => {
      clearInterval(el.scrambleInterval);
      el.textContent = original;
    });
  });
}

// ── SPOTLIGHT TRACKING ──
document.querySelectorAll('.bento-card, .design-card').forEach((card) => {
  let ticking = false;
  card.addEventListener('mousemove', (e) => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', `${x}px`);
        card.style.setProperty('--y', `${y}px`);
        ticking = false;
      });
      ticking = true;
    }
  });
});

// ── DESIGN GALLERY FILTER ──
const filterBtns = document.querySelectorAll('[data-design-filter]');
const designCards = document.querySelectorAll('.design-card[data-category]');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.getAttribute('data-design-filter') || 'all';
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    designCards.forEach((card) => {
      const cat = card.getAttribute('data-category');
      const show = filter === 'all' || cat === filter;
      card.hidden = !show;
      if (show) {
        card.classList.add('visible');
      }
    });
  });
});

// ── NATIVE DIALOG LIGHTBOX FOR DESIGNS ──
const lightbox = document.getElementById('design-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxMeta = document.getElementById('lightbox-meta');
const lightboxDesc = document.getElementById('lightbox-desc');
const lightboxClose = document.getElementById('lightbox-close');

if (lightbox) {
  designCards.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const title = card.getAttribute('data-title') || '';
      const meta = card.getAttribute('data-meta') || '';
      const desc = card.getAttribute('data-desc') || '';

      if (lightboxImg && img) {
        lightboxImg.src = img.getAttribute('src') || '';
        lightboxImg.alt = img.getAttribute('alt') || title;
      }
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxMeta) lightboxMeta.textContent = meta;
      if (lightboxDesc) lightboxDesc.textContent = desc;

      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => lightbox.close());
  }

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.close();
    }
  });
}

// ── CLICK-TO-ANIMATE PROJECT IMAGES ──
document.querySelectorAll('.bento-card__media').forEach((media) => {
  // Inject scanbeam, equalizer HUD, and spark canvas
  const scan = document.createElement('div');
  scan.className = 'media-scanbeam';
  media.appendChild(scan);

  const bars = document.createElement('div');
  bars.className = 'media-hud-bars';
  bars.innerHTML = '<span></span><span></span><span></span><span></span>';
  media.appendChild(bars);

  const fxCanvas = document.createElement('canvas');
  fxCanvas.className = 'media-fx-canvas';
  media.appendChild(fxCanvas);

  let sparks = [];
  let fxRaf = null;

  function spawnBurst(cx, cy) {
    const rect = media.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.round(rect.width * dpr);
    fxCanvas.height = Math.round(rect.height * dpr);
    const ctx = fxCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const speed = 1.8 + Math.random() * 4.2;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 1.8 + Math.random() * 2.4,
        color: i % 2 === 0 ? '#c8ff00' : '#00d4ff'
      });
    }

    if (!fxRaf) {
      const step = () => {
        ctx.clearRect(0, 0, rect.width, rect.height);
        sparks = sparks.filter((p) => p.life > 0.03);
        sparks.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.life *= 0.92;
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        if (sparks.length > 0) {
          fxRaf = requestAnimationFrame(step);
        } else {
          fxRaf = null;
          ctx.clearRect(0, 0, rect.width, rect.height);
        }
      };
      fxRaf = requestAnimationFrame(step);
    }
  }

  media.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const rect = media.getBoundingClientRect();
    const clickX = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const clickY = e.clientY ? e.clientY - rect.top : rect.height / 2;

    const ripple = document.createElement('span');
    ripple.className = 'media-ripple';
    ripple.style.left = `${clickX}px`;
    ripple.style.top = `${clickY}px`;
    media.appendChild(ripple);
    setTimeout(() => ripple.remove(), 800);

    const active = media.classList.toggle('is-animating');
    if (active && !prefersReducedMotion) {
      spawnBurst(clickX, clickY);
    }
  });
});
