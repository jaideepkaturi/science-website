// Signature interactive element: fracture network canvas.
// Shows a depleted wellbore; on reveal/scroll, proppant packs re-pressurize and flow paths reignite.
(function () {
  const canvases = document.querySelectorAll('canvas.fracture-canvas');
  if (!canvases.length) return;

  canvases.forEach(initFracture);

  function initFracture(canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, dpr;
    let fractures = [];
    let proppants = [];
    let particles = [];
    let t0 = performance.now();
    let rejuv = 0; // 0 = depleted, 1 = rejuvenated
    let targetRejuv = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function build() {
      fractures = [];
      proppants = [];

      // Horizontal wellbore runs across the canvas ~60% height
      const wellY = H * 0.58;
      const wellStartX = W * 0.05;
      const wellEndX = W * 0.95;

      // Perforation clusters along the wellbore
      const clusters = 9;
      for (let i = 0; i < clusters; i++) {
        const x = wellStartX + (wellEndX - wellStartX) * ((i + 0.5) / clusters);
        // Each cluster has primary + branching fractures (upper and lower halves)
        for (let b = 0; b < 5; b++) {
          const angleBase = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
          const angle = angleBase + (b - 2) * 0.12;
          const length = 80 + Math.random() * 180;
          const f = makeFracture(x, wellY, angle, length, 0);
          fractures.push(f);
          collectBranches(f, fractures, 0);
        }
        // Downward fractures
        for (let b = 0; b < 3; b++) {
          const angleBase = Math.PI / 2 + (Math.random() - 0.5) * 0.8;
          const angle = angleBase + (b - 1) * 0.15;
          const length = 60 + Math.random() * 120;
          const f = makeFracture(x, wellY, angle, length, 0);
          fractures.push(f);
          collectBranches(f, fractures, 0);
        }
      }

      // Proppant dots along all fractures
      fractures.forEach(f => {
        const steps = Math.max(4, Math.floor(f.length / 14));
        for (let i = 1; i < steps; i++) {
          const p = pointOn(f, i / steps);
          proppants.push({ x: p.x, y: p.y, r: 0.7 + Math.random() * 1.2, seed: Math.random(), frac: f });
        }
      });
    }

    function makeFracture(x, y, angle, length, depth) {
      // Segmented path with slight waviness
      const segs = Math.max(4, Math.floor(length / 16));
      const pts = [{ x, y }];
      let cx = x, cy = y, a = angle;
      for (let i = 0; i < segs; i++) {
        a += (Math.random() - 0.5) * 0.25;
        const step = length / segs;
        cx += Math.cos(a) * step;
        cy += Math.sin(a) * step;
        pts.push({ x: cx, y: cy });
      }
      return { pts, length, depth, branches: [], startOffset: Math.random() * 0.3 };
    }

    function collectBranches(f, out, depth) {
      if (depth > 1) return;
      // Add 1-2 branches
      const count = depth === 0 ? 1 + Math.floor(Math.random() * 2) : (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const t = 0.4 + Math.random() * 0.5;
        const idx = Math.floor(f.pts.length * t);
        const p = f.pts[idx];
        const next = f.pts[Math.min(idx + 1, f.pts.length - 1)];
        const baseAngle = Math.atan2(next.y - p.y, next.x - p.x);
        const branchAngle = baseAngle + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6);
        const branchLen = f.length * (0.35 + Math.random() * 0.3);
        const b = makeFracture(p.x, p.y, branchAngle, branchLen, depth + 1);
        f.branches.push(b);
        out.push(b);
        collectBranches(b, out, depth + 1);
      }
    }

    function pointOn(f, t) {
      const idx = t * (f.pts.length - 1);
      const i = Math.floor(idx);
      const frac = idx - i;
      const a = f.pts[i], b = f.pts[Math.min(i + 1, f.pts.length - 1)];
      return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
    }

    function getVar(name, fallback) {
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      // Ease toward targetRejuv
      rejuv += (targetRejuv - rejuv) * 0.04;

      const bg = getVar('--bg', '#14120f');
      const line = getVar('--line', '#2a2824');
      const fg = getVar('--fg', '#e8e3d8');
      const fgMuted = getVar('--fg-muted', '#8a857b');
      const accent = getVar('--accent', '#b85a2b');

      ctx.clearRect(0, 0, W, H);

      // Subtle stratigraphic layers (geological banding)
      for (let i = 0; i < 6; i++) {
        const y = (H / 6) * i;
        ctx.strokeStyle = hexWithAlpha(line, 0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y + (i % 2) * 3);
        ctx.lineTo(W, y + (i % 2) * 6);
        ctx.stroke();
      }

      // Wellbore (horizontal lateral)
      const wellY = H * 0.58;
      ctx.strokeStyle = fgMuted;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, wellY);
      ctx.bezierCurveTo(W * 0.02, wellY, W * 0.04, wellY - 40, W * 0.05, wellY);
      ctx.lineTo(W * 0.95, wellY);
      ctx.stroke();

      // Well "heel" tick marks
      ctx.strokeStyle = hexWithAlpha(fgMuted, 0.6);
      ctx.lineWidth = 1;
      for (let i = 0; i < 20; i++) {
        const x = W * 0.05 + (W * 0.9) * (i / 20);
        ctx.beginPath();
        ctx.moveTo(x, wellY - 4);
        ctx.lineTo(x, wellY + 4);
        ctx.stroke();
      }

      // Draw fractures — base (depleted) always dim, then accent overlay grows with rejuv
      fractures.forEach((f) => {
        // Base (depleted) stroke
        ctx.strokeStyle = hexWithAlpha(fgMuted, 0.25 + f.depth * -0.08);
        ctx.lineWidth = f.depth === 0 ? 1.2 : 0.7;
        drawPolyline(ctx, f.pts, 1);

        // Rejuvenated overlay (animated growth)
        const growth = Math.max(0, Math.min(1, (rejuv - f.startOffset) / 0.7));
        if (growth > 0) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = f.depth === 0 ? 1.6 : 0.9;
          ctx.globalAlpha = 0.85 * growth;
          drawPolyline(ctx, f.pts, growth);
          ctx.globalAlpha = 1;

          // Glow
          ctx.strokeStyle = hexWithAlpha(accent, 0.15 * growth);
          ctx.lineWidth = f.depth === 0 ? 5 : 3;
          drawPolyline(ctx, f.pts, growth);
        }
      });

      // Proppant dots
      proppants.forEach(p => {
        const growth = Math.max(0, Math.min(1, (rejuv - p.frac.startOffset - 0.1) / 0.6));
        if (growth <= 0) {
          ctx.fillStyle = hexWithAlpha(fgMuted, 0.25);
        } else {
          const pulse = 0.8 + 0.2 * Math.sin(t * 2 + p.seed * 10);
          ctx.fillStyle = hexWithAlpha(accent, 0.6 * growth * pulse + 0.1);
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Flowing particles along main fractures (only when rejuvenated)
      if (rejuv > 0.5) {
        if (Math.random() < 0.3 && particles.length < 60) {
          const mains = fractures.filter(f => f.depth === 0);
          const f = mains[Math.floor(Math.random() * mains.length)];
          if (f) particles.push({ f, t: 0, speed: 0.004 + Math.random() * 0.004, life: 1 });
        }
        particles.forEach(p => {
          p.t += p.speed;
          p.life = 1 - p.t;
          const pt = pointOn(p.f, Math.min(p.t, 1));
          ctx.fillStyle = hexWithAlpha(accent, 0.9 * p.life * (rejuv - 0.4));
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
        particles = particles.filter(p => p.t < 1);
      }

      // Labels (static technical annotations)
      drawAnnotations(ctx, fg, fgMuted, accent, rejuv);

      requestAnimationFrame(draw);
    }

    function drawPolyline(ctx, pts, growthT) {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      const last = Math.max(1, Math.floor((pts.length - 1) * growthT));
      for (let i = 1; i <= last; i++) ctx.lineTo(pts[i].x, pts[i].y);
      if (growthT < 1 && last < pts.length - 1) {
        const frac = (pts.length - 1) * growthT - last;
        const a = pts[last], b = pts[last + 1];
        ctx.lineTo(a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac);
      }
      ctx.stroke();
    }

    function drawAnnotations(ctx, fg, fgMuted, accent, rejuv) {
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = fgMuted;

      // Depth markers left side
      ctx.textAlign = 'left';
      ctx.fillText('TVD  8,240 FT', 12, 20);
      ctx.fillText('MD   14,680 FT', 12, 36);
      ctx.fillText('FM   WOLFCAMP A', 12, 52);

      // Right side readout
      ctx.textAlign = 'right';
      ctx.fillText('LATERAL  ◆  9,200 FT', W - 12, 20);
      const stateLabel = rejuv > 0.8 ? 'REJUVENATED' : rejuv > 0.3 ? 'RE-PRESSURIZING' : 'DEPLETED';
      ctx.fillStyle = rejuv > 0.5 ? accent : fgMuted;
      ctx.fillText('STATE  ◆  ' + stateLabel, W - 12, 36);
      ctx.fillStyle = fgMuted;
      ctx.fillText('CLUSTERS  ◆  09', W - 12, 52);

      // Bottom scale bar
      ctx.textAlign = 'center';
      ctx.strokeStyle = fgMuted;
      ctx.lineWidth = 1;
      const scaleX0 = W * 0.42, scaleX1 = W * 0.58, scaleY = H - 24;
      ctx.beginPath();
      ctx.moveTo(scaleX0, scaleY); ctx.lineTo(scaleX1, scaleY);
      ctx.moveTo(scaleX0, scaleY - 4); ctx.lineTo(scaleX0, scaleY + 4);
      ctx.moveTo(scaleX1, scaleY - 4); ctx.lineTo(scaleX1, scaleY + 4);
      ctx.stroke();
      ctx.fillText('500 FT', (scaleX0 + scaleX1) / 2, scaleY - 8);
    }

    function hexWithAlpha(hex, a) {
      const h = hex.replace('#', '');
      const r = parseInt(h.substring(0, 2), 16);
      const g = parseInt(h.substring(2, 4), 16);
      const b = parseInt(h.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);

    // Trigger rejuvenation on intersection
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          setTimeout(() => { targetRejuv = 1; }, 400);
        }
      });
    }, { threshold: 0.3 });
    io.observe(canvas);

    // Also listen for manual replay buttons
    canvas.addEventListener('click', () => {
      targetRejuv = 0;
      rejuv = 0;
      setTimeout(() => { targetRejuv = 1; }, 100);
    });

    // Scrubber
    const scrubber = canvas.parentElement.querySelector('[data-scrub]');
    if (scrubber) {
      scrubber.addEventListener('input', (e) => {
        targetRejuv = parseFloat(e.target.value);
        rejuv = targetRejuv;
      });
    }
  }
})();
