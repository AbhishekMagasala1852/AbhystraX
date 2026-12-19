/* AbhystraX 2.0 — case studies, enquiry form, contact links, scroll reveals */
/* ====== EDIT THESE ====== */
const CONFIG = {
  email: "YOUR_EMAIL@example.com",   // your real business email
  whatsapp: "91XXXXXXXXXX",          // country code + number, digits only (e.g. 919876543210)
  formEndpoint: ""                   // optional: a Formspree/Basin URL for real form posting
};
/* ======================== */
(() => {
  const ok = v => v && !/YOUR_|XXXX/.test(v);
  const hasWA = ok(CONFIG.whatsapp), hasMail = ok(CONFIG.email);

  // Contact buttons
  document.querySelectorAll("[data-contact]").forEach(a => {
    const t = a.dataset.contact;
    if (t === "whatsapp" && hasWA) { a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hi AbhystraX, I'd like to discuss a website project.")}`; a.target = "_blank"; a.rel = "noopener"; }
    else if (t === "email" && hasMail) a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Project enquiry - AbhystraX")}`;
    else a.addEventListener("click", e => { e.preventDefault(); document.getElementById("form-status").textContent = `${t === "email" ? "Email" : "WhatsApp"} isn't configured yet (site owner: edit CONFIG in v2.js).`; document.getElementById("form-status").className = "form-status err"; });
  });

  // Enquiry form: real submission only if an endpoint exists; otherwise opens WhatsApp/email pre-filled
  const form = document.getElementById("enquiry"), status = document.getElementById("form-status");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const text = `Name: ${d.name}\nProject type: ${d.type}\nBudget: ${d.budget}\n\n${d.message}`;
    const say = (m, err) => { status.textContent = m; status.className = "form-status" + (err ? " err" : ""); };
    if (CONFIG.formEndpoint) {
      try {
        const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(d) });
        if (!r.ok) throw new Error(r.status);
        form.reset(); say("Thanks — your enquiry was sent.");
      } catch { say("Sorry, sending failed. Please use the WhatsApp or email buttons.", true); }
    } else if (hasWA) { open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); say("Opening WhatsApp with your details pre-filled…"); }
    else if (hasMail) { location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Project enquiry - AbhystraX")}&body=${encodeURIComponent(text)}`; say("Opening your email app…"); }
    else say("Contact details aren't configured yet (site owner: edit CONFIG in v2.js).", true);
  });

  // Case studies
  const cases = {
    nova: { k: "ARCHITECTURE & INTERIORS", t: "Nova Form", g: "linear-gradient(135deg,#d4a8ff,#8956da 48%,#3e2679)",
      o: "A concept website for a fictional architecture and interior design studio, focused on calm space, material detail and a premium enquiry flow.",
      d: "Soft violet light, large editorial type and generous whitespace so photography-led work can lead.",
      f: ["Full-bleed project gallery", "Before/after style reveal sections", "Service and enquiry flow"], m: "Parallax image layers, scroll-driven section reveals, hover previews on project tiles." },
    object: { k: "PRODUCT & FURNITURE", t: "Object / 09", g: "radial-gradient(circle at 50% 40%,#435b8b,#17253e 55%,#0d1225)",
      o: "A concept storefront for a fictional premium product and furniture brand, built to make single objects feel collectible.",
      d: "Dark stage, cool metallic highlights and large product-first compositions.",
      f: ["Product spotlight with detail zoom", "Collection grid with quick filters", "Clean, distraction-free product pages"], m: "Pointer-tilt product cards, smooth image transitions, animated collection filters." },
    echo: { k: "MUSIC & LIFESTYLE", t: "Echo House", g: "linear-gradient(145deg,#f0b3d9,#b44f99 55%,#552c77)",
      o: "A concept brand site for a fictional music and lifestyle collective: releases, events and community in one expressive space.",
      d: "Warm magenta gradients, concentric ring motifs and bold type that follows the rhythm of the page.",
      f: ["Release and event highlights", "Sticky mini-player style navigation", "Newsletter sign-up section"], m: "Pulse-ring animations, marquee text, scroll-linked colour shifts." }
  };
  const dlg = document.getElementById("case"), body = document.getElementById("case-body");
  document.querySelectorAll("[data-case]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); const c = cases[a.dataset.case]; if (!c || !dlg.showModal) return;
    body.innerHTML = `<div class="case-cover" style="background:${c.g}"><span><small>CONCEPT PROJECT · ${c.k}</small>${c.t}</span></div>
      <div class="case-body"><div><h4>OVERVIEW</h4><p>${c.o}</p><h4>DESIGN DIRECTION</h4><p>${c.d}</p><h4>MOTION &amp; INTERACTION</h4><p>${c.m}</p></div>
      <div><h4>KEY FEATURES</h4><ul>${c.f.map(x => `<li>${x}</li>`).join("")}</ul><h4>TECHNOLOGY</h4><p>HTML · CSS · JavaScript · GSAP</p>
      <h4>DESKTOP &amp; MOBILE</h4><div class="device-row" aria-hidden="true"><div class="dev dev-desk" style="background:${c.g}"></div><div class="dev dev-phone" style="background:${c.g}"></div></div></div>
      <p class="case-disclaimer">Self-initiated concept project — not commissioned client work.</p></div>`;
    dlg.showModal();
  }));
  if (dlg) { dlg.querySelector(".case-close").addEventListener("click", () => dlg.close()); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); }

  // Scroll reveals for new sections (content stays visible if GSAP is missing)
  addEventListener("load", () => {
    if (!window.gsap || !window.ScrollTrigger || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll(".sec-head, .price-card, .faq-list details, .founder, .enquiry, .contact-actions").forEach((el, i) =>
      gsap.from(el, { y: 30, opacity: 0, duration: .8, ease: "power2.out", delay: (i % 3) * .08, scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
  });
})();
