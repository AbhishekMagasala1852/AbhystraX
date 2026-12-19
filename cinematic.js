/* AbhystraX — cinematic layer: preloader, reactive particle field, tilt, magnetic buttons */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // Preloader
  const loader = document.querySelector(".preloader");
  const hideLoader = () => loader && loader.classList.add("is-done");
  addEventListener("load", () => setTimeout(hideLoader, reduce ? 0 : 900));
  setTimeout(hideLoader, 3500); // safety fallback

  // Reactive particle field
  const canvas = document.getElementById("fx-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const colors = ["139,92,246", "217,70,239", "34,211,238"];
    const mouse = { x: -9999, y: -9999 };
    let w, h, dpr, dots = [];

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      const count = Math.min(110, Math.floor(innerWidth / 14));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35 * dpr, vy: (Math.random() - 0.5) * 0.35 * dpr,
        r: (Math.random() * 1.6 + 0.6) * dpr,
        c: colors[Math.floor(Math.random() * colors.length)]
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const link = 130 * dpr, pull = 180 * dpr;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = mouse.x * dpr - d.x, dy = mouse.y * dpr - d.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pull) { d.x += dx * 0.012; d.y += dy * 0.012; }
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${d.c},.85)`;
        ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const o = dots[j], l = Math.hypot(d.x - o.x, d.y - o.y);
          if (l < link) {
            ctx.strokeStyle = `rgba(${d.c},${(1 - l / link) * 0.28})`;
            ctx.lineWidth = dpr * 0.7;
            ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
          }
        }
      }
      if (!reduce) requestAnimationFrame(frame);
    };

    addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener("resize", () => { resize(); if (reduce) frame(); });
    resize(); frame();
  }

  if (reduce || !fine) return;

  // Hero artwork follows the pointer in 3D
  const art = document.querySelector(".hero-art");
  if (art) {
    addEventListener("pointermove", e => {
      const x = (e.clientX / innerWidth - 0.5) * 2, y = (e.clientY / innerHeight - 0.5) * 2;
      art.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translate3d(${x * 10}px,${y * 10}px,0)`;
    }, { passive: true });
  }

  // 3D tilt on project cards
  document.querySelectorAll(".project-card").forEach(card => {
    card.style.transition = "transform .15s ease-out";
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  // Magnetic buttons
  document.querySelectorAll(".button, .nav-contact, .circle-link").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
})();
