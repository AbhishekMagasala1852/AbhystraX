/* AbhystraX — core UI (no animation library): nav, scroll progress, pointer light, reveals, offscreen pausing */
(() => {
  const $ = s => document.querySelector(s), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation
  const btn = $(".menu-toggle"), nav = $(".primary-nav");
  if (btn && nav) {
    const set = open => { btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation"); nav.classList.toggle("is-open", open); };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }

  // Scroll progress: transform only, one rAF-throttled passive listener
  const bar = $(".scroll-progress"); let tick = false;
  const upd = () => { tick = false; const h = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();

  // Pointer light (desktop only), transform-based and rAF-throttled
  const glow = $(".cursor-glow");
  if (glow && !reduce && matchMedia("(pointer: fine)").matches) {
    let x = 0, y = 0, p = false;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; if (!p) { p = true; requestAnimationFrame(() => { p = false; glow.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; }); } }, { passive: true });
  }

  if (!("IntersectionObserver" in window)) return; // everything stays visible

  // Reveals: only below-the-fold elements are hidden, so nothing flashes and no JS = fully visible
  if (!reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".intro-content,.project-card,.service-item,.studio-art,.studio-copy,.process-grid article,.sec-head,.price-card,.faq-list details,.founder,.enquiry,.contact-actions").forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight * .95) return;
      el.style.setProperty("--d", `${(i % 4) * .06}s`); el.classList.add("rv"); io.observe(el);
    });
  }

  // Pause looping decorative animations while offscreen
  const ps = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("paused", !en.isIntersecting)));
  document.querySelectorAll(".hero-art,.studio-art,.marquee").forEach(el => ps.observe(el));

  // Highlight the nav link of the section in view
  const links = [...document.querySelectorAll('.primary-nav a[href^="#"]')], map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
  const nv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { links.forEach(l => l.removeAttribute("aria-current")); const a = map.get(en.target.id); if (a) a.setAttribute("aria-current", "true"); } }), { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((a, id) => { const s = document.getElementById(id); if (s) nv.observe(s); });
})();
/* AbhystraX — cinematic layer, performance-tuned: capped particle field, scroll-aware, pointer effects on capable devices only */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const small = innerWidth < 700;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  // Preloader is CSS-timed (never waits for scripts or network); just remove it when finished
  const loader = document.querySelector(".preloader");
  if (loader) { loader.addEventListener("animationend", e => { if (e.animationName === "pl-out") loader.remove(); }); setTimeout(() => loader.remove(), 2500); }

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

  if (reduce || !fine || innerWidth < 1025) return;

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
/* AbhystraX 2.0 — case studies, WhatsApp enquiry form, scroll reveals */
(() => {
  const WA = "917287854773";
  const form = document.getElementById("enquiry"), status = document.getElementById("form-status");

  // Enquiry form: validates, then opens a pre-filled WhatsApp chat (no backend, nothing is stored)
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const bad = [];
    if (!d.name || !d.name.trim()) bad.push("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || "")) bad.push("email");
    if (!d.message || d.message.trim().length < 10) bad.push("message");
    form.querySelectorAll("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
    if (bad.length) {
      bad.forEach(n => form.elements[n].setAttribute("aria-invalid", "true"));
      status.className = "form-status err";
      status.textContent = "Please enter your name, a valid email and a description of at least 10 characters.";
      form.elements[bad[0]].focus(); return;
    }
    const text = ["Hi AbhystraX, I'd like to start a project.", "", `Name: ${d.name.trim()}`, `Email: ${d.email.trim()}`,
      `Business: ${(d.business || "").trim() || "-"}`, `Project type: ${d.type}`, `Budget: ${d.budget}`, "", `Description: ${d.message.trim()}`].join("\n");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    status.className = "form-status";
    status.innerHTML = `WhatsApp should open with your enquiry pre-filled. If it didn't, <a href="${url}" target="_blank" rel="noopener">tap here</a>.`;
    window.open(url, "_blank");
  });

  // Case studies
  const cases = {
    nova: { k: "ARCHITECTURE & INTERIOR DESIGN", t: "Nova Form", g: "linear-gradient(135deg,#d4a8ff,#8956da 48%,#3e2679)",
      o: "A concept website for a fictional architecture and interior design studio, built around calm space, material detail and a confident enquiry flow.",
      d: "Soft violet light, large editorial type and generous whitespace let imagery lead.",
      a: "Project-first layout: hero, featured spaces, process, then a single clear enquiry action.",
      f: ["Full-bleed project gallery", "Before/after style reveal sections", "Service and enquiry flow"], m: "Layered parallax, scroll-driven reveals and hover previews on project tiles." },
    object: { k: "FURNITURE & PRODUCT DESIGN", t: "Object / 09", g: "radial-gradient(circle at 50% 40%,#435b8b,#17253e 55%,#0d1225)",
      o: "A concept storefront for a fictional premium furniture and product brand, made to present single objects as collectible pieces.",
      d: "Dark stage, cool metallic highlights and large product-first compositions.",
      a: "Spotlight pages that give each object room, with simple navigation between collections.",
      f: ["Product spotlight with detail zoom", "Collection grid with quick filters", "Distraction-free product pages"], m: "Pointer-tilt product cards, smooth image transitions and animated filters." },
    echo: { k: "MUSIC & LIFESTYLE BRAND", t: "Echo House", g: "linear-gradient(145deg,#f0b3d9,#b44f99 55%,#552c77)",
      o: "A concept brand site for a fictional music and lifestyle collective: releases, events and community in one expressive space.",
      d: "Warm magenta gradients, concentric ring motifs and bold type that follows the page's rhythm.",
      a: "Energetic, scroll-led storytelling with clear paths to releases, events and sign-up.",
      f: ["Release and event highlights", "Sticky mini-player style navigation", "Newsletter sign-up section"], m: "Pulse-ring animations, marquee text and scroll-linked colour shifts." }
  };
  const dlg = document.getElementById("case"), body = document.getElementById("case-body");
  document.querySelectorAll("[data-case]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); const c = cases[a.dataset.case]; if (!c || !dlg || !dlg.showModal) return;
    body.innerHTML = `<div class="case-cover" style="background:${c.g}"><div><small>CONCEPT PROJECT · ${c.k}</small><h2 id="case-title">${c.t}</h2></div></div>
      <div class="case-body"><div><h3>INTRODUCTION</h3><p>${c.o}</p><h3>CREATIVE DIRECTION</h3><p>${c.d}</p><h3>DESIGN APPROACH</h3><p>${c.a}</p><h3>MOTION &amp; INTERACTION</h3><p>${c.m}</p></div>
      <div><h3>KEY FEATURES</h3><ul>${c.f.map(x => `<li>${x}</li>`).join("")}</ul><h3>TECHNOLOGY</h3><p>HTML · CSS · JavaScript · GSAP</p>
      <h3>DESKTOP &amp; MOBILE</h3><div class="device-row" aria-hidden="true"><div class="dev dev-desk" style="background:${c.g}"></div><div class="dev dev-phone" style="background:${c.g}"></div></div></div>
      <p class="case-disclaimer">Self-initiated concept project — not commissioned client work.</p></div>`;
    dlg.showModal();
  }));
  if (dlg) { dlg.querySelector(".case-close").addEventListener("click", () => dlg.close()); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); }

})();
