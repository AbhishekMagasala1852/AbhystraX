/* AbhystraX — one script, no libraries. Every feature is guarded: if an element or API is missing, that
   feature is skipped and the rest of the page keeps working. */
(() => {
  "use strict";

  const WA_NUMBER = "917287854773";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mq = q => (window.matchMedia ? matchMedia(q).matches : false);
  const reduce = mq("(prefers-reduced-motion: reduce)");
  const finePointer = mq("(pointer: fine)");
  const hasIO = "IntersectionObserver" in window;

  /* ---- shared scroll state: ONE passive scroll listener for everything ---- */
  const scrollSubs = [];
  let scrollTick = false;
  const onScroll = fn => scrollSubs.push(fn);
  addEventListener("scroll", () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => { scrollTick = false; scrollSubs.forEach(fn => fn()); });
  }, { passive: true });

  /* ---- preloader: CSS already hides it after ~0.9s; this only guarantees removal ---- */
  const loader = $(".preloader");
  if (loader) {
    const kill = () => { if (loader.isConnected) loader.classList.add("is-done"); };
    loader.addEventListener("animationend", e => { if (e.animationName === "pl-out") kill(); });
    setTimeout(kill, 1200); // hard fallback, independent of fonts, network and animation events
  }

  /* ---- footer year ---- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- mobile navigation ---- */
  const btn = $(".menu-toggle"), nav = $(".primary-nav");
  if (btn && nav) {
    const set = open => {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    document.addEventListener("click", e => { if (!nav.contains(e.target) && !btn.contains(e.target)) set(false); });
  }

  /* ---- scroll progress (transform only) ---- */
  const bar = $(".scroll-progress");
  if (bar) {
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    onScroll(upd); upd();
  }

  /* ---- pointer light (precise pointers only) ---- */
  const glow = $(".cursor-glow");
  if (glow && !reduce && finePointer) {
    let gx = 0, gy = 0, gp = false;
    addEventListener("pointermove", e => {
      gx = e.clientX; gy = e.clientY;
      if (gp) return;
      gp = true;
      requestAnimationFrame(() => { gp = false; glow.style.transform = `translate3d(${gx}px,${gy}px,0) translate(-50%,-50%)`; });
    }, { passive: true });
  }

  /* ---- scroll reveals + pausing decorative loops while offscreen ---- */
  if (hasIO) {
    if (!reduce) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }), { rootMargin: "0px 0px -8% 0px" });
      // only below-the-fold elements get hidden, so nothing flashes and no-JS shows everything
      $$(".intro-content,.project-card,.service-item,.studio-art,.studio-copy,.process-grid article,.sec-head,.price-card,.faq-list details,.founder,.enquiry,.contact-actions").forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight * .95) return;
        el.style.setProperty("--d", `${(i % 4) * .06}s`);
        el.classList.add("rv");
        io.observe(el);
      });
    }
    const ps = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("paused", !en.isIntersecting)));
    $$(".hero-art,.studio-art,.marquee").forEach(el => ps.observe(el));
  }

  /* ---- particle field ---- */
  const canvas = $("#fx-canvas");
  const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  if (ctx) {
    const small = innerWidth < 700;
    const conn = navigator.connection || {};
    const veryLow = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2 || conn.saveData === true;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    const N = small ? 18 : lowPower ? 34 : 56;
    const FRAME_MS = small || lowPower ? 50 : 33; // ~20fps on phones / weak CPUs, ~30fps otherwise
    const LINK = 120 * 120, PULL = 160 * 160;
    const COLORS = [{ f: "rgba(139,92,246,.85)", s: "rgb(139,92,246)" }, { f: "rgba(217,70,239,.85)", s: "rgb(217,70,239)" }, { f: "rgba(34,211,238,.85)", s: "rgb(34,211,238)" }];
    const m = { x: -9999, y: -9999 };
    let W = 0, H = 0, dots = [];

    const init = () => {
      W = canvas.width = innerWidth; H = canvas.height = innerHeight;
      dots = Array.from({ length: N }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.4 + .7, c: COLORS[(Math.random() * 3) | 0]
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (let i = 0; i < N; i++) {
        const d = dots[i], dx = m.x - d.x, dy = m.y - d.y;
        if (dx * dx + dy * dy < PULL) { d.x += dx * .012; d.y += dy * .012; }
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
        ctx.globalAlpha = 1; ctx.fillStyle = d.c.f;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
        ctx.strokeStyle = d.c.s;
        for (let j = i + 1; j < N; j++) {
          const o = dots[j], ax = d.x - o.x, ay = d.y - o.y, l = ax * ax + ay * ay;
          if (l < LINK) {
            ctx.globalAlpha = (1 - l / LINK) * .28;
            ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    init();
    draw(); // always paint one static frame so the backdrop exists even when animation is off

    if (!reduce && !veryLow) {
      // The loop only exists while it is allowed to run. Nothing is scheduled while the tab is hidden,
      // the canvas is not visible, or the page is actively scrolling.
      let timer = 0, raf = 0, last = 0, hidden = document.hidden, visible = true, scrolling = false, scrollEnd = 0;
      const canRun = () => !hidden && visible && !scrolling;
      const stop = () => { clearTimeout(timer); cancelAnimationFrame(raf); timer = raf = 0; };
      const frame = t => { raf = 0; last = t; draw(); schedule(); };
      const schedule = () => {
        if (timer || raf || !canRun()) return;
        const wait = Math.max(0, FRAME_MS - (performance.now() - last));
        timer = setTimeout(() => { timer = 0; if (canRun()) raf = requestAnimationFrame(frame); }, wait);
      };
      const sync = () => { if (canRun()) schedule(); else stop(); };

      document.addEventListener("visibilitychange", () => { hidden = document.hidden; sync(); });
      if (hasIO) new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }).observe(canvas);
      onScroll(() => { scrolling = true; stop(); clearTimeout(scrollEnd); scrollEnd = setTimeout(() => { scrolling = false; sync(); }, 150); });
      if (finePointer) addEventListener("pointermove", e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
      sync();
    }

    // resize only when the WIDTH changes (mobile address-bar height changes would otherwise reallocate the canvas)
    let rw = innerWidth, rt = 0;
    addEventListener("resize", () => {
      if (innerWidth === rw) return;
      rw = innerWidth; clearTimeout(rt);
      rt = setTimeout(() => { init(); draw(); }, 200);
    });
  }

  /* ---- pointer effects: desktop with a precise pointer only ---- */
  if (!reduce && finePointer && innerWidth >= 700) {
    // hero parallax — only while the hero is on screen, and only in the two-column desktop layout
    const art = $(".hero-art");
    if (art && mq("(min-width: 901px)")) {
      let ax = 0, ay = 0, ap = false, heroOn = true;
      const hero = $("#home");
      if (hero && hasIO) new IntersectionObserver(es => { heroOn = es[es.length - 1].isIntersecting; }).observe(hero);
      addEventListener("pointermove", e => {
        if (!heroOn) return;
        ax = (e.clientX / innerWidth - .5) * 2; ay = (e.clientY / innerHeight - .5) * 2;
        if (ap) return;
        ap = true;
        requestAnimationFrame(() => { ap = false; art.style.transform = `perspective(900px) rotateY(${ax * 8}deg) rotateX(${-ay * 8}deg) translate3d(${ax * 10}px,${ay * 10}px,0)`; });
      }, { passive: true });
    }
    // project-card tilt (on the visual, so it doesn't fight the reveal transition)
    $$(".project-card .project-visual").forEach(v => {
      v.style.transition = "transform .15s ease-out";
      v.addEventListener("pointermove", e => {
        const r = v.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        v.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      v.addEventListener("pointerleave", () => { v.style.transform = ""; });
    });
    // magnetic buttons
    $$(".button, .nav-contact, .circle-link").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---- WhatsApp enquiry form (validates, then opens a pre-filled chat; nothing is stored) ---- */
  const form = $("#enquiry"), status = $("#form-status");
  if (form && status) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const bad = [];
      if (!d.name || !d.name.trim()) bad.push("name");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((d.email || "").trim())) bad.push("email");
      if (!d.message || d.message.trim().length < 10) bad.push("message");
      $$("[aria-invalid]", form).forEach(x => x.removeAttribute("aria-invalid"));
      if (bad.length) {
        bad.forEach(n => { const f = form.elements[n]; if (f) f.setAttribute("aria-invalid", "true"); });
        status.className = "form-status err";
        status.textContent = "Please enter your name, a valid email and a description of at least 10 characters.";
        const first = form.elements[bad[0]]; if (first) first.focus();
        return;
      }
      const text = ["Hi AbhystraX, I'd like to start a project.", "", `Name: ${d.name.trim()}`, `Email: ${d.email.trim()}`,
        `Business: ${(d.business || "").trim() || "-"}`, `Project type: ${d.type}`, `Budget: ${d.budget}`, "", `Description: ${d.message.trim()}`].join("\n");
      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
      status.className = "form-status";
      status.textContent = "WhatsApp should open with your enquiry pre-filled. If it didn't, ";
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "tap here";
      status.append(a, ".");
      window.open(url, "_blank", "noopener");
    });
  }

  /* ---- case-study modal (native <dialog>; falls back to a normal anchor jump if unsupported) ---- */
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
  const dlg = $("#case"), body = $("#case-body");
  if (dlg && body && typeof dlg.showModal === "function") {
    $$("[data-case]").forEach(a => a.addEventListener("click", e => {
      const c = cases[a.dataset.case];
      if (!c) return;
      e.preventDefault();
      body.innerHTML = `<div class="case-cover" style="background:${c.g}"><span><small>CONCEPT PROJECT · ${c.k}</small>${c.t}</span></div>
        <div class="case-body"><div><h3>INTRODUCTION</h3><p>${c.o}</p><h3>CREATIVE DIRECTION</h3><p>${c.d}</p><h3>DESIGN APPROACH</h3><p>${c.a}</p><h3>MOTION &amp; INTERACTION</h3><p>${c.m}</p></div>
        <div><h3>KEY FEATURES</h3><ul>${c.f.map(x => `<li>${x}</li>`).join("")}</ul><h3>TECHNOLOGY</h3><p>HTML · CSS · JavaScript</p>
        <h3>DESKTOP &amp; MOBILE</h3><div class="device-row" aria-hidden="true"><div class="dev dev-desk" style="background:${c.g}"></div><div class="dev dev-phone" style="background:${c.g}"></div></div></div>
        <p class="case-disclaimer">Self-initiated concept project — not commissioned client work.</p></div>`;
      dlg.showModal();
    }));
    const close = $(".case-close", dlg);
    if (close) close.addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  }

  /* ---- floating WhatsApp button: step aside on phones while the enquiry form is on screen ---- */
  const wa = $(".wa-float"), enquiry = $("#enquiry");
  if (wa && enquiry && hasIO) {
    new IntersectionObserver(es => {
      const on = es[es.length - 1].isIntersecting && mq("(max-width: 650px)");
      wa.classList.toggle("is-hidden", on);
    }).observe(enquiry);
  }
})();
