/* Small, dependency-free interactions. Content stays usable without JavaScript. */
(() => {
  "use strict";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = window.matchMedia("(min-width: 761px)");
  const bridge = document.querySelector(".bridge-window");
  const bridgeTrack = document.querySelector(".bridge-track");
  const workflowScroll = document.querySelector(".workflow-scroll");
  const workflowStage = document.querySelector(".workflow-stage");
  const workflowCards = [...document.querySelectorAll(".workflow-card")];
  let scheduled = false;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function renderScroll() {
    scheduled = false;
    const animate =
      desktop.matches && !reducedMotion.matches && innerHeight >= 720;
    document.documentElement.classList.toggle("scroll-motion", animate);
    if (!animate) {
      workflowCards.forEach((card) => card.removeAttribute("aria-hidden"));
      return;
    }

    // Move the whole connection diagram left, bringing the MCP layer and
    // business software into view as this section crosses the viewport.
    const bridgeRect = bridge.getBoundingClientRect();
    const bridgeProgress = clamp(
      (innerHeight * 0.88 - bridgeRect.top) / (innerHeight * 0.85),
      0,
      1,
    );
    const overflow = Math.max(0, bridgeTrack.scrollWidth - bridge.clientWidth);
    bridgeTrack.style.setProperty(
      "--bridge-shift",
      `${-overflow * bridgeProgress}px`,
    );

    // Each new workflow rises from the bottom of the pinned stage.
    const rect = workflowScroll.getBoundingClientRect();
    const distance = Math.max(
      1,
      workflowScroll.offsetHeight - workflowStage.offsetHeight,
    );
    const progress =
      clamp((30 - rect.top) / distance, 0, 1) * (workflowCards.length - 1);
    workflowCards.forEach((card, index) => {
      const entry = clamp(progress - index + 1, 0, 1);
      const y = index === 0 ? 0 : (1 - entry) * 112;
      card.style.setProperty("--card-y", `${y}%`);
      const covered = index < Math.floor(progress);
      card.setAttribute("aria-hidden", String(covered || y > 100));
    });
  }

  function scheduleScroll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(renderScroll);
  }
  addEventListener("scroll", scheduleScroll, { passive: true });
  addEventListener("resize", scheduleScroll, { passive: true });
  function resetMotion() {
    if (!desktop.matches || reducedMotion.matches) {
      workflowCards.forEach((card) => card.removeAttribute("aria-hidden"));
    }
    scheduleScroll();
  }
  desktop.addEventListener("change", resetMotion);
  reducedMotion.addEventListener("change", resetMotion);
  document.fonts.ready.then(scheduleScroll);
  scheduleScroll();

  // Arrow-controlled safeguards carousel, with swipe and keyboard support.
  const viewport = document.querySelector(".governance-viewport");
  const track = document.querySelector(".governance-track");
  const cards = [...track.children];
  const prev = document.querySelector(".circle-arrow.prev");
  const next = document.querySelector(".circle-arrow.next");
  const count = document.querySelector(".slider-count strong");
  const progressLine = document.querySelector(".slider-progress span");
  let slide = 0;
  function showSlide(index) {
    slide = clamp(index, 0, cards.length - 1);
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const offset = Math.min(slide * (cardWidth + gap), maxOffset);
    track.style.transform = `translateX(${-offset}px)`;
    count.textContent = String(slide + 1).padStart(2, "0");
    progressLine.style.width = `${((slide + 1) / cards.length) * 100}%`;
    prev.disabled = slide === 0;
    next.disabled = slide === cards.length - 1;
  }
  prev.addEventListener("click", () => showSlide(slide - 1));
  next.addEventListener("click", () => showSlide(slide + 1));
  viewport.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? cards.length - 1
          : slide + (event.key === "ArrowRight" ? 1 : -1);
    showSlide(index);
  });
  let swipeStart = null;
  viewport.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0];
      swipeStart = { x: touch.clientX, y: touch.clientY };
    },
    { passive: true },
  );
  viewport.addEventListener(
    "touchend",
    (event) => {
      if (!swipeStart) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - swipeStart.x;
      const dy = touch.clientY - swipeStart.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
        showSlide(slide + (dx < 0 ? 1 : -1));
      swipeStart = null;
    },
    { passive: true },
  );
  new ResizeObserver(() => showSlide(slide)).observe(viewport);
  showSlide(0);

  // The same expansion works with hover, focus, and a tap on touchscreens.
  const processCards = [...document.querySelectorAll(".process-card")];
  function openStep(active) {
    processCards.forEach((card) => {
      const open = card === active;
      card.classList.toggle("is-open", open);
      card.querySelector("button").setAttribute("aria-expanded", String(open));
      card
        .querySelector(".process-details")
        .setAttribute("aria-hidden", String(!open));
    });
  }
  processCards.forEach((card) => {
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") openStep(card);
    });
    card
      .querySelector("button")
      .addEventListener("focus", () => openStep(card));
    card
      .querySelector("button")
      .addEventListener("click", () => openStep(card));
  });
  openStep(processCards[0]);

  // Native details supply keyboard activation and work even without this code.
  const faqs = [...document.querySelectorAll(".faq-item")];
  faqs.forEach((item) =>
    item.addEventListener("toggle", () => {
      if (item.open)
        faqs.forEach((other) => {
          if (other !== item) other.open = false;
        });
    }),
  );
})();
