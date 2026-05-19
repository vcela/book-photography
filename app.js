/* ============================================================
   PHOTOGRAPHY OF GREAT MOMENTS — interactions
   - Reveal-on-scroll observer
   - Word/letter splitting (manual via data-split attr at build)
   - Flipbook navigation
   - Mobile bottom nav active state
   - Subtle parallax on gallery items
   ============================================================ */

(function () {
  /* ---------- Reveal-on-scroll ----------
     Strategy: at-rest state is fully visible. The `.in-view` class triggers
     an entry animation. If the document is hidden, browser pauses
     animations at frame 0 (opacity:0) — so we DON'T add `.in-view` while
     hidden; we leave the element in its fully-visible at-rest state and
     animate only the next time it crosses the viewport while visible. */
  const revealTargets = Array.from(document.querySelectorAll("[data-reveal]"));
  const revealPrefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reveal(el) {
    if (document.hidden) {
      // Skip animation; element is already at its at-rest (visible) state.
      el.classList.add("in-view-skipped");
      if (el.dataset.count) animateCount(el);
      return;
    }
    el.classList.add("in-view");
    if (el.querySelector(".reveal-word, .reveal-line")) {
      el.classList.add("is-animating");
    }
    if (el.dataset.count) animateCount(el);
  }

  function resetReveal(el) {
    el.classList.remove("in-view");
    el.classList.remove("is-animating");
  }

  function checkReveals() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const trigger = vh * 0.92;
    for (let i = revealTargets.length - 1; i >= 0; i--) {
      const el = revealTargets[i];
      const r = el.getBoundingClientRect();
      if (r.top < trigger && r.bottom > 0) {
        reveal(el);
        if (el.dataset.replay !== "true") revealTargets.splice(i, 1);
      } else if (el.dataset.replay === "true" && r.top >= vh) {
        el.classList.remove("in-view");
        el.classList.remove("is-animating");
      }
    }
  }

  if (revealPrefersReducedMotion) {
    revealTargets.forEach((el) => {
      el.classList.add("in-view-skipped");
      if (el.dataset.count) animateCount(el);
    });
    revealTargets.length = 0;
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            reveal(el);
            if (el.dataset.replay !== "true") revealObserver.unobserve(el);
          } else if (el.dataset.replay === "true") {
            resetReveal(el);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.02 }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        revealTargets.forEach((el) => {
          if (el.dataset.replay === "true") revealObserver.unobserve(el);
          revealObserver.observe(el);
        });
      }
    });

    setTimeout(() => {
      revealTargets.forEach((el) => {
        if (!el.classList.contains("in-view")) {
          el.classList.add("in-view-skipped");
          if (el.dataset.count) animateCount(el);
        }
      });
    }, 2500);
  } else {
    let raf = 0;
    function schedule() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        checkReveals();
      });
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("scroll", schedule, true);

    checkReveals();
    setTimeout(checkReveals, 80);
    setTimeout(checkReveals, 250);
    setTimeout(() => {
      revealTargets.forEach((el) => {
        el.classList.add("in-view-skipped");
        if (el.dataset.count) animateCount(el);
      });
      revealTargets.length = 0;
    }, 2500);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) setTimeout(checkReveals, 50);
    });
  }

  /* ---------- Stat counter ---------- */
  function animateCount(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = parseFloat(el.dataset.count);
    const dur = 1400;
    const start = performance.now();
    const isInt = Number.isInteger(target);
    function tick(t) {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      const val = target * eased;
      el.firstChild.textContent = isInt ? Math.round(val) : val.toFixed(1);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Flipbook ---------- */
  const pages = Array.from(document.querySelectorAll(".flipbook .page"));
  const totalPages = pages.length;
  let cur = 0; // number of flipped pages
  const counter = document.getElementById("flip-counter");
  const bar = document.getElementById("flip-bar");
  const btnPrev = document.getElementById("flip-prev");
  const btnNext = document.getElementById("flip-next");
  const flipbook = document.querySelector(".flipbook");

  function nextSpread() {
    if (cur >= totalPages) return;
    cur++;
    applyFlip();
  }

  function prevSpread() {
    if (cur <= 0) return;
    cur--;
    applyFlip();
  }

  function applyFlip() {
    pages.forEach((p, i) => {
      if (i < cur) {
        p.classList.add("flipped");
        p.style.zIndex = i + 1; // flipped pages stack behind
      } else {
        p.classList.remove("flipped");
        p.style.zIndex = totalPages - i + 10; // upcoming pages on top
      }
    });
    if (counter) {
      const spread = Math.min(cur + 1, totalPages);
      counter.innerHTML = `<strong>${String(spread).padStart(2, "0")}</strong> &nbsp;/&nbsp; ${String(totalPages).padStart(2, "0")}`;
    }
    if (bar) bar.style.width = `${((cur) / totalPages) * 100}%`;
    if (btnPrev) btnPrev.disabled = cur === 0;
    if (btnNext) btnNext.disabled = cur >= totalPages;
  }
  if (btnPrev) btnPrev.addEventListener("click", prevSpread);
  if (btnNext) btnNext.addEventListener("click", nextSpread);

  const leftPageTargets = document.querySelectorAll(".flipbook .static-left, .flipbook .page .face.back");
  const rightPageTargets = document.querySelectorAll(".flipbook .static-right, .flipbook .page .face.front");

  leftPageTargets.forEach((target) => {
    target.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      prevSpread();
    });
  });

  rightPageTargets.forEach((target) => {
    target.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      nextSpread();
    });
  });

  // keyboard arrows when flipbook is in viewport
  function isFlipFocused() {
    const sec = document.getElementById("preview");
    if (!sec) return false;
    const r = sec.getBoundingClientRect();
    return r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
  }
  window.addEventListener("keydown", (e) => {
    if (!isFlipFocused()) return;
    if (e.key === "ArrowRight") nextSpread();
    if (e.key === "ArrowLeft") prevSpread();
  });
  applyFlip();

  /* ---------- Mobile dock active state ---------- */
  const dockBtns = document.querySelectorAll(".dock button[data-target]");
  const sections = Array.from(document.querySelectorAll("section[id], footer[id]"));
  const dockMap = {};
  dockBtns.forEach((b) => (dockMap[b.dataset.target] = b));
  let dockTicking = false;

  function updateDock() {
    const mid = window.innerHeight / 2;
    let active = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { active = s.id; break; }
    }
    if (!active && sections[0]) {
      // before first section
      const r = sections[0].getBoundingClientRect();
      if (r.top > mid) active = sections[0].id;
    }
    dockBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.target === active));
  }
  window.addEventListener("scroll", () => {
    if (dockTicking) return;
    dockTicking = true;
    requestAnimationFrame(() => {
      dockTicking = false;
      updateDock();
    });
  }, { passive: true });
  updateDock();

  dockBtns.forEach((b) =>
    b.addEventListener("click", () => {
      const el = document.getElementById(b.dataset.target);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    })
  );

  function setupMobileTrackSlider({
    trackSelector,
    slideSelector,
    prevSelector,
    nextSelector,
    dotSelector,
    mobileMaxWidth,
  }) {
    const track = document.querySelector(trackSelector);
    if (!track) return;

    const slides = Array.from(track.querySelectorAll(slideSelector));
    const prev = document.querySelector(prevSelector);
    const next = document.querySelector(nextSelector);
    const dots = Array.from(document.querySelectorAll(dotSelector));
    let dragState = null;

    function isMobile() {
      return window.innerWidth <= mobileMaxWidth;
    }

    function getIndex() {
      if (!slides.length) return 0;
      const trackRect = track.getBoundingClientRect();
      const trackCenter = trackRect.left + trackRect.width / 2;
      let closestIndex = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      slides.forEach((slide, index) => {
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const distance = Math.abs(slideCenter - trackCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = index;
        }
      });

      return closestIndex;
    }

    function scrollToIndex(index, behavior = "smooth") {
      const slide = slides[index];
      if (!slide) return;
      const targetLeft = Math.max(0, slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2);
      track.scrollTo({ left: targetLeft, behavior });
    }

    function updateControls() {
      const index = getIndex();
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === index;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    track.addEventListener("pointerdown", (e) => {
      if (!isMobile()) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startScrollLeft: track.scrollLeft,
      };
      track.classList.add("is-dragging");
      track.setPointerCapture(e.pointerId);
    });

    track.addEventListener("pointermove", (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const deltaX = e.clientX - dragState.startX;
      track.scrollLeft = dragState.startScrollLeft - deltaX;
    });

    function releaseDrag(e) {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      track.classList.remove("is-dragging");
      if (track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
      dragState = null;
      requestAnimationFrame(() => {
        scrollToIndex(getIndex());
      });
    }

    track.addEventListener("pointerup", releaseDrag);
    track.addEventListener("pointercancel", releaseDrag);
    track.addEventListener("lostpointercapture", () => {
      track.classList.remove("is-dragging");
      dragState = null;
    });

    track.addEventListener("scroll", () => {
      if (!isMobile()) return;
      requestAnimationFrame(updateControls);
    }, { passive: true });

    if (prev) prev.addEventListener("click", () => scrollToIndex(Math.max(0, getIndex() - 1)));
    if (next) next.addEventListener("click", () => scrollToIndex(Math.min(slides.length - 1, getIndex() + 1)));
    dots.forEach((dot, index) => dot.addEventListener("click", () => scrollToIndex(index)));

    window.addEventListener("resize", () => {
      updateControls();
      if (isMobile()) {
        scrollToIndex(getIndex(), "auto");
      }
    });

    updateControls();
  }

  /* ---------- Mobile testimonials drag slider ---------- */
  setupMobileTrackSlider({
    trackSelector: ".tcards",
    slideSelector: ".tcard",
    prevSelector: ".tcontrol-prev",
    nextSelector: ".tcontrol-next",
    dotSelector: ".tcontrol-dot",
    mobileMaxWidth: 980,
  });

  /* ---------- Mobile gallery drag slider ---------- */
  setupMobileTrackSlider({
    trackSelector: ".gallery-grid",
    slideSelector: ".gallery-item, .gallery-quote",
    prevSelector: ".gcontrol-prev",
    nextSelector: ".gcontrol-next",
    dotSelector: ".gcontrol-dot",
    mobileMaxWidth: 880,
  });

  /* ---------- Mobile buy slider ---------- */
  setupMobileTrackSlider({
    trackSelector: ".editions",
    slideSelector: ".edition",
    prevSelector: ".bcontrol-prev",
    nextSelector: ".bcontrol-next",
    dotSelector: ".bcontrol-dot",
    mobileMaxWidth: 980,
  });

  /* ---------- Subtle parallax on gallery ---------- */
  const galItems = document.querySelectorAll(".gallery-item img");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const vh = window.innerHeight;
      galItems.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const offset = ((center - vh / 2) / vh) * -20; // px
        img.style.transform = `translateY(${offset.toFixed(1)}px) scale(1.08)`;
      });
      ticking = false;
    });
  }
  if (
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    window.matchMedia("(min-width: 881px)").matches
  ) {
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Form: just prevent default ---------- */
  document.querySelectorAll("form[data-fake]").forEach((f) =>
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = f.querySelector("button");
      if (btn) {
        const t = btn.textContent;
        btn.textContent = "Thanks ✦ check your inbox";
        setTimeout(() => (btn.textContent = t), 2400);
        f.reset();
      }
    })
  );

  /* ---------- Year ---------- */
  const y = document.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();
})();
