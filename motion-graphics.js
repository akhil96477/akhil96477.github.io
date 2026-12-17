// ── INTERACTIVE MOTION GRAPHICS ENGINE ──
(function () {
  const canvas = document.getElementById('motion-reel-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modeButtons = document.querySelectorAll('[data-motion-mode]');
  const modeLabel = document.getElementById('motion-mode-label');

  let mode = 'wave';
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pointer = { x: 0.5, y: 0.5, active: false };
  let pulseEnergy = 0;
  let time = 0;
  let isVisible = true;
  let rafId = null;

  const labels = {
    wave: 'MODE 01 · GENERATIVE WAVE MESH',
    orbital: 'MODE 02 · ORBITAL TELEMETRY',
    matrix: 'MODE 03 · KINETIC FIELD'
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawWaveMesh(t) {
    const lines = 7;
    const step = 18;
    const px = pointer.x * width;
    const py = pointer.y * height;

    for (let l = 0; l < lines; l++) {
      ctx.beginPath();
      const baseY = (height / (lines + 1)) * (l + 1);
      const hueMix = l / (lines - 1);
      ctx.strokeStyle = hueMix > 0.5
        ? `rgba(0, 212, 255, ${0.22 + l * 0.06})`
        : `rgba(200, 255, 0, ${0.24 + l * 0.07})`;
      ctx.lineWidth = l === 3 ? 2.4 : 1.4;

      for (let x = 0; x <= width; x += step) {
        const dx = x - px;
        const dy = baseY - py;
        const dist = Math.hypot(dx, dy);
        const ripple = pointer.active && dist < 180
          ? Math.sin(dist * 0.045 - t * 5) * (1 - dist / 180) * (26 + pulseEnergy * 34)
          : 0;

        const y = baseY
          + Math.sin(x * 0.012 + t * 1.8 + l * 0.65) * (18 + pulseEnergy * 16)
          + Math.cos(x * 0.006 - t * 1.1 + l) * 10
          + ripple;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawOrbitalPulse(t) {
    const cx = width * 0.5 + (pointer.x - 0.5) * 40;
    const cy = height * 0.5 + (pointer.y - 0.5) * 28;
    const maxR = Math.min(width, height) * 0.38;

    for (let i = 1; i <= 5; i++) {
      const r = (maxR / 5) * i + Math.sin(t * 2 + i) * (4 + pulseEnergy * 12);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(8, r), 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0
        ? 'rgba(0, 212, 255, 0.35)'
        : 'rgba(200, 255, 0, 0.38)';
      ctx.lineWidth = i === 3 ? 2 : 1.2;
      ctx.setLineDash(i % 2 === 0 ? [8, 8] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting satellites
      const angle = t * (0.6 + i * 0.18) * (i % 2 === 0 ? -1 : 1);
      const sx = cx + Math.cos(angle) * r;
      const sy = cy + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + pulseEnergy * 2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#00d4ff' : '#c8ff00';
      ctx.fill();
    }
  }

  function drawKineticMatrix(t) {
    const cols = Math.max(10, Math.floor(width / 38));
    const rows = Math.max(6, Math.floor(height / 38));
    const gapX = width / (cols + 1);
    const gapY = height / (rows + 1);
    const px = pointer.x * width;
    const py = pointer.y * height;

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const x = c * gapX;
        const y = r * gapY;
        const dist = Math.hypot(x - px, y - py);
        const influence = Math.max(0, 1 - dist / 180);
        const angle = Math.sin(c * 0.4 + r * 0.3 + t * 2) * Math.PI + influence * 1.4;
        const len = 7 + influence * 11 + pulseEnergy * 8;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.lineTo(len * 0.5, 0);
        ctx.strokeStyle = influence > 0.25
          ? '#c8ff00'
          : ((r + c) % 3 === 0 ? 'rgba(0, 212, 255, 0.45)' : 'rgba(255, 255, 255, 0.2)');
        ctx.lineWidth = 1.6 + influence * 1.4;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function render() {
    if (!width || !height) resize();
    ctx.clearRect(0, 0, width, height);

    // Subtle background radial glow
    const grad = ctx.createRadialGradient(
      pointer.x * width,
      pointer.y * height,
      10,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.7
    );
    grad.addColorStop(0, 'rgba(200, 255, 0, 0.08)');
    grad.addColorStop(0.5, 'rgba(0, 212, 255, 0.04)');
    grad.addColorStop(1, 'rgba(10, 10, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (mode === 'wave') drawWaveMesh(time);
    else if (mode === 'orbital') drawOrbitalPulse(time);
    else drawKineticMatrix(time);

    pulseEnergy *= 0.94;
  }

  function loop() {
    if (!isVisible || prefersReducedMotion) return;
    time += 0.016;
    render();
    rafId = requestAnimationFrame(loop);
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-motion-mode') || 'wave';
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (modeLabel && labels[mode]) {
        modeLabel.textContent = labels[mode];
      }
      pulseEnergy = 0.8;
      render();
    });
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / Math.max(1, rect.width);
    pointer.y = (e.clientY - rect.top) / Math.max(1, rect.height);
    pointer.active = true;
  }, { passive: true });

  canvas.addEventListener('mouseleave', () => {
    pointer.active = false;
  });

  canvas.addEventListener('click', () => {
    pulseEnergy = 1;
    if (prefersReducedMotion) render();
  });

  const visObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !prefersReducedMotion && !rafId) {
        rafId = requestAnimationFrame(loop);
      } else if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });
  }, { threshold: 0.05 });

  visObserver.observe(canvas);

  window.addEventListener('resize', () => {
    resize();
    render();
  });

  resize();
  render();
  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(loop);
  }
})();
