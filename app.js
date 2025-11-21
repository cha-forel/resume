// app.js - interactions, smooth scroll with header offset, battery tilt + charge logic

// Wait DOM
document.addEventListener('DOMContentLoaded', () => {
  // header height for offset on scrollIntoView
  const header = document.querySelector('.site-header');
  function headerHeight() { return header ? header.offsetHeight : 0; }

  // NAV smooth scroll but account for header
  document.querySelectorAll('.main-nav .navlink').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-target');
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      // calculate offset top minus header
      const rect = el.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const targetY = rect.top + scrollTop - headerHeight() - 16; // small spacing
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  // "Learn more" button jump to tech
  const learn = document.getElementById('learn-more');
  if (learn) {
    learn.addEventListener('click', () => document.querySelector('[data-target="tech"]').click());
  }

  // YEAR
  document.getElementById('year').textContent = new Date().getFullYear();

  // BATTERY TILT + PARALLAX (mouse move inside battery-scene)
  const battery3d = document.getElementById('battery-3d');
  const batteryScene = document.getElementById('battery-scene');
  const batteryShadow = document.getElementById('battery-shadow');

  // clamp helper
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // state for smooth animation
  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;
  let rafId = null;

  function updateTransform() {
    // lerp current toward mouse
    curX += (mouseX - curX) * 0.12;
    curY += (mouseY - curY) * 0.12;

    // map -1..1 to rotation angles
    const rotY = curX * 12; // degrees
    const rotX = curY * -8;

    // slight translateZ for depth illusion
    const tz = 8 + Math.abs(curY)*8;

    battery3d.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${tz}px)`;
    // shadow scales & shifts with tilt
    const shadowScale = 1 + Math.abs(curY) * 0.9 + Math.abs(curX) * 0.4;
    const shadowTx = curX * 28;
    batteryShadow.style.transform = `translateX(calc(-50% + ${shadowTx}px)) scaleX(${shadowScale})`;

    rafId = requestAnimationFrame(updateTransform);
  }

  // Pointer move within scene -> normalized coords -1..1
  function pointerMove(e) {
    const rect = batteryScene.getBoundingClientRect();
    const px = (( (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left ) / rect.width) * 2 - 1;
    const py = (( (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top ) / rect.height) * 2 - 1;
    mouseX = clamp(px, -1, 1);
    mouseY = clamp(py, -1, 1);
    if (!rafId) updateTransform();
  }

  batteryScene.addEventListener('mousemove', pointerMove);
  batteryScene.addEventListener('touchmove', pointerMove, {passive:true});
  batteryScene.addEventListener('mouseleave', () => {
    // gently return to zero
    mouseX = 0; mouseY = 0;
  });

  // CHARGE control: update SVG fill rectangle height & color
  const chargeInput = document.getElementById('charge');
  const percentLabel = document.getElementById('percent');
  const chargeStatus = document.getElementById('charge-status');
  const fillRect = document.getElementById('fillRect');

  // helper to map value to color
  function mixColor(val) {
    // val 0..100: low -> red, mid -> yellow, high -> cyan
    const t = val/100;
    let r,g,b;
    if (t < 0.5) {
      // red to yellow
      const k = t/0.5;
      r = 255;
      g = Math.round(59 + (214)*k); // 59 -> 273 ~ capped
      b = 48 * (1 - k);
    } else {
      // yellow to cyan
      const k = (t - 0.5)/0.5;
      r = Math.round(255 * (1 - k));
      g = Math.round(214 + (41)*k);
      b = Math.round(0 + (213)*k);
    }
    // clamp 0..255
    r = clamp(Math.round(r),0,255);
    g = clamp(Math.round(g),0,255);
    b = clamp(Math.round(b),0,255);
    return `rgb(${r},${g},${b})`;
  }

  function setCharge(v) {
    v = Number(v);
    v = clamp(v, 0, 100);
    percentLabel.textContent = Math.round(v) + '%';
    chargeStatus.textContent = Math.round(v) + '%';

    // SVG coordinates: fillRect y coordinate = 20..220 (height 200)
    const containerY = 20;
    const containerHeight = 200;
    const h = Math.max(2, (v/100) * containerHeight);
    const y = containerY + (containerHeight - h);
    // animate by setting attributes (CSS transitions not available on SVG attributes, but we can set style transform)
    // We'll update the rect y & height directly for simplicity
    fillRect.setAttribute('y', String(Math.round(y)));
    fillRect.setAttribute('height', String(Math.round(h)));

    // update gradient stop colors quickly by changing fill style (SVG doesn't allow direct gradient manipulation easily without ids; simpler: set fill to computed color)
    const col = mixColor(v);
    fillRect.style.fill = col;
  }

  // init input event and default
  if (chargeInput) {
    chargeInput.addEventListener('input', (e)=> setCharge(e.target.value));
    setCharge(chargeInput.value || 65);
  }

  // CTA demo: small animation (spin + ramp to 100 then back)
  const cta = document.getElementById('cta-demo');
  if (cta) {
    cta.addEventListener('click', ()=> {
      // spin visual
      let start = null;
      const duration = 900;
      const startRot = 0;
      const target = 360;
      // animate rotation by modifying CSS transform rotateY on battery-3d
      const initial = {x: mouseX, y: mouseY};
      // ramp charge to 100 and back via intervals
      const from = Number(chargeInput.value || 65);
      const stepsUp = 30;
      const stepsDown = 40;
      let i = 0;
      const upInterval = setInterval(()=>{
        const val = from + (100-from) * (i/stepsUp);
        chargeInput.value = Math.round(val);
        setCharge(val);
        i++;
        if (i>stepsUp) { clearInterval(upInterval);
          let j=0;
          const downInterval = setInterval(()=>{
            const val2 = 100 - (100-75)*(j/stepsDown);
            chargeInput.value = Math.round(val2);
            setCharge(val2);
            j++;
            if (j>stepsDown) clearInterval(downInterval);
          }, 20);
        }
      }, 18);

      // quick spin effect using CSS keyframe-like manual approach
      let spinStart = null;
      function spinTick(ts) {
        if (!spinStart) spinStart = ts;
        const t = ts - spinStart;
        const progress = Math.min(1, t / duration);
        const ease = 1 - Math.pow(1-progress, 3);
        battery3d.style.transform += ` rotateY(${ease * 520}deg)`;
        if (progress < 1) requestAnimationFrame(spinTick);
      }
      requestAnimationFrame(spinTick);
    });
  }

  // Accessibility: keyboard nav to sections
  document.querySelectorAll('.main-nav .navlink').forEach((b) => {
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); }
    });
  });

  // Clean up on unload
  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });

  // Performance: reduce motion if user prefers reduced-motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    batteryScene.removeEventListener('mousemove', pointerMove);
  }
});
