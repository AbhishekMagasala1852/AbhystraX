/* AbhystraX — project details, logo preview, and WhatsApp enquiry form */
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

  const projectDestinations = {
    jarvis: { label: "Visit Live Project", url: "https://monumental-kheer-a300ea.netlify.app/" },
    fingerprint: {
      label: "Open Application",
      url: "https://fingerprintquality-mfgnpkey2snxaluce8n2ev.streamlit.app/",
      note: "The Streamlit app may ask you to sign in."
    },
    maya: { label: "Watch MAYA demo", url: "https://www.loom.com/share/3cab9bec0514461d9613c466c4ae9ffe" },
    portfolio: { label: "Visit Website", url: "https://portfolio-of-abhishek-mu.vercel.app/" },
    school: { label: "Visit Website", url: "https://tis-homepage-redesign-one.vercel.app/" }
  };

  const filterButtons = [...document.querySelectorAll("[data-project-filter]")];
  const projectCards = [...document.querySelectorAll(".project-card[data-category]")];
  const filterStatus = document.getElementById("project-filter-status");
  const filterLabels = {
    all: "all",
    "web-development": "Web Development",
    "ai-voice": "AI & Voice",
    "computer-vision": "Computer Vision",
    "data-analytics": "Data & Analytics",
    automation: "Automation"
  };
  const reduceFilterMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let filterRun = 0;
  filterButtons.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.projectFilter;
    const run = ++filterRun;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    projectCards.forEach(card => {
      const visible = filter === "all" || card.dataset.category === filter;
      const projectLink = card.querySelector(".project-open");
      if (visible) {
        visibleCount++;
        card.hidden = false;
        card.inert = false;
        card.removeAttribute("aria-hidden");
        projectLink.tabIndex = 0;
        requestAnimationFrame(() => {
          if (run === filterRun) card.classList.remove("is-filtered-out");
        });
      } else {
        card.classList.add("is-filtered-out");
        card.inert = true;
        card.setAttribute("aria-hidden", "true");
        projectLink.tabIndex = -1;
        if (card.contains(document.activeElement)) button.focus();
        window.setTimeout(() => {
          if (run === filterRun) card.hidden = true;
        }, reduceFilterMotion ? 0 : 240);
      }
    });

    if (filterStatus) {
      const label = filterLabels[filter] || filterLabels.all;
      filterStatus.textContent = filter === "all"
        ? `Showing all ${visibleCount} projects.`
        : `Showing ${visibleCount} ${label} project${visibleCount === 1 ? "" : "s"}.`;
    }
  }));

  const setupDialog = dialog => {
    if (!dialog || typeof dialog.showModal !== "function") return () => {};
    let returnFocus = null;
    const closeButton = dialog.querySelector("[data-dialog-close]");
    if (closeButton) closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    });
    return opener => {
      if (dialog.open) return;
      returnFocus = opener || document.activeElement;
      dialog.showModal();
      document.body.classList.add("dialog-open");
      if (closeButton) closeButton.focus({ preventScroll: true });
    };
  };

  const projectDialog = document.getElementById("project-detail-dialog");
  const openProjectDialog = setupDialog(projectDialog);
  const projectFields = projectDialog ? {
    image: document.getElementById("project-dialog-image"),
    imageNote: document.getElementById("project-dialog-image-note"),
    category: document.getElementById("project-dialog-category"),
    title: document.getElementById("project-dialog-title"),
    status: document.getElementById("project-dialog-status"),
    description: document.getElementById("project-dialog-description"),
    tags: document.getElementById("project-dialog-tags"),
    actions: document.getElementById("project-dialog-actions")
  } : null;

  document.querySelectorAll(".project-open[data-project]").forEach(projectLink => {
    projectLink.addEventListener("click", event => {
      if (!projectDialog || !projectFields || typeof projectDialog.showModal !== "function") return;
      const card = projectLink.closest(".project-card");
      if (!card) return;
      event.preventDefault();
      const image = card.querySelector(".project-image");
      const category = card.querySelector(".project-category");
      const title = card.querySelector(".project-meta h3");
      const status = card.querySelector(".project-status");
      const description = card.querySelector(".project-meta p:not(.project-category)");
      const artworkNote = card.querySelector(".project-art-label");

      projectFields.image.srcset = image.getAttribute("srcset") || "";
      projectFields.image.sizes = "(max-width: 650px) calc(100vw - 40px), 600px";
      projectFields.image.src = image.getAttribute("src");
      projectFields.image.alt = image.alt;
      projectFields.imageNote.textContent = artworkNote ? artworkNote.textContent : "";
      projectFields.category.textContent = category.textContent;
      projectFields.title.textContent = title.textContent;
      projectFields.status.className = status.className;
      projectFields.status.textContent = status.textContent;
      projectFields.description.textContent = description.textContent;
      projectFields.tags.replaceChildren();
      card.querySelectorAll(".project-tags li").forEach(tag => {
        const item = document.createElement("li");
        item.textContent = tag.textContent;
        projectFields.tags.append(item);
      });
      projectFields.actions.replaceChildren();

      const destination = projectDestinations[projectLink.dataset.project];
      if (destination) {
        const link = document.createElement("a");
        link.className = "button button-primary";
        link.href = destination.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = destination.label;
        projectFields.actions.append(link);
        if (destination.note) {
          const note = document.createElement("p");
          note.className = "project-link-note";
          note.textContent = destination.note;
          projectFields.actions.append(note);
        }
      }

      openProjectDialog(projectLink);
    });
  });

  const logoDialog = document.getElementById("logo-preview-dialog");
  const openLogoDialog = setupDialog(logoDialog);
  const brand = document.getElementById("brand-logo-btn");
  if (brand) brand.addEventListener("click", () => openLogoDialog(brand));
})();
