document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  const progress = document.querySelector(".scroll-progress");
  const cursorGlow = document.querySelector(".cursor-glow");
  const year = document.querySelector("#year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("is-open");
      }
    });
  }

  // Scroll progress indicator
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${amount}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Soft pointer light on devices with a fine pointer
  if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", event => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  // Motion enhancement: GSAP is optional; reveal content immediately if unavailable.
  const revealTargets = document.querySelectorAll(
    ".intro-content, .project-card, .service-item, .studio-art, .studio-copy, .process-grid article"
  );

  if (!reduceMotion && window.gsap) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".hero-copy > *", {
      y: 24, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.12
    });

    gsap.from(".hero-art", {
      opacity: 0, scale: 0.88, rotate: -8, duration: 1.4, ease: "power3.out", delay: 0.2
    });

    revealTargets.forEach(element => {
      gsap.from(element, {
        y: 35,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true }
      });
    });

    gsap.to(".art-orbit", {
      rotate: "+=360",
      duration: 65,
      ease: "none",
      repeat: -1,
      transformOrigin: "50% 50%"
    });
    gsap.to(".art-core", {
      y: -12, duration: 3.5, yoyo: true, repeat: -1, ease: "sine.inOut"
    });
    gsap.to(".studio-planet", {
      y: -10, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut"
    });
  } else {
    revealTargets.forEach(element => {
      element.style.opacity = "1";
      element.style.transform = "none";
    });
  }
});
