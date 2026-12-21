/* AbhystraX — cinematic layer, performance-tuned: capped particle field, scroll-aware, pointer effects on capable devices only */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const small = innerWidth < 700;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  // Keep the preloader in the DOM so the navbar logo can replay it.
  const loader = document.querySelector(".preloader");
  const closeLoader = () => {
    if (!loader) return;
    clearTimeout(loaderTimer);
    if (loader.contains(document.activeElement)) {
      const brand = document.getElementById("brand-logo-btn");
      if (brand) brand.focus();
      else document.activeElement.blur();
    }
    loader.classList.remove("is-active");
    loader.setAttribute("aria-hidden", "true");
    document.body.classList.add("is-loaded");
  };
  let loaderTimer;
  if (loader) {
    const closeButton = loader.querySelector(".preloader-close");
    const startLoader = () => {
      clearTimeout(loaderTimer);
      loader.classList.remove("is-active");
      void loader.offsetWidth;
      loader.setAttribute("aria-hidden", "false");
      loader.classList.add("is-active");
      loaderTimer = setTimeout(closeLoader, 1750);
    };
    closeButton.addEventListener("click", closeLoader);
    loaderTimer = setTimeout(closeLoader, 1750);

    const brand = document.getElementById("brand-logo-btn");
    if (brand) {
      brand.addEventListener("click", e => {
        e.preventDefault();
        startLoader();
      });
    }
  } else {
    document.body.classList.add("is-loaded");
  }

  // Particle field: capped count, 1x pixel ratio, 30fps, idle while scrolling, no resize churn
  const canvas = document.getElementById("fx-canvas"), ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (ctx) {
    const N = small ? 20 : lowPower ? 36 : 60, LINK = 120 * 120, PULL = 160 * 160, COLORS = ["139,92,246", "217,70,239", "34,211,238"];
    const m = { x: -9999, y: -9999 }; let W, H, dots = [], last = 0, scrolling = false, st;
    const init = () => {
      W = canvas.width = innerWidth; H = canvas.height = innerHeight;
      dots = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.4 + .7, c: COLORS[(Math.random() * 3) | 0] }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const d = dots[i], dx = m.x - d.x, dy = m.y - d.y;
        if (dx * dx + dy * dy < PULL) { d.x += dx * .012; d.y += dy * .012; }
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1; if (d.y < 0 || d.y > H) d.vy *= -1;
        ctx.fillStyle = `rgba(${d.c},.85)`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < N; j++) {
          const o = dots[j], ax = d.x - o.x, ay = d.y - o.y, l = ax * ax + ay * ay;
          if (l < LINK) { ctx.strokeStyle = `rgba(${d.c},${(1 - l / LINK) * .28})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
        }
      }
    };
    init();
    if (reduce) draw();
    else {
      const loop = t => { requestAnimationFrame(loop); if (scrolling || t - last < 33) return; last = t; draw(); };
      requestAnimationFrame(loop);
      addEventListener("scroll", () => { scrolling = true; clearTimeout(st); st = setTimeout(() => scrolling = false, 150); }, { passive: true });
      if (fine) addEventListener("pointermove", e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
    }
    let rw = innerWidth, rt; // ignore height-only resizes (mobile address bar) to avoid reallocating the canvas while scrolling
    addEventListener("resize", () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => { init(); if (reduce) draw(); }, 200); });
  }

  if (reduce || !fine || small) return;

  // Hero parallax (rAF-throttled)
  const art = document.querySelector(".hero-art");
  if (art) { let x = 0, y = 0, p = false; addEventListener("pointermove", e => { x = (e.clientX / innerWidth - .5) * 2; y = (e.clientY / innerHeight - .5) * 2; if (!p) { p = true; requestAnimationFrame(() => { p = false; art.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translate3d(${x * 10}px,${y * 10}px,0)`; }); } }, { passive: true }); }

  // Card tilt on the visual (so it doesn't fight the reveal transition)
  document.querySelectorAll(".project-card .project-visual").forEach(v => {
    v.style.transition = "transform .15s ease-out";
    v.addEventListener("pointermove", e => { const r = v.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; v.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    v.addEventListener("pointerleave", () => { v.style.transform = ""; });
  });

  // Magnetic buttons
  document.querySelectorAll(".button, .nav-contact, .circle-link").forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
})();
