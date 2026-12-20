/* AbhystraX 2.0 — case studies, WhatsApp enquiry form, logo reveal */
(() => {
  const WA = "917287854773";
  const form = document.getElementById("enquiry"), status = document.getElementById("form-status");

  // Logo click -> cosmic reveal animation
  const brand = document.getElementById("brandTrigger");
  const logoReveal = document.getElementById("logoReveal");
  let revealTimer;
  if (brand && logoReveal) {
    brand.addEventListener("click", e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      logoReveal.classList.remove("is-active");
      void logoReveal.offsetWidth; // restart animation
      logoReveal.classList.add("is-active");
      clearTimeout(revealTimer);
      revealTimer = setTimeout(() => logoReveal.classList.remove("is-active"), 2400);
    });
    logoReveal.addEventListener("click", () => {
      clearTimeout(revealTimer);
      logoReveal.classList.remove("is-active");
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") logoReveal.classList.remove("is-active");
    });
  }

  // Enquiry form: validates, then opens a pre-filled WhatsApp chat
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
    e.preventDefault(); const c = cases[a.dataset.case]; if (!c || !dlg.showModal) return;
    body.innerHTML = `<div class="case-cover" style="background:${c.g}"><span><small>CONCEPT PROJECT · ${c.k}</small>${c.t}</span></div>
      <div class="case-body"><div><h3>INTRODUCTION</h3><p>${c.o}</p><h3>CREATIVE DIRECTION</h3><p>${c.d}</p><h3>DESIGN APPROACH</h3><p>${c.a}</p><h3>MOTION &amp; INTERACTION</h3><p>${c.m}</p></div>
      <div><h3>KEY FEATURES</h3><ul>${c.f.map(x => `<li>${x}</li>`).join("")}</ul><h3>TECHNOLOGY</h3><p>HTML · CSS · JavaScript · GSAP</p>
      <h3>DESKTOP &amp; MOBILE</h3><div class="device-row" aria-hidden="true"><div class="dev dev-desk" style="background:${c.g}"></div><div class="dev dev-phone" style="background:${c.g}"></div></div></div>
      <p class="case-disclaimer">Self-initiated concept project — not commissioned client work.</p></div>`;
    dlg.showModal();
  }));
  if (dlg) { dlg.querySelector(".case-close").addEventListener("click", () => dlg.close()); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); }

})();
