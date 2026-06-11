/* =========================================================
   RideFlow — Smart Travels & Shared Rides
   main.js — All interactive logic
   ========================================================= */

'use strict';

// ── Global state ────────────────────────────────────────
let bookingStep = 1;
let selectedRideType = 'share';
let mapAnimFrame = null;
let aiAnimFrame  = null;
let ecoAnimFrame = null;
let liveEtaInterval = null;
let liveFeedInterval = null;
let tripFillInterval = null;
let carPos = 0;

// ── Navbar scroll ────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Hamburger ────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

// ── Smooth scroll ────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) { e.preventDefault(); window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' }); }
  });
});

// ── Scroll reveal ─────────────────────────────────────────
const revealEls = document.querySelectorAll('.feature-card,.step,.impact-card,.testimonial-card,.pricing-card,.section-header');
revealEls.forEach(el => el.classList.add('reveal'));
new IntersectionObserver((entries) => {
  entries.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('visible'), i * 60); } });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }).observe
// above won't work with single observe, iterate:
;(function(){
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) { setTimeout(() => e.target.classList.add('visible'), i * 60); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => obs.observe(el));
})();

// ── Impact bars ───────────────────────────────────────────
new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.querySelectorAll('.impact-fill').forEach(b => b.classList.add('animated'));
  });
}, { threshold: 0.3 }).observe(document.getElementById('stats') || document.body);

// ── Count-up ──────────────────────────────────────────────
function animateCountUp(el) {
  const target = parseFloat(el.dataset.target), isFloat = target % 1 !== 0;
  const start  = performance.now(), dur = 1800;
  function upd(now) {
    const p = Math.min((now - start) / dur, 1);
    const v = target * (1 - Math.pow(1 - p, 3));
    el.textContent = isFloat ? v.toFixed(1) : Math.floor(v);
    if (p < 1) requestAnimationFrame(upd);
    else el.textContent = isFloat ? target.toFixed(1) : target;
  }
  requestAnimationFrame(upd);
}
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('.count-up,.stat-num').forEach(animateCountUp); countObs.unobserve(e.target); } });
}, { threshold: 0.3 });
['.impact-grid', '.hero-stats'].forEach(s => { const el = document.querySelector(s); if (el) countObs.observe(el); });

// ── Testimonials slider ───────────────────────────────────
let curSlide = 0;
const dots   = document.querySelectorAll('.testi-dot');
dots.forEach(d => d.addEventListener('click', () => goSlide(parseInt(d.dataset.index))));
function goSlide(i) {
  curSlide = i;
  dots.forEach((d, j) => d.classList.toggle('active', j === i));
}
setInterval(() => goSlide((curSlide + 1) % 4), 5000);

// ── Pricing toggle ────────────────────────────────────────
const pricingToggle = document.getElementById('pricing-toggle');
let isYearly = false;
pricingToggle?.addEventListener('click', () => {
  isYearly = !isYearly;
  pricingToggle.setAttribute('aria-checked', isYearly);
  document.getElementById('label-monthly')?.classList.toggle('active', !isYearly);
  document.getElementById('label-yearly')?.classList.toggle('active', isYearly);
  document.querySelectorAll('.price-amount').forEach(el => {
    el.style.opacity = '0'; el.style.transform = 'scale(0.8)';
    setTimeout(() => { el.textContent = isYearly ? el.dataset.yearly : el.dataset.monthly; el.style.opacity = ''; el.style.transform = ''; el.style.transition = 'opacity 0.25s,transform 0.25s'; }, 150);
  });
});

// ── Mouse parallax (hero orbs) ────────────────────────────
document.addEventListener('mousemove', e => {
  const x = (e.clientX / innerWidth  - 0.5) * 20;
  const y = (e.clientY / innerHeight - 0.5) * 20;
  document.querySelectorAll('.hero-orb').forEach((orb, i) => {
    orb.style.transform = `translate(${x*(i+1)*0.4}px,${y*(i+1)*0.4}px)`;
  });
}, { passive: true });

// ── Float card hover ──────────────────────────────────────
document.querySelectorAll('.float-card').forEach(c => {
  c.addEventListener('mouseenter', () => { c.style.transform = 'scale(1.04)'; c.style.borderColor = 'rgba(124,58,237,0.4)'; });
  c.addEventListener('mouseleave', () => { c.style.transform = ''; c.style.borderColor = ''; });
});

