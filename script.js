(() => {
  const hero = document.getElementById("home");
  const canvas = document.getElementById("hero-canvas");
  const context = canvas && canvas.getContext("2d");
  document.body.classList.add("is-loaded");
  if (!hero || !canvas || !context) return;

  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");
  const rings = [
    { radius: .72, height: .19, angle: -.22, speed: .00012, opacity: .48, color: "#7b2ff7" },
    { radius: .86, height: .22, angle: .5, speed: -.00009, opacity: .34, color: "#ff2fd6" },
    { radius: 1, height: .16, angle: -.62, speed: .00007, opacity: .3, color: "#00d4ff" },
    { radius: .62, height: .27, angle: .96, speed: -.00015, opacity: .42, color: "#b185ff" },
  ];
  let reducedMotion = motionPreference.matches;
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let stars = [];
  let orbiters = [];
  let frameId = 0;
  let resizeTimer = 0;
  let inView = true;
  let startTime = performance.now();
  let pointerX = 0;
  let pointerY = 0;
  let parallaxX = 0;
  let parallaxY = 0;

  const makeStars = () => {
    const mobile = width < 650;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
    // Keep the particle budget smaller on phones and lower-core devices.
    const count = mobile ? 34 : lowPower ? 56 : 88;
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.1 + .35,
      driftX: (Math.random() - .5) * .09,
      driftY: (Math.random() - .5) * .09,
      phase: Math.random() * Math.PI * 2,
      color: ["#ffffff", "#bda9ff", "#83eaff"][Math.floor(Math.random() * 3)],
    }));
    orbiters = Array.from({ length: mobile ? 9 : 14 }, (_, index) => ({
      angle: (index / (mobile ? 9 : 14)) * Math.PI * 2,
      radius: .78 + Math.random() * .22,
      size: Math.random() * 1.5 + .8,
      speed: index % 2 ? .00024 : -.00018,
      color: index % 3 ? "#00d4ff" : "#ff2fd6",
    }));
  };

  const resize = () => {
    const bounds = hero.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    makeStars();
    if (reducedMotion) draw(startTime);
  };

  const drawStars = elapsed => {
    stars.forEach(star => {
      if (!reducedMotion) {
        star.x += star.driftX;
        star.y += star.driftY;
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;
      }

      const twinkle = reducedMotion ? .56 : .2 + (Math.sin(elapsed * .0014 + star.phase) + 1) * .29;
      context.globalAlpha = twinkle;
      context.fillStyle = star.color;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  };

  const drawVortex = (elapsed, reveal) => {
    if (reveal <= 0) return;

    const radius = Math.min(width * .43, height * .42, 470);
    const centerX = width / 2;
    const centerY = height * .49;
    context.save();
    context.globalCompositeOperation = "screen";
    context.globalAlpha = reveal;

    // Independent angular velocities create the slow, layered orbit.
    rings.forEach(ring => {
      const rotation = ring.angle + (reducedMotion ? 0 : elapsed * ring.speed);
      const ringRadius = radius * ring.radius;
      const gradient = context.createLinearGradient(centerX - ringRadius, centerY, centerX + ringRadius, centerY);
      gradient.addColorStop(0, "rgba(123,47,247,0)");
      gradient.addColorStop(.27, ring.color);
      gradient.addColorStop(.56, "#ff2fd6");
      gradient.addColorStop(.8, "#00d4ff");
      gradient.addColorStop(1, "rgba(0,212,255,0)");

      context.beginPath();
      context.ellipse(centerX, centerY, ringRadius, ringRadius * ring.height, rotation, 0, Math.PI * 2);
      context.strokeStyle = gradient;
      context.globalAlpha = reveal * ring.opacity;
      context.lineWidth = 1.25;
      context.shadowColor = ring.color;
      context.shadowBlur = 15;
      context.stroke();
    });

    const coreRadius = radius * .26;
    const core = context.createRadialGradient(centerX, centerY, coreRadius * .12, centerX, centerY, coreRadius);
    core.addColorStop(0, "rgba(0,0,0,.98)");
    core.addColorStop(.65, "rgba(2,3,12,.92)");
    core.addColorStop(.82, "rgba(123,47,247,.26)");
    core.addColorStop(1, "rgba(0,212,255,0)");
    context.globalAlpha = reveal;
    context.shadowBlur = 0;
    context.fillStyle = core;
    context.beginPath();
    context.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
    context.fill();

    orbiters.forEach(dot => {
      const angle = dot.angle + (reducedMotion ? 0 : elapsed * dot.speed);
      const x = centerX + Math.cos(angle) * radius * dot.radius;
      const y = centerY + Math.sin(angle) * radius * .23;
      context.fillStyle = dot.color;
      context.shadowColor = dot.color;
      context.shadowBlur = 10;
      context.beginPath();
      context.arc(x, y, dot.size, 0, Math.PI * 2);
      context.fill();
    });

    context.restore();
  };

  function draw(timestamp) {
    const elapsed = reducedMotion ? 0 : timestamp - startTime;
    const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, (elapsed - 650) / 1150));
    if (!reducedMotion && finePointer.matches) {
      parallaxX += (pointerX - parallaxX) * .045;
      parallaxY += (pointerY - parallaxY) * .045;
    } else {
      parallaxX = 0;
      parallaxY = 0;
    }

    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(parallaxX, parallaxY);
    drawStars(elapsed);
    drawVortex(elapsed, reveal);
    context.restore();
  }

  const stop = () => {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const animate = timestamp => {
    frameId = 0;
    if (document.hidden || !inView || reducedMotion) return;
    draw(timestamp);
    frameId = requestAnimationFrame(animate);
  };

  const start = () => {
    if (!frameId && !document.hidden && inView && !reducedMotion) {
      frameId = requestAnimationFrame(animate);
    }
  };

  const setReducedMotion = () => {
    reducedMotion = motionPreference.matches;
    if (reducedMotion) {
      hero.classList.remove("is-animating");
      stop();
      draw(startTime);
    } else {
      startTime = performance.now();
      hero.classList.add("is-animating");
      start();
    }
  };

  hero.querySelectorAll(".hero-wordmark-letter").forEach((letter, index) => {
    letter.style.setProperty("--letter-delay", `${1.5 + index * .075}s`);
  });
  resize();
  if (!reducedMotion) hero.classList.add("is-animating");
  else draw(startTime);

  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousScrollBehavior;

    stop();
    inView = true;
    startTime = performance.now();
    reducedMotion = motionPreference.matches;
    hero.classList.remove("is-animating");
    void hero.offsetWidth;
    if (reducedMotion) {
      draw(startTime);
      return;
    }
    hero.classList.add("is-animating");
    start();
  });

  if ("IntersectionObserver" in window) {
    // Stop painting once the hero leaves view; restart when it returns.
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    }, { threshold: .05 });
    observer.observe(hero);
  }

  if (motionPreference.addEventListener) motionPreference.addEventListener("change", setReducedMotion);
  else motionPreference.addListener(setReducedMotion);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  }, { passive: true });

  if (finePointer.matches) {
    hero.addEventListener("pointermove", event => {
      if (reducedMotion) return;
      const bounds = hero.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 18;
      pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 14;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      pointerX = 0;
      pointerY = 0;
    }, { passive: true });
  }

  start();
})();
