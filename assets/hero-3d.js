// Lightweight interactive Canvas 3D engine for Meridian Cloud Defense (zero external 3D libs).
// Supports initial mode override via canvas attribute data-initial-mode="m365|gws|hitl".
(function initHero3D() {
  function boot() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const titleEl = document.getElementById('hero-3d-title');
    const blockedEl = document.getElementById('hero-3d-blocked');
    const coverageEl = document.getElementById('hero-3d-coverage');
    const simBtn = document.getElementById('hero-3d-simulate');
    const pauseBtn = document.getElementById('hero-3d-pause');
    const zoomInBtn = document.getElementById('hero-3d-zoom-in');
    const zoomOutBtn = document.getElementById('hero-3d-zoom-out');
    const modeBtns = document.querySelectorAll('.hero-mode-btn');

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, dpr = 1;
    let heroMode = canvas.dataset.initialMode || 'm365';
    let running = !prefersReducedMotion;
    let rotY = 0.5, rotX = 0.28, zoom = 1.0, autoSpin = 0.0038;
    let dragging = false, lastX = 0, lastY = 0;
    let time = 0, blocked = 0;

    const COLORS = {
      m365: { primary: '#34d399', accent: '#22d3ee', bgGlow: 'rgba(16,185,129,0.16)' },
      gws:  { primary: '#22d3ee', accent: '#34d399', bgGlow: 'rgba(6,182,212,0.16)' },
      hitl: { primary: '#34d399', accent: '#f59e0b', bgGlow: 'rgba(245,158,11,0.13)' },
    };

    const LABELS = {
      m365: [
        'Entra ID','Exchange','SharePoint','Teams','OneDrive','Cond. Access',
        'FIDO / MFA','DMARC','SPF / DKIM','OAuth Gate','Huntress ITDR','CIPP Drift',
        'Inbox Rules','Risky Users','GDAP','Secure Score','SAT','Insurer Audit'
      ],
      gws: [
        'Google Admin','Gmail','Drive DLP','Calendar','Meet','Context-Aware',
        '2SV / Passkey','DMARC','SPF / DKIM','OAuth Allow','Huntress ITDR','Audit Logs',
        'Mail Routing','Login Risk','Super Admin','Sharing Lock','SAT','Insurer Audit'
      ],
    };

    const THREATS = {
      m365: ['BEC Rule','Token Theft','Wire Spoof','Legacy Auth'],
      gws:  ['OAuth Abuse','Drive Leak','Gmail Spoof','2SV Fatigue'],
    };

    function buildGlobeNodes(labels) {
      const golden = Math.PI * (3 - Math.sqrt(5));
      return labels.map((label, i) => {
        const y = 1 - (i / (labels.length - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = golden * i;
        return { x: Math.cos(theta) * r, y: y * 0.92, z: Math.sin(theta) * r, label, pulse: i * 0.7 };
      });
    }

    let globeNodes = buildGlobeNodes(LABELS.m365);
    let globeLinks = [];
    function computeLinks() {
      globeLinks = [];
      for (let i = 0; i < globeNodes.length; i++) {
        for (let j = i + 1; j < globeNodes.length; j++) {
          const dx = globeNodes[i].x - globeNodes[j].x;
          const dy = globeNodes[i].y - globeNodes[j].y;
          const dz = globeNodes[i].z - globeNodes[j].z;
          if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 0.88) globeLinks.push([i, j]);
        }
      }
    }

    const hitlNodes = [
      { x: -1.32, y:  0.00, z:  0.00, r: 6.5, role: 'sensor', label: 'Huntress / Alert' },
      { x: -0.66, y:  0.00, z:  0.14, r: 6.0, role: 'sensor', label: 'n8n HMAC' },
      { x: -0.05, y: -0.56, z: -0.26, r: 4.5, role: 'read', label: 'Sign-Ins (RO)' },
      { x: -0.05, y: -0.19, z:  0.32, r: 4.5, role: 'read', label: 'Mail Rules (RO)' },
      { x: -0.05, y:  0.19, z: -0.32, r: 4.5, role: 'read', label: 'OAuth (RO)' },
      { x: -0.05, y:  0.56, z:  0.26, r: 4.5, role: 'read', label: 'Risky Users (RO)' },
      { x:  0.64, y:  0.00, z:  0.00, r: 8.5, role: 'gate', label: '1-Click HITL Gate' },
      { x:  1.32, y: -0.28, z:  0.12, r: 5.5, role: 'action', label: 'Revoke Session' },
      { x:  1.32, y:  0.28, z: -0.12, r: 5.5, role: 'action', label: 'PSA Audit Log' },
    ];
    const hitlEdges = [[0,1],[1,2],[1,3],[1,4],[1,5],[2,6],[3,6],[4,6],[5,6],[6,7],[6,8]];

    let threats = [];
    let ripples = [];
    function spawnThreat() {
      const a = Math.random() * Math.PI * 2;
      const e = (Math.random() - 0.5) * 1.2;
      const dist = 2.05;
      const isThreat = Math.random() > 0.25;
      const list = THREATS[heroMode === 'gws' ? 'gws' : 'm365'];
      threats.push({
        sx: Math.cos(a) * Math.cos(e) * dist,
        sy: Math.sin(e) * dist * 0.82,
        sz: Math.sin(a) * Math.cos(e) * dist,
        t: 0,
        speed: 0.015 + Math.random() * 0.011,
        type: isThreat ? 'threat' : 'ok',
        label: isThreat ? list[Math.floor(Math.random() * list.length)] : 'MFA OK',
      });
    }

    function rgba(hex, alpha) {
      const h = hex.replace('#', '');
      const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(10, rect.width);
      height = Math.max(10, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function rotate3D(x, y, z) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      return { x: x1, y: y * cx - z1 * sx, z: y * sx + z1 * cx };
    }

    function project(p) {
      const fov = Math.min(width, height) * 1.25 * zoom;
      const scale = fov / (4.1 - p.z);
      return { x: width * 0.5 + p.x * scale, y: height * 0.5 + p.y * scale, z: p.z };
    }

    function drawBG() {
      const pal = COLORS[heroMode];
      ctx.fillStyle = '#070F1C';
      ctx.fillRect(0, 0, width, height);
      const grad = ctx.createRadialGradient(width * 0.5, height * 0.5, 10, width * 0.5, height * 0.5, Math.max(width, height) * 0.55);
      grad.addColorStop(0, pal.bgGlow);
      grad.addColorStop(1, 'rgba(7,15,28,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      const step = 28;
      for (let gx = (width % step) / 2; gx < width; gx += step) {
        for (let gy = (height % step) / 2; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }
    }

    function drawGlobe() {
      const pal = COLORS[heroMode];
      ctx.lineWidth = 0.85;
      for (let m = 0; m < 8; m++) {
        const lon = (m / 8) * Math.PI;
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const lat = (s / 40) * Math.PI * 2;
          const p = project(rotate3D(Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)));
          if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(pal.primary, 0.18);
        ctx.stroke();
      }
      for (let l = -2; l <= 2; l++) {
        const lat = l * 0.42;
        const rr = Math.cos(lat), yy = Math.sin(lat);
        ctx.beginPath();
        for (let s = 0; s <= 44; s++) {
          const a = (s / 44) * Math.PI * 2;
          const p = project(rotate3D(Math.cos(a) * rr, yy, Math.sin(a) * rr));
          if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(pal.primary, l === 0 ? 0.38 : 0.14);
        ctx.stroke();
      }

      ctx.beginPath();
      for (let s = 0; s <= 64; s++) {
        const a = (s / 64) * Math.PI * 2 + time * 0.45;
        const p = project(rotate3D(Math.cos(a) * 1.28, Math.sin(a) * 0.28, Math.sin(a) * 1.24));
        if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(pal.accent, 0.55);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      const projNodes = globeNodes.map(n => ({ n, r: rotate3D(n.x, n.y, n.z) })).map(o => ({ ...o, p: project(o.r) }));
      ctx.lineWidth = 1;
      for (const [i, j] of globeLinks) {
        const a = projNodes[i], b = projNodes[j];
        const alpha = Math.max(0.08, Math.min(0.55, ((a.r.z + b.r.z) * 0.5 + 1.1) * 0.25));
        ctx.strokeStyle = rgba(pal.primary, alpha);
        ctx.beginPath();
        ctx.moveTo(a.p.x, a.p.y);
        ctx.lineTo(b.p.x, b.p.y);
        ctx.stroke();
      }

      for (let i = threats.length - 1; i >= 0; i--) {
        const th = threats[i];
        const target = th.type === 'threat' ? 1.12 : 0.98;
        const mag = Math.sqrt(th.sx * th.sx + th.sy * th.sy + th.sz * th.sz);
        const cd = mag + (target - mag) * th.t;
        const td = mag + (target - mag) * Math.max(0, th.t - 0.24);
        const head = project(rotate3D(th.sx / mag * cd, th.sy / mag * cd, th.sz / mag * cd));
        const tail = project(rotate3D(th.sx / mag * td, th.sy / mag * td, th.sz / mag * td));
        const col = th.type === 'threat' ? '#fb7185' : '#34d399';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (th.type === 'threat' && th.t > 0.22 && th.t < 0.92) {
          ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = '#fda4af';
          ctx.fillText(th.label, head.x + 6, head.y - 4);
        }
        if (running) th.t += th.speed;
        if (th.t >= 1) {
          ripples.push({ x: th.sx / mag * target, y: th.sy / mag * target, z: th.sz / mag * target, life: 1.0, col });
          if (th.type === 'threat') {
            blocked++;
            if (blockedEl) blockedEl.textContent = String(blocked);
          }
          threats.splice(i, 1);
          if (threats.length < 4) spawnThreat();
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const p = project(rotate3D(rp.x, rp.y, rp.z));
        ctx.strokeStyle = rgba(rp.col, rp.life * 0.85);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1 - rp.life) * 28 + 4, 0, Math.PI * 2);
        ctx.stroke();
        if (running) rp.life -= 0.032;
        if (rp.life <= 0) ripples.splice(i, 1);
      }

      projNodes.sort((a, b) => a.r.z - b.r.z);
      for (const o of projNodes) {
        const front = (o.r.z + 1) * 0.5;
        const size = 2.4 + front * 2.8;
        ctx.fillStyle = rgba(pal.primary, 0.22 + (Math.sin(time * 2.5 + o.n.pulse) * 0.5 + 0.5) * 0.16);
        ctx.beginPath();
        ctx.arc(o.p.x, o.p.y, size + 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = o.r.z > 0.25 ? pal.accent : pal.primary;
        ctx.beginPath();
        ctx.arc(o.p.x, o.p.y, size, 0, Math.PI * 2);
        ctx.fill();

        if (o.r.z > 0.36) {
          ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = `rgba(226,232,240,${0.4 + front * 0.55})`;
          ctx.fillText(o.n.label, o.p.x + size + 5, o.p.y + 3.5);
        }
      }
    }

    function drawHITL() {
      const proj = hitlNodes.map(n => ({ n, r: rotate3D(n.x, n.y, n.z) })).map(o => ({ ...o, p: project(o.r) }));
      for (let i = 0; i < hitlEdges.length; i++) {
        const [aIdx, bIdx] = hitlEdges[i];
        const a = proj[aIdx], b = proj[bIdx];
        const isGate = aIdx === 6 || bIdx === 6;
        ctx.strokeStyle = isGate ? 'rgba(245,158,11,0.58)' : 'rgba(52,211,153,0.35)';
        ctx.lineWidth = isGate ? 1.6 : 1.1;
        ctx.beginPath();
        ctx.moveTo(a.p.x, a.p.y);
        ctx.lineTo(b.p.x, b.p.y);
        ctx.stroke();

        const t = (time * 0.42 + i * 0.14) % 1;
        ctx.fillStyle = aIdx === 0 ? '#fb7185' : (aIdx >= 6 ? '#34d399' : '#22d3ee');
        ctx.beginPath();
        ctx.arc(a.p.x + (b.p.x - a.p.x) * t, a.p.y + (b.p.y - a.p.y) * t, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      const gateP = proj[6].p;
      const pulse = (time * 0.7) % 1;
      ctx.strokeStyle = `rgba(245,158,11,${(1 - pulse) * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(gateP.x, gateP.y, 13 + pulse * 30, 0, Math.PI * 2);
      ctx.stroke();

      const sorted = [...proj].sort((a, b) => a.r.z - b.r.z);
      for (const o of sorted) {
        const col = o.n.role === 'gate' ? '#f59e0b' : (o.n.role === 'action' ? '#34d399' : (o.n.role === 'sensor' ? '#fb7185' : '#22d3ee'));
        ctx.fillStyle = rgba(col, 0.25);
        ctx.beginPath();
        ctx.arc(o.p.x, o.p.y, o.n.r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(o.p.x, o.p.y, o.n.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = o.n.role === 'gate' ? '600 11px ui-monospace, SFMono-Regular, Menlo, monospace' : '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#e2e8f0';
        if (o.n.role === 'sensor') {
          ctx.textAlign = 'center';
          const yOff = o.n.label.includes('n8n') ? 19 : -13;
          ctx.fillText(o.n.label, o.p.x, o.p.y + yOff);
          ctx.textAlign = 'left';
        } else {
          ctx.fillText(o.n.label, o.p.x + o.n.r + 6, o.p.y + 4);
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        ctx.strokeStyle = rgba('#f59e0b', rp.life);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(gateP.x, gateP.y, (1 - rp.life) * 110 + 14, 0, Math.PI * 2);
        ctx.stroke();
        if (running) rp.life -= 0.025;
        if (rp.life <= 0) ripples.splice(i, 1);
      }
    }

    function frame() {
      if (running) {
        time += 0.024;
        if (!dragging) rotY += autoSpin;
      }
      drawBG();
      if (heroMode === 'hitl') drawHITL();
      else drawGlobe();
      requestAnimationFrame(frame);
    }

    function setMode(next) {
      heroMode = next;
      ripples = [];
      if (next === 'm365') {
        globeNodes = buildGlobeNodes(LABELS.m365);
        computeLinks();
        if (titleEl) titleEl.textContent = 'Entra ID & M365 Perimeter';
        if (coverageEl) coverageEl.textContent = '18 M365';
        autoSpin = 0.0038;
      } else if (next === 'gws') {
        globeNodes = buildGlobeNodes(LABELS.gws);
        computeLinks();
        if (titleEl) titleEl.textContent = 'Google Workspace Perimeter';
        if (coverageEl) coverageEl.textContent = '18 GWS';
        autoSpin = 0.0038;
      } else {
        rotY = 0.2; rotX = 0.1; autoSpin = 0.0016;
        if (titleEl) titleEl.textContent = 'Agent 1: ITDR + 1-Click HITL';
        if (coverageEl) coverageEl.textContent = '12 n8n Nodes';
      }
      modeBtns.forEach((btn) => {
        const active = btn.dataset.heroMode === next;
        btn.classList.remove('bg-emerald-500', 'bg-cyan-400', 'bg-amber-400', 'bg-brand-emerald', 'bg-brand-slate', 'bg-amber-600', 'text-navy-950', 'text-white', 'shadow', 'text-slate-300', 'hover:bg-navy-800', 'hover:bg-white/5', 'hover:text-white');
        if (active) {
          btn.classList.add(next === 'gws' ? 'bg-brand-slate' : (next === 'hitl' ? 'bg-amber-600' : 'bg-brand-emerald'), 'text-white', 'shadow');
        } else {
          btn.classList.add('text-slate-300', 'hover:bg-white/5', 'hover:text-white');
        }
      });
    }

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.009;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + (e.clientY - lastY) * 0.009));
      lastX = e.clientX; lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    modeBtns.forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.heroMode)));
    if (simBtn) {
      simBtn.addEventListener('click', () => {
        if (heroMode === 'hitl') {
          blocked++;
          if (blockedEl) blockedEl.textContent = String(blocked);
          ripples.push({ x: 0, y: 0, z: 0, life: 1.0, col: '#f59e0b' });
        } else {
          for (let i = 0; i < 4; i++) spawnThreat();
        }
      });
    }
    if (pauseBtn) {
      pauseBtn.textContent = running ? 'Pause' : 'Play';
      pauseBtn.addEventListener('click', () => {
        running = !running;
        pauseBtn.textContent = running ? 'Pause' : 'Play';
      });
    }
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => { zoom = Math.min(1.45, zoom + 0.14); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => { zoom = Math.max(0.72, zoom - 0.14); });

    window.addEventListener('resize', resize);
    setMode(heroMode);
    for (let i = 0; i < 3; i++) spawnThreat();
    resize();
    frame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