// ── Ripple effect ─────────────────────────────────────────
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `@keyframes rippleAnim{to{transform:translate(-50%,-50%)scale(80);opacity:0}}`;
document.head.appendChild(rippleStyle);
function addRipple(btn) {
  btn.style.overflow = 'hidden'; btn.style.position = 'relative';
  btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    const rip = document.createElement('span');
    Object.assign(rip.style, { position:'absolute', borderRadius:'50%', pointerEvents:'none', width:'4px', height:'4px', background:'rgba(255,255,255,0.4)', left:`${e.clientX-r.left}px`, top:`${e.clientY-r.top}px`, transform:'translate(-50%,-50%)scale(0)', animation:'rippleAnim 0.6s ease-out forwards' });
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 700);
  });
}
document.querySelectorAll('.btn-hero-primary,.btn-primary,.btn-plan-primary,.btn-booking-next,.btn-demo-action').forEach(addRipple);

// ── Toast ─────────────────────────────────────────────────
function showToast(msg, duration = 3000) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// =========================================================
// MODAL SYSTEM
// =========================================================
function openModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('hidden');
  m.classList.add('fade-in');
  document.body.style.overflow = 'hidden';
  if (id === 'booking-modal')  initBooking();
  if (id === 'modal-ai')       setTimeout(runAIDemo, 400);
  if (id === 'modal-eco')      setTimeout(runEcoDemo, 400);
  if (id === 'modal-safety')   initSafety();
  if (id === 'modal-savings')  updateCalculator();
  if (id === 'modal-schedule') initCalendar();
  if (id === 'modal-live')     initLiveIntelligence();
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('fade-in');
  document.body.style.overflow = '';
  // Stop animations
  if (mapAnimFrame) { cancelAnimationFrame(mapAnimFrame); mapAnimFrame = null; }
  if (aiAnimFrame)  { cancelAnimationFrame(aiAnimFrame);  aiAnimFrame = null; }
  if (ecoAnimFrame) { cancelAnimationFrame(ecoAnimFrame); ecoAnimFrame = null; }
  if (liveEtaInterval) { clearInterval(liveEtaInterval); liveEtaInterval = null; }
  if (liveFeedInterval) { clearInterval(liveFeedInterval); liveFeedInterval = null; }
  if (tripFillInterval) { clearInterval(tripFillInterval); tripFillInterval = null; }
}

// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModal(m.id); });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(m => closeModal(m.id));
});

// =========================================================
// BOOKING FLOW
// =========================================================
function initBooking() {
  bookingStep = 1;
  goBookingPanel(1);
  updateStepBar(1);
  document.getElementById('from-input').value = '';
  document.getElementById('to-input').value = '';
  document.getElementById('btn-next-1').disabled = true;
  carPos = 0;
}

function goBookingPanel(n) {
  document.querySelectorAll('.booking-panel').forEach(p => p.classList.remove('active'));
  const p = document.getElementById(`bp-${n}`);
  if (p) p.classList.add('active');
  bookingStep = n;
  updateStepBar(n);
  if (n === 3) startMatching();
  if (n === 5) { setTimeout(initMapCanvas, 100); startTripTracking(); }
}

function bookingNextStep(n) { goBookingPanel(n); }

function updateStepBar(active) {
  document.querySelectorAll('.sb-step').forEach((s, i) => {
    const num = i + 1;
    s.classList.remove('active', 'done');
    if (num === active) s.classList.add('active');
    else if (num < active) s.classList.add('done');
  });
  document.querySelectorAll('.sb-line').forEach((l, i) => {
    l.classList.toggle('done', i + 1 < active);
  });
}

// Location autocomplete
const PLACES = [
  { icon: '🏠', label: 'Home — Koramangala' },
  { icon: '🏢', label: 'Office — MG Road' },
  { icon: '✈️', label: 'Bangalore International Airport' },
  { icon: '🚇', label: 'Indiranagar Metro Station' },
  { icon: '🛍️', label: 'Phoenix MarketCity Mall' },
  { icon: '🏥', label: 'Manipal Hospital' },
  { icon: '🌳', label: 'Cubbon Park' },
  { icon: '🎓', label: 'Indian Institute of Science' },
  { icon: '🏨', label: 'Taj West End Hotel' },
  { icon: '🏋️', label: 'Cult.fit Gym — HSR Layout' },
];

function setupLocInput(inputId, sugId) {
  const input = document.getElementById(inputId);
  const sug   = document.getElementById(sugId);
  if (!input || !sug) return;
  input.addEventListener('input', () => {
    const val = input.value.trim().toLowerCase();
    sug.innerHTML = '';
    if (!val) { checkBookingReady(); return; }
    const matches = PLACES.filter(p => p.label.toLowerCase().includes(val)).slice(0, 5);
    matches.forEach(p => {
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.innerHTML = `<span class="sug-icon">${p.icon}</span>${p.label}`;
      item.addEventListener('mousedown', () => {
        input.value = p.label;
        sug.innerHTML = '';
        checkBookingReady();
      });
      sug.appendChild(item);
    });
    checkBookingReady();
  });
  input.addEventListener('blur', () => setTimeout(() => { sug.innerHTML = ''; }, 200));
}

