(() => {
  const root = document.documentElement;
  document.body.classList.add("is-loaded");
  const loader = document.getElementById("intro-loader");
  if (!loader || !root.classList.contains("intro-playing")) {
    if (loader) loader.remove();
    root.classList.remove("intro-playing");
    return;
  }

  const canvas = document.getElementById("hero-canvas");
  const context = canvas && canvas.getContext("2d");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");
  const pageElements = [...document.querySelectorAll(".site-header,main,.site-footer,.wa-float,dialog")];
  const previousInert = pageElements.map(element => element.inert);
  pageElements.forEach(element => { element.inert = true; });
  const rings = [
    { radius: .72, height: .19, angle: -.22, speed: .00012, opacity: .48, color: "#7b2ff7" },
    { radius: .86, height: .22, angle: .5, speed: -.00009, opacity: .34, color: "#ff2fd6" },
    { radius: 1, height: .16, angle: -.62, speed: .00007, opacity: .3, color: "#00d4ff" },
    { radius: .62, height: .27, angle: .96, speed: -.00015, opacity: .42, color: "#b185ff" },
  ];
  let reducedMotion = motionPreference.matches;
  let finished = false;
  let finishTimer = 0;
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let stars = [];
  let orbiters = [];
  let frameId = 0;
  let resizeTimer = 0;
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
    const bounds = loader.getBoundingClientRect();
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
    if (finished || document.hidden || reducedMotion) return;
    draw(timestamp);
    frameId = requestAnimationFrame(animate);
  };

  const start = () => {
    if (!finished && !frameId && !document.hidden && !reducedMotion) {
      frameId = requestAnimationFrame(animate);
    }
  };

  const finishForReducedMotion = () => {
    reducedMotion = motionPreference.matches;
    if (reducedMotion) {
      stop();
      finishIntro();
    }
  };
  const handleVisibilityChange = () => {
    if (document.hidden) stop();
    else start();
  };
  const handleResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };
  const handlePointerMove = event => {
    if (reducedMotion) return;
    const bounds = loader.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 18;
    pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 14;
  };
  const handlePointerLeave = () => {
    pointerX = 0;
    pointerY = 0;
  };
  const handleCopyAnimationEnd = event => {
    if (event.animationName === "intro-copy-reveal") finishIntro();
  };
  const finishIntro = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(finishTimer);
    window.clearTimeout(resizeTimer);
    stop();
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("resize", handleResize);
    if (finePointer.matches) {
      loader.removeEventListener("pointermove", handlePointerMove);
      loader.removeEventListener("pointerleave", handlePointerLeave);
    }
    if (motionPreference.removeEventListener) motionPreference.removeEventListener("change", finishForReducedMotion);
    else motionPreference.removeListener(finishForReducedMotion);
    const introNote = loader.querySelector(".intro-note");
    if (introNote) introNote.removeEventListener("animationend", handleCopyAnimationEnd);
    pageElements.forEach((element, index) => { element.inert = previousInert[index]; });
    root.classList.remove("intro-playing");
    const removeLoader = event => {
      if (event.target !== loader || event.propertyName !== "opacity") return;
      loader.removeEventListener("transitionend", removeLoader);
      loader.remove();
    };
    loader.addEventListener("transitionend", removeLoader);
  };

  loader.querySelectorAll(".hero-wordmark-letter").forEach((letter, index) => {
    letter.style.setProperty("--letter-delay", `${.55 + index * .06}s`);
  });
  const introNote = loader.querySelector(".intro-note");
  if (introNote) introNote.addEventListener("animationend", handleCopyAnimationEnd);
  finishTimer = window.setTimeout(finishIntro, 5000);
  if (motionPreference.addEventListener) motionPreference.addEventListener("change", finishForReducedMotion);
  else motionPreference.addListener(finishForReducedMotion);

  if (!canvas || !context) return;
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("resize", handleResize, { passive: true });

  if (finePointer.matches) {
    loader.addEventListener("pointermove", handlePointerMove, { passive: true });
    loader.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  }

  resize();
  if (reducedMotion) finishIntro();
  else start();
})();
