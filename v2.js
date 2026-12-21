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

})();
