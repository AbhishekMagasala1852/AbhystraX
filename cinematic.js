/* AbhystraX — lightweight motion and readiness-based intro */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth < 700;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  // Keep the intro separate from the logo preview and dismiss it when the page is ready.
  const loader = document.querySelector(".preloader");
  if (loader && typeof loader.showModal === "function") {
    let fallbackTimer, closeTimer, closing = false;
    const closeLoader = () => {
      clearTimeout(fallbackTimer);
      if (!loader.open || closing) return;
      closing = true;
      loader.classList.remove("is-active");
      closeTimer = setTimeout(() => {
        if (loader.open) loader.close();
        document.body.classList.add("is-loaded");
      }, reduce ? 0 : 360);
    };
    const closeButton = loader.querySelector(".preloader-close");
    if (closeButton) closeButton.addEventListener("click", closeLoader);
    loader.addEventListener("cancel", event => {
      event.preventDefault();
      closeLoader();
    });
    loader.addEventListener("close", () => {
      clearTimeout(fallbackTimer);
      clearTimeout(closeTimer);
      document.body.classList.add("is-loaded");
    });
    loader.showModal();
    if (document.readyState === "complete") requestAnimationFrame(closeLoader);
    else window.addEventListener("load", closeLoader, { once: true });
    fallbackTimer = setTimeout(closeLoader, 6000);
  } else {
    document.body.classList.add("is-loaded");
  }

  // Particle field: capped count, 1x pixel ratio, 30fps, idle while scrolling, no resize churn
  const canvas = document.getElementById("fx-canvas"), ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (ctx) {
    const N = small ? 10 : lowPower ? 16 : 22, LINK = 112 * 112, COLORS = ["139,92,246", "217,70,239", "34,211,238"];
    let W, H, dots = [], last = 0, scrolling = false, st;
    const init = () => {
      W = canvas.width = innerWidth; H = canvas.height = innerHeight;
      dots = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.4 + .7, c: COLORS[(Math.random() * 3) | 0] }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const d = dots[i];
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
      let frame = 0;
      const loop = t => {
        frame = 0;
        if (document.hidden) return;
        if (!scrolling && t - last >= 40) { last = t; draw(); }
        frame = requestAnimationFrame(loop);
      };
      const start = () => { if (!document.hidden && !frame) frame = requestAnimationFrame(loop); };
      const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
      document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
      start();
      addEventListener("scroll", () => { scrolling = true; clearTimeout(st); st = setTimeout(() => scrolling = false, 150); }, { passive: true });
    }
    let rw = innerWidth, rt; // ignore height-only resizes (mobile address bar) to avoid reallocating the canvas while scrolling
    addEventListener("resize", () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => { init(); if (reduce) draw(); }, 200); });
  }
})();
