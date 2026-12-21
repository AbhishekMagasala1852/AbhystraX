/* AbhystraX — core UI (no animation library): nav, scroll progress, pointer light, reveals, offscreen pausing */
(() => {
  const $ = s => document.querySelector(s), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  const syncPageVisibility = () => document.body.classList.toggle("page-hidden", document.hidden);
  document.addEventListener("visibilitychange", syncPageVisibility);
  syncPageVisibility();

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
    // Safety net: anything on screen or already scrolled past is always shown (covers fast scrolls and anchor jumps)
    let st; const sweep = () => document.querySelectorAll(".rv:not(.in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .9) { el.classList.add("in"); io.unobserve(el); } });
    addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(sweep, 120); }, { passive: true });
  }

  // Pause looping decorative animations while offscreen
  const ps = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("paused", !en.isIntersecting)));
  document.querySelectorAll(".hero,.previous-hero,.studio-art").forEach(el => ps.observe(el));
})();