setupLocInput('from-input', 'from-suggestions');
setupLocInput('to-input',   'to-suggestions');

function checkBookingReady() {
  const from = document.getElementById('from-input').value.trim();
  const to   = document.getElementById('to-input').value.trim();
  const btn  = document.getElementById('btn-next-1');
  if (btn) btn.disabled = !(from && to);
}

// Quick destination buttons
document.querySelectorAll('.qdest-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const dest = btn.dataset.dest, val = btn.dataset.val;
    const el = document.getElementById(dest === 'to' ? 'to-input' : 'from-input');
    if (el) { el.value = val; checkBookingReady(); }
  });
});

// Ride type selection
function selectRideType(card) {
  document.querySelectorAll('.ride-type-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  selectedRideType = card.dataset.type;
}

// ── AI Matching Canvas (booking) ──
const MATCH_STATUSES = [
  'Scanning 847 nearby riders...',
  'Analyzing route compatibility...',
  'Checking preferences & ratings...',
  'Optimizing shared route...',
  'Calculating cost splits...',
  '✓ 3 perfect matches found!',
];

function startMatching() {
  let progress = 0, statusIdx = 0;
  const fill   = document.getElementById('matching-fill');
  const status = document.getElementById('matching-status');
  const canvas = document.getElementById('matching-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Node layout: center = user, surrounding = potential matches
  const center = { x: W/2, y: H/2 };
  const nodes = [];
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const r = 95 + Math.random() * 20;
    nodes.push({ x: center.x + Math.cos(angle) * r, y: center.y + Math.sin(angle) * r, matched: false, opacity: 0, pulseR: 0 });
  }
  const matchTargets = [0, 3, 6];

  let elapsed = 0;
  function draw(ts) {
    elapsed += 16;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Scanning ring
    const scanR = 30 + (elapsed * 0.08) % 100;
    ctx.beginPath();
    ctx.arc(center.x, center.y, scanR, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(124,58,237,${Math.max(0, 0.4 - scanR / 100 * 0.4)})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw connections
    nodes.forEach((n, i) => {
      n.opacity = Math.min(1, n.opacity + 0.02);
      if (matchTargets.includes(i) && progress > 30) {
        n.matched = true;
        const alpha = Math.min(1, (progress - 30) / 50);
        // Animated line
        const pct = Math.min(1, (progress - 30) / 40);
        const ex = center.x + (n.x - center.x) * pct;
        const ey = center.y + (n.y - center.y) * pct;
        const grad = ctx.createLinearGradient(center.x, center.y, n.x, n.y);
        grad.addColorStop(0, `rgba(124,58,237,${alpha * 0.8})`);
        grad.addColorStop(1, `rgba(6,182,212,${alpha * 0.8})`);
        ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(ex, ey);
        ctx.strokeStyle = grad; ctx.lineWidth = 2;
        ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 8;
        ctx.stroke(); ctx.shadowBlur = 0;
      }
    });

    // Draw outer nodes
    nodes.forEach((n, i) => {
      const isMatch = matchTargets.includes(i);
      const color = isMatch && n.matched ? '#10B981' : '#334155';
      ctx.beginPath(); ctx.arc(n.x, n.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = isMatch && n.matched ? 'rgba(16,185,129,0.15)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = isMatch && n.matched ? 2 : 1;
      ctx.stroke();
      ctx.fillStyle = color; ctx.font = '600 9px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isMatch && n.matched ? '✓' : '?', n.x, n.y);
      // Match % label
      if (isMatch && progress > 60) {
        const pcts = ['97%', '94%', '89%'];
        ctx.fillStyle = '#10B981'; ctx.font = 'bold 9px Inter';
        ctx.fillText(pcts[matchTargets.indexOf(i)], n.x, n.y - 22);
      }
    });

    // Center user node
    ctx.beginPath(); ctx.arc(center.x, center.y, 22, 0, Math.PI * 2);
    const cGrad = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 22);
    cGrad.addColorStop(0, 'rgba(124,58,237,0.4)'); cGrad.addColorStop(1, 'rgba(124,58,237,0.1)');
    ctx.fillStyle = cGrad; ctx.fill();
    ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2.5;
    ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Outfit,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('YOU', center.x, center.y);

    aiAnimFrame = requestAnimationFrame(draw);
  }
  aiAnimFrame = requestAnimationFrame(draw);

  // Progress bar + status
  const progressInt = setInterval(() => {
    progress = Math.min(100, progress + 2);
    if (fill) fill.style.width = progress + '%';
    const idx = Math.floor((progress / 100) * (MATCH_STATUSES.length - 1));
    if (status && idx !== statusIdx) { statusIdx = idx; status.textContent = MATCH_STATUSES[idx]; }
    if (progress >= 100) {
      clearInterval(progressInt);
      cancelAnimationFrame(aiAnimFrame); aiAnimFrame = null;
      setTimeout(() => goBookingPanel(4), 500);
    }
  }, 60);
}

// ── Live Map Canvas (booking step 5) ──
function initMapCanvas() {
  const canvas = document.getElementById('map-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Route waypoints
  const route = [
    { x: 60, y: 180 }, { x: 120, y: 160 }, { x: 180, y: 130 },
    { x: 240, y: 100 }, { x: 300, y: 90 },  { x: 360, y: 100 },
    { x: 400, y: 130 }, { x: 420, y: 180 },
  ];

  // Other cars (ambient traffic)
  const trafficCars = Array.from({ length: 5 }, (_, i) => ({
    x: 50 + i * 80, y: 60 + (i % 2) * 100,
    dx: (Math.random() - 0.5) * 0.6,
    dy: (Math.random() - 0.5) * 0.3,
  }));

  carPos = 0;

  function drawMap(ts) {
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, W, H);

    // Street grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    // Main roads (brighter)
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2;
    [40, 120, 200].forEach(y => { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); });
    [100, 200, 300, 400].forEach(x => { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); });

    // Route glow
    ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 12;
    const rGrad = ctx.createLinearGradient(route[0].x, route[0].y, route[route.length-1].x, route[route.length-1].y);
    rGrad.addColorStop(0, 'rgba(124,58,237,0.5)'); rGrad.addColorStop(1, 'rgba(6,182,212,0.5)');
    ctx.strokeStyle = rGrad; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); route.forEach((p, i) => i === 0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y));
    ctx.stroke(); ctx.shadowBlur = 0;

    // Bright traversed portion
    const pIdx = Math.floor(carPos * (route.length - 1));
    const pFrac = (carPos * (route.length - 1)) - pIdx;
    const rGrad2 = ctx.createLinearGradient(route[0].x, route[0].y, route[pIdx].x, route[pIdx].y);
    rGrad2.addColorStop(0, '#7C3AED'); rGrad2.addColorStop(1, '#06B6D4');
    ctx.strokeStyle = rGrad2; ctx.lineWidth = 4; ctx.shadowColor = '#06B6D4'; ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i <= pIdx; i++) i === 0 ? ctx.moveTo(route[i].x,route[i].y) : ctx.lineTo(route[i].x,route[i].y);
    ctx.stroke(); ctx.shadowBlur = 0;

    // Ambient traffic cars
    trafficCars.forEach(car => {
      car.x += car.dx; car.y += car.dy;
      if (car.x < 0 || car.x > W) car.dx *= -1;
      if (car.y < 0 || car.y > H) car.dy *= -1;
      ctx.beginPath(); ctx.arc(car.x, car.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148,163,184,0.4)'; ctx.fill();
    });

    // Pickup marker (green)
    const pk = route[0];
    ctx.beginPath(); ctx.arc(pk.x, pk.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16,185,129,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(pk.x, pk.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#10B981'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;

    // Destination marker (red)
    const dst = route[route.length - 1];
    ctx.beginPath(); ctx.arc(dst.x, dst.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239,68,68,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(dst.x, dst.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#EF4444'; ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;

    // Driver car (animated purple dot)
    const rawI  = carPos * (route.length - 1);
    const idx0  = Math.floor(rawI), idx1 = Math.min(idx0 + 1, route.length - 1);
    const frac  = rawI - idx0;
    const cx    = route[idx0].x + (route[idx1].x - route[idx0].x) * frac;
    const cy    = route[idx0].y + (route[idx1].y - route[idx0].y) * frac;
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(124,58,237,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#7C3AED'; ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🚗', cx, cy);

    carPos = Math.min(1, carPos + 0.0015);
    mapAnimFrame = requestAnimationFrame(drawMap);
  }
  mapAnimFrame = requestAnimationFrame(drawMap);
}

function startTripTracking() {
  let mins = 4;
  const etaEl = document.getElementById('ltb-eta');
  const fillEl = document.getElementById('trip-fill');
  if (fillEl) fillEl.style.width = '15%';
  tripFillInterval = setInterval(() => {
    if (!etaEl) return;
    mins = Math.max(0, mins - 1);
    etaEl.textContent = mins > 0 ? `Arriving in ${mins} min...` : '🚗 Driver arrived!';
    if (mins === 0) { clearInterval(tripFillInterval); showToast('🚗 Your driver has arrived!'); }
    if (fillEl) fillEl.style.width = `${15 + (4 - mins) * 20}%`;
  }, 4000);
}

function shareTrip() { showToast('📤 Live tracking link copied to clipboard!'); }
function triggerSOS() { showToast('🚨 SOS sent! Emergency services notified.', 5000); }

// =========================================================
// AI MATCHING DEMO MODAL
// =========================================================
function runAIDemo() {
  const canvas = document.getElementById('ai-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Reset matches
  ['aim-1','aim-2','aim-3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.style.opacity = '0'; el.style.transform = 'translateX(-10px)'; }
  });
  ['aim-pct-1','aim-pct-2','aim-pct-3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '0%';
  });

  const center = { x: W/2, y: H/2 - 10 };
  const angles = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
  const outerNodes = angles.map(a => ({
    x: center.x + Math.cos(a) * (90 + Math.random() * 30),
    y: center.y + Math.sin(a) * (65 + Math.random() * 20),
    matched: false, score: Math.floor(70 + Math.random() * 29),
  }));
  const matchIds = [0, 4, 8];
  outerNodes[0].score = 97; outerNodes[4].score = 94; outerNodes[8].score = 89;

  let progress = 0;
  if (aiAnimFrame) cancelAnimationFrame(aiAnimFrame);

  function drawAI() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#050810'; ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    // Pulse rings
    [1, 2, 3].forEach(r => {
      const rad = 30 + r * 28 + (progress * 0.3) % 28;
      ctx.beginPath(); ctx.arc(center.x, center.y, rad, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(124,58,237,${0.15 - r * 0.04})`; ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Connections to matches
    matchIds.forEach((mi, ci) => {
      if (progress < 20 + ci * 20) return;
      const n = outerNodes[mi];
      const pct = Math.min(1, (progress - 20 - ci * 20) / 30);
      const ex  = center.x + (n.x - center.x) * pct;
      const ey  = center.y + (n.y - center.y) * pct;
      const g   = ctx.createLinearGradient(center.x, center.y, n.x, n.y);
      g.addColorStop(0, 'rgba(124,58,237,0.9)'); g.addColorStop(1, 'rgba(6,182,212,0.9)');
      ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(ex, ey);
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 8; ctx.stroke(); ctx.shadowBlur = 0;
    });

    // Outer nodes
    outerNodes.forEach((n, i) => {
      const isMatch = matchIds.includes(i) && progress > 20 + matchIds.indexOf(i) * 20;
      ctx.beginPath(); ctx.arc(n.x, n.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = isMatch ? 'rgba(16,185,129,0.15)' : 'rgba(20,24,40,0.9)'; ctx.fill();
      ctx.strokeStyle = isMatch ? '#10B981' : 'rgba(100,116,139,0.5)'; ctx.lineWidth = isMatch ? 2 : 1; ctx.stroke();
      ctx.fillStyle = isMatch ? '#10B981' : '#64748B';
      ctx.font = isMatch ? 'bold 9px Inter' : '9px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isMatch ? `${n.score}%` : '...', n.x, n.y);
    });

    // Center
    const cg = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 24);
    cg.addColorStop(0, 'rgba(124,58,237,0.5)'); cg.addColorStop(1, 'rgba(124,58,237,0.08)');
    ctx.beginPath(); ctx.arc(center.x, center.y, 24, 0, Math.PI * 2);
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 2.5; ctx.shadowColor = '#7C3AED'; ctx.shadowBlur = 16; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Outfit,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('YOU', center.x, center.y);

    progress = Math.min(100, progress + 1.2);
    aiAnimFrame = requestAnimationFrame(drawAI);
    if (progress >= 100) { cancelAnimationFrame(aiAnimFrame); aiAnimFrame = null; showMatchResults(); }
  }
  aiAnimFrame = requestAnimationFrame(drawAI);
}

function showMatchResults() {
  const items = [
    { id: 'aim-1', pctId: 'aim-pct-1', target: 97 },
    { id: 'aim-2', pctId: 'aim-pct-2', target: 94 },
    { id: 'aim-3', pctId: 'aim-pct-3', target: 89 },
  ];
  items.forEach(({ id, pctId, target }, i) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) { el.style.transition = 'opacity 0.5s,transform 0.5s'; el.style.opacity = '1'; el.style.transform = 'translateX(0)'; }
      const pEl = document.getElementById(pctId);
      if (!pEl) return;
      let v = 0;
      const int = setInterval(() => {
        v = Math.min(target, v + 3);
        pEl.textContent = v + '%';
        if (v >= target) clearInterval(int);
      }, 30);
    }, i * 300);
  });
}

// =========================================================
// ECO ROUTING DEMO
// =========================================================
const ECO_ROUTES = [
  { regDist:'12.4 km', regTime:'28 min', regCO2:'3.1 kg', regCost:'$7.20', ecoDist:'10.8 km', ecoTime:'24 min', ecoCO2:'1.4 kg', ecoCost:'$3.20', co2Pct:55, costPct:56 },
  { regDist:'18.0 km', regTime:'42 min', regCO2:'4.5 kg', regCost:'$10.80', ecoDist:'15.2 km', ecoTime:'36 min', ecoCO2:'1.8 kg', ecoCost:'$4.50', co2Pct:60, costPct:58 },
  { regDist:'8.6 km',  regTime:'20 min', regCO2:'2.1 kg', regCost:'$5.20',  ecoDist:'7.4 km',  ecoTime:'18 min', ecoCO2:'0.9 kg', ecoCost:'$2.30', co2Pct:57, costPct:56 },
];
let ecoRouteIdx = 0;

function runEcoDemo() {
  const data = ECO_ROUTES[ecoRouteIdx % ECO_ROUTES.length];
  ecoRouteIdx++;

  // Update comparison text
  const ids = { 'reg-dist': data.regDist, 'reg-time': data.regTime, 'reg-co2': data.regCO2, 'reg-cost': data.regCost, 'eco-dist': data.ecoDist, 'eco-time': data.ecoTime, 'eco-co2': data.ecoCO2, 'eco-cost': data.ecoCost };
  Object.entries(ids).forEach(([id, val]) => { const el = document.getElementById(id); if (el) el.textContent = val; });

  // Reset bars
  document.getElementById('esb-co2') && (document.getElementById('esb-co2').style.width = '0%');
  document.getElementById('esb-cost') && (document.getElementById('esb-cost').style.width = '0%');
  setTimeout(() => {
    const c = document.getElementById('esb-co2'); const k = document.getElementById('esb-cost');
    if (c) c.style.width = data.co2Pct + '%';
    if (k) k.style.width = data.costPct + '%';
  }, 200);

  // Draw eco canvas
  const canvas = document.getElementById('eco-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  if (ecoAnimFrame) cancelAnimationFrame(ecoAnimFrame);

  // Define two routes
  const regPath = [
    {x:30,y:H-20}, {x:80,y:H-50}, {x:130,y:40}, {x:180,y:70},
    {x:230,y:30},  {x:290,y:60},  {x:350,y:40}, {x:W-30,y:H-40}
  ];
  const ecoPath = [
    {x:30,y:H-20}, {x:70,y:H-60}, {x:120,y:80}, {x:180,y:100},
    {x:240,y:70},  {x:300,y:80},  {x:360,y:60}, {x:W-30,y:H-40}
  ];

  let animPct = 0;
  function drawEco() {
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#050810'; ctx.fillRect(0,0,W,H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
    for (let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for (let y=0;y<H;y+=35){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}

    function drawPath(path, color, glow, label, pct) {
      const pts  = Math.floor(pct * (path.length - 1));
      const frac = (pct * (path.length - 1)) - pts;
      ctx.beginPath();
      path.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
      ctx.strokeStyle = 'rgba(100,116,139,0.2)'; ctx.lineWidth = 2; ctx.stroke();

      if (pts > 0) {
        ctx.beginPath();
        for (let i=0;i<=pts;i++) i===0?ctx.moveTo(path[i].x,path[i].y):ctx.lineTo(path[i].x,path[i].y);
        if (pts < path.length-1) { const ex=path[pts].x+(path[pts+1].x-path[pts].x)*frac; const ey=path[pts].y+(path[pts+1].y-path[pts].y)*frac; ctx.lineTo(ex,ey); }
        ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.shadowColor = glow; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
      }

      // Label
      ctx.fillStyle = color; ctx.font = 'bold 10px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(label, 4, label === '🚗 Regular' ? 8 : H - 18);
    }

    drawPath(regPath, '#EF4444', '#EF4444', '🚗 Regular', animPct);
    drawPath(ecoPath, '#10B981', '#10B981', '🌿 Eco', animPct);

    // Start/end markers
    ctx.beginPath(); ctx.arc(30, H-20, 6, 0, Math.PI*2);
    ctx.fillStyle = '#10B981'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(W-30, H-40, 6, 0, Math.PI*2);
    ctx.fillStyle = '#EF4444'; ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;

    animPct = Math.min(1, animPct + 0.012);
    if (animPct < 1) ecoAnimFrame = requestAnimationFrame(drawEco);
    else ecoAnimFrame = null;
  }
  ecoAnimFrame = requestAnimationFrame(drawEco);
}

// =========================================================
// SAFETY DEMO
// =========================================================
function initSafety() {
  // Animate rating stars
  const stars = document.querySelectorAll('.rd-star');
  stars.forEach(s => s.classList.remove('active'));
  stars.forEach((s, i) => setTimeout(() => s.classList.add('active'), i * 200));
}

function safetyShareDemo() { showToast('📤 Trip link shared with 3 trusted contacts!'); }

function sosDemoAction() {
  const alert = document.getElementById('sos-alert');
  if (alert) { alert.classList.remove('hidden'); setTimeout(() => alert.classList.add('hidden'), 5000); }
  showToast('🚨 SOS activated! Help is on the way.', 4000);
}

// =========================================================
// SAVINGS CALCULATOR
// =========================================================
function updateCalculator() {
  const dist  = parseFloat(document.getElementById('calc-distance')?.value || 12);
  const days  = parseFloat(document.getElementById('calc-days')?.value || 5);
  const rate  = parseFloat(document.getElementById('calc-rate')?.value || 0.8);

  document.getElementById('val-distance') && (document.getElementById('val-distance').textContent = dist + ' km');
  document.getElementById('val-days')     && (document.getElementById('val-days').textContent = days + ' days');
  document.getElementById('val-rate')     && (document.getElementById('val-rate').textContent = '$' + rate.toFixed(2));

  const weeksPerMonth = 4.33;
  const ridesPerMonth = days * weeksPerMonth * 2; // round trip
  const currentMonthly = dist * rate * ridesPerMonth;
  const rideflowMonthly = currentMonthly * 0.34; // ~66% cheaper
  const saveMonthly = currentMonthly - rideflowMonthly;
  const saveYearly  = saveMonthly * 12;
  const co2Monthly  = dist * ridesPerMonth * 0.12 * 0.55; // 55% reduction
  const savePct     = Math.round((saveMonthly / currentMonthly) * 100);

  function fmt(n) { return '$' + Math.round(n).toLocaleString(); }

  document.getElementById('curr-monthly') && (document.getElementById('curr-monthly').textContent = fmt(currentMonthly));
  document.getElementById('ride-monthly') && (document.getElementById('ride-monthly').textContent = fmt(rideflowMonthly));
  document.getElementById('save-monthly') && (document.getElementById('save-monthly').textContent = fmt(saveMonthly));
  document.getElementById('save-yearly')  && (document.getElementById('save-yearly').textContent  = fmt(saveYearly));
  document.getElementById('save-co2')     && (document.getElementById('save-co2').textContent     = Math.round(co2Monthly) + ' kg/month');
  document.getElementById('save-pct')     && (document.getElementById('save-pct').textContent     = savePct + '%');
}

// =========================================================
// SMART SCHEDULER
// =========================================================
let calYear = 2026, calMonth = 5; // June 2026
const RIDE_DAYS = [3, 7, 8, 10, 11, 14, 15, 17, 18, 21, 22, 24, 25, 28];

function initCalendar() { calYear = 2026; calMonth = 5; renderCalendar(); }

function changeCalMonth(delta) {
  calMonth += delta;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  renderCalendar();
}

function renderCalendar() {
  const grid   = document.getElementById('cal-grid');
  const label  = document.getElementById('cal-month-label');
  if (!grid || !label) return;

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  label.textContent = `${months[calMonth]} ${calYear}`;

  const firstDay  = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();

  grid.innerHTML = '';
  // Day headers
  ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => {
    const h = document.createElement('div');
    h.className = 'cal-day-hdr'; h.textContent = d;
    grid.appendChild(h);
  });

  // Empty slots before first day
  for (let i = 0; i < firstDay; i++) {
    const d = document.createElement('div'); d.className = 'cal-day other-month'; grid.appendChild(d);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'cal-day';
    d.textContent = day;
    const isToday = today.getFullYear()===calYear && today.getMonth()===calMonth && today.getDate()===day;
    if (isToday) d.classList.add('today');
    if (RIDE_DAYS.includes(day)) d.classList.add('has-ride');
    d.addEventListener('click', () => showToast(`📅 Ride scheduled for ${months[calMonth]} ${day}`));
    grid.appendChild(d);
  }
}

function addScheduledRide() {
  showToast('📅 Opening ride scheduler... (tap a date to schedule)');
  // Randomly add a day
  const randDay = Math.floor(Math.random() * 28) + 1;
  if (!RIDE_DAYS.includes(randDay)) { RIDE_DAYS.push(randDay); renderCalendar(); }
  // Add to list
  const list = document.getElementById('scheduled-rides');
  if (!list) return;
  const item = document.createElement('div');
  item.className = 'sched-item';
  item.innerHTML = `<div class="si-time">09:15 AM</div><div class="si-info"><div class="si-route">Home → Downtown</div><div class="si-recur">📅 Once</div></div><div class="si-status pending">Searching...</div>`;
  list.appendChild(item);
  setTimeout(() => { item.querySelector('.si-status').textContent = 'Matched'; item.querySelector('.si-status').className = 'si-status matched'; showToast('✅ Match found for your new ride!'); }, 3000);
}

// =========================================================
// LIVE INTELLIGENCE
// =========================================================
const LIVE_EVENTS = [
  { icon:'🚦', text:'<strong>Traffic light</strong> optimized — saved 2 min on Ring Road' },
  { icon:'🚧', text:'<strong>Construction alert</strong> ahead — re-routing via 12th Main' },
  { icon:'⚡', text:'<strong>Faster route</strong> found — ETA improved by 3 min' },
  { icon:'🌧️', text:'<strong>Rain detected</strong> — speed adjusted for safety' },
  { icon:'🅿️', text:'<strong>Drop-off point</strong> confirmed — Indiranagar Signal 2' },
  { icon:'✅', text:'<strong>Co-rider Marco</strong> confirmed pickup location' },
  { icon:'🔋', text:'<strong>EV charging</strong> station ahead if needed — 0.4 km detour' },
  { icon:'📍', text:'<strong>You are here</strong> — 5.2 km to destination' },
];
let eventIdx = 0;

function initLiveIntelligence() {
  const items = document.getElementById('lf-items');
  if (items) items.innerHTML = '';
  eventIdx = 0;

  // Seed 2 events immediately
  addLiveFeedEvent();
  addLiveFeedEvent();

  if (liveFeedInterval) clearInterval(liveFeedInterval);
  liveFeedInterval = setInterval(addLiveFeedEvent, 3500);

  // ETA countdown
  let etaMin = 14, etaSec = 0;
  const etaEl  = document.getElementById('live-eta-display');
  const subEl  = document.getElementById('live-eta-sub');
  const baseH  = 18, baseM = 42;

  if (liveEtaInterval) clearInterval(liveEtaInterval);
  liveEtaInterval = setInterval(() => {
    etaSec--;
    if (etaSec < 0) { etaSec = 59; etaMin = Math.max(0, etaMin - 1); }
    if (!etaEl) return;
    const h = Math.floor(baseH + (baseM + 14 - etaMin) / 60);
    const m = (baseM + 14 - etaMin) % 60;
    etaEl.textContent = `${h}:${m.toString().padStart(2,'0')}`;
    if (subEl) subEl.textContent = etaMin > 0 ? `On schedule · ${etaMin} min remaining` : '✅ You have arrived!';
    if (etaMin === 0) clearInterval(liveEtaInterval);
  }, 1000);
}

function addLiveFeedEvent() {
  const items = document.getElementById('lf-items');
  if (!items) return;
  const ev = LIVE_EVENTS[eventIdx % LIVE_EVENTS.length];
  eventIdx++;
  const now = new Date();
  const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2,'0')}`;
  const item = document.createElement('div');
  item.className = 'lf-item';
  item.innerHTML = `<span class="lf-icon">${ev.icon}</span><span class="lf-text">${ev.text}</span><span class="lf-time">${time}</span>`;
  items.prepend(item);
  // Keep max 6 items
  while (items.children.length > 6) items.removeChild(items.lastChild);
}

function sendChatMsg() {
  const input = document.getElementById('lc-input');
  if (!input || !input.value.trim()) return;
  const msgs  = document.getElementById('lc-messages');
  if (!msgs) return;

  const bubble = document.createElement('div');
  bubble.className = 'lc-msg me';
  bubble.innerHTML = `<div class="lc-bubble me-bubble">${input.value.trim()}</div>`;
  msgs.appendChild(bubble);
  msgs.scrollTop = msgs.scrollHeight;
  input.value = '';

  // Auto-reply after 1.5s
  const replies = ['👍 Great!', 'See you soon!', 'Almost there!', '😊 Sounds good', 'ETA looking good!'];
  setTimeout(() => {
    const reply = document.createElement('div');
    reply.className = 'lc-msg other';
    reply.innerHTML = `<div class="lc-av" style="background:linear-gradient(135deg,#7C3AED,#06B6D4)">PR</div><div class="lc-bubble">${replies[Math.floor(Math.random()*replies.length)]}</div>`;
    msgs.appendChild(reply);
    msgs.scrollTop = msgs.scrollHeight;
  }, 1200);
}

// =========================================================
// ACTIVE NAV HIGHLIGHT
// =========================================================
const navStyle = document.createElement('style');
navStyle.textContent = `.nav-link.active-nav{color:#fff;background:rgba(124,58,237,0.12)}`;
document.head.appendChild(navStyle);

const secObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active-nav', l.getAttribute('href') === `#${e.target.id}`));
    }
  });
}, { threshold: 0.4 });
document.querySelectorAll('section[id]').forEach(s => secObs.observe(s));

console.log('🚗 RideFlow — All features loaded and interactive!');
