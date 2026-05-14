/**
 * Mangalam HDPE — page interactions
 * - Sticky leader strip after first fold; hides on scroll up
 * - Hero carousel + circular zoom lens + thumbnail hover preview
 * - Modals (brochure / quote) with backdrop blur
 * - Nav dropdown aria-expanded sync
 */

(function () {
  "use strict";

  /* ---------- config ---------- */

  const ZOOM_LEVEL = 2.2;
  const LENS_SIZE = 130;
  const SCROLL_DELTA = 6;

  const carouselImages = [
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1600&auto=format&fit=crop",
  ];

  /* ---------- elements ---------- */

  const siteHeader = document.getElementById("siteHeader");
  const stickyLeader = document.getElementById("stickyLeader");
  const firstFold = document.getElementById("firstFold");
  const mainImage = document.getElementById("mainImage");
  const carouselStage = document.getElementById("carouselStage");
  const zoomLens = document.getElementById("zoomLens");
  const thumbStrip = document.getElementById("thumbStrip");
  const thumbs = thumbStrip ? thumbStrip.querySelectorAll(".thumb") : [];
  const thumbPreview = document.getElementById("thumbPreview");
  const thumbPreviewImg = document.getElementById("thumbPreviewImg");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const brochureModal = document.getElementById("brochureModal");
  const quoteModal = document.getElementById("quoteModal");

  let currentIndex = 0;
  let lastScrollY = window.scrollY || 0;
  let thumbPreviewTimer = null;

  /* ---------- first-fold threshold ---------- */

  function getFoldTrigger() {
    if (!firstFold) return window.innerHeight;
    const rect = firstFold.getBoundingClientRect();
    return rect.top + window.scrollY + rect.height;
  }

  /* ---------- sticky leader + header shadow ---------- */

  function onScroll() {
    const y = window.scrollY || 0;
    const delta = y - lastScrollY;
    const goingDown = delta > SCROLL_DELTA;
    const goingUp = delta < -SCROLL_DELTA;
    const foldTrigger = getFoldTrigger();

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", y > 12);
    }

    if (stickyLeader && firstFold) {
      if (y < 24) {
        stickyLeader.classList.remove("is-visible");
        stickyLeader.setAttribute("aria-hidden", "true");
      } else if (y >= foldTrigger && goingDown) {
        stickyLeader.classList.add("is-visible");
        stickyLeader.setAttribute("aria-hidden", "false");
      } else if (goingUp) {
        stickyLeader.classList.remove("is-visible");
        stickyLeader.setAttribute("aria-hidden", "true");
      }
    }

    lastScrollY = y;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    lastScrollY = window.scrollY || 0;
    onScroll();
  });
  onScroll();

  /* ---------- nav dropdown (aria-expanded for assistive tech) ---------- */

  var navDropdown = document.querySelector(".nav-links .dropdown");
  var dropdownTrigger = navDropdown ? navDropdown.querySelector(".dropdown__trigger") : null;
  if (navDropdown && dropdownTrigger) {
    function setDropdownExpanded(open) {
      dropdownTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    }
    navDropdown.addEventListener("mouseenter", function () {
      setDropdownExpanded(true);
    });
    navDropdown.addEventListener("mouseleave", function () {
      setDropdownExpanded(false);
    });
    navDropdown.addEventListener("focusin", function () {
      setDropdownExpanded(true);
    });
    navDropdown.addEventListener("focusout", function (e) {
      if (!navDropdown.contains(e.relatedTarget)) {
        setDropdownExpanded(false);
      }
    });
  }

  /* ---------- carousel ---------- */

  function setActiveThumb(index) {
    thumbs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === index);
    });
  }

  function updateCarousel(index) {
    currentIndex = (index + carouselImages.length) % carouselImages.length;
    if (mainImage) {
      mainImage.src = carouselImages[currentIndex];
    }
    setActiveThumb(currentIndex);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      updateCarousel(currentIndex - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      updateCarousel(currentIndex + 1);
    });
  }

  thumbs.forEach(function (thumb, index) {
    thumb.addEventListener("click", function () {
      updateCarousel(index);
    });

    thumb.addEventListener("mouseenter", function () {
      if (!thumbPreview || !thumbPreviewImg) return;
      thumbPreviewImg.src = thumb.getAttribute("src").replace("w=400", "w=1200");
      thumbPreview.classList.add("is-open");
      thumbPreview.setAttribute("aria-hidden", "false");
      if (thumbPreviewTimer) clearTimeout(thumbPreviewTimer);
    });

    thumb.addEventListener("mouseleave", function () {
      if (thumbPreviewTimer) clearTimeout(thumbPreviewTimer);
      thumbPreviewTimer = setTimeout(function () {
        if (thumbPreview) {
          thumbPreview.classList.remove("is-open");
          thumbPreview.setAttribute("aria-hidden", "true");
        }
      }, 160);
    });
  });

  /* ---------- zoom lens (desktop hover) ---------- */

  function hideLens() {
    if (!zoomLens) return;
    zoomLens.classList.remove("is-active");
    zoomLens.setAttribute("aria-hidden", "true");
    if (carouselStage) carouselStage.classList.remove("is-zooming");
  }

  function positionLens(clientX, clientY) {
    if (!mainImage || !zoomLens || !carouselStage) return;

    const imgRect = mainImage.getBoundingClientRect();
    const stageRect = carouselStage.getBoundingClientRect();

    if (
      clientX < imgRect.left ||
      clientX > imgRect.right ||
      clientY < imgRect.top ||
      clientY > imgRect.bottom
    ) {
      hideLens();
      return;
    }

    const rx = clientX - imgRect.left;
    const ry = clientY - imgRect.top;

    const half = LENS_SIZE / 2;
    let lensLeft = rx - half;
    let lensTop = ry - half;

    lensLeft = Math.max(0, Math.min(lensLeft, imgRect.width - LENS_SIZE));
    lensTop = Math.max(0, Math.min(lensTop, imgRect.height - LENS_SIZE));

    const offsetLeft = imgRect.left - stageRect.left + lensLeft;
    const offsetTop = imgRect.top - stageRect.top + lensTop;

    zoomLens.style.width = LENS_SIZE + "px";
    zoomLens.style.height = LENS_SIZE + "px";
    zoomLens.style.left = offsetLeft + "px";
    zoomLens.style.top = offsetTop + "px";

    const bgW = imgRect.width * ZOOM_LEVEL;
    const bgH = imgRect.height * ZOOM_LEVEL;
    const bx = (lensLeft / imgRect.width) * bgW;
    const by = (lensTop / imgRect.height) * bgH;

    zoomLens.style.backgroundImage = 'url("' + mainImage.src + '")';
    zoomLens.style.backgroundSize = bgW + "px " + bgH + "px";
    zoomLens.style.backgroundPosition = -bx + "px " + -by + "px";

    zoomLens.classList.add("is-active");
    zoomLens.setAttribute("aria-hidden", "false");
    carouselStage.classList.add("is-zooming");
  }

  if (carouselStage && mainImage && zoomLens) {
    carouselStage.addEventListener(
      "mousemove",
      function (e) {
        if (e.target.closest(".slider-btn")) {
          hideLens();
          return;
        }
        positionLens(e.clientX, e.clientY);
      },
      { passive: true }
    );
    carouselStage.addEventListener("mouseleave", hideLens);
  }

  /* ---------- modals ---------- */

  function openModal(which, opts) {
    opts = opts || {};
    var el = which === "brochure" ? brochureModal : quoteModal;
    if (!el) return;
    if (which === "brochure") {
      var fe = document.getElementById("brochure-email");
      if (fe && opts.email) fe.value = opts.email;
    }
    el.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModals() {
    [brochureModal, quoteModal].forEach(function (el) {
      if (!el) return;
      el.classList.remove("is-open");
    });
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openModal(btn.getAttribute("data-open-modal"), {});
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (node) {
    node.addEventListener("click", closeModals);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModals();
  });

  /* ---------- applications horizontal scroller ---------- */

  var appScroller = document.getElementById("appScroller");
  var appPrev = document.getElementById("appPrev");
  var appNext = document.getElementById("appNext");

  function scrollApplications(dir) {
    if (!appScroller) return;
    var card = appScroller.querySelector(".app-card");
    var step = (card ? card.offsetWidth : 320) + 18;
    appScroller.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  if (appPrev) appPrev.addEventListener("click", function () { scrollApplications(-1); });
  if (appNext) appNext.addEventListener("click", function () { scrollApplications(1); });

  /* ---------- manufacturing process (tabs + image carousel) ---------- */

  var processSteps = [
    {
      label: "Raw Material",
      title: "High-Grade Raw Material Selection",
      text:
        "Virgin PE100 resin is sourced from approved suppliers, validated for density, melt flow index, and batch traceability before entering the extrusion line.",
      bullets: ["PE100 grade material", "Optimal molecular weight distribution"],
      images: [
        "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Extrusion",
      title: "Precision Single-Screw Extrusion",
      text:
        "Controlled melt temperature and screw speed homogenise the melt, delivering stable output to the die for consistent wall thickness across the profile.",
      bullets: ["Tight temperature control", "Stable throughput monitoring"],
      images: [
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Cooling",
      title: "Controlled Cooling & Crystallisation",
      text:
        "Calibrated spray and immersion cooling stabilise the pipe geometry while promoting proper crystallisation for long-term mechanical performance.",
      bullets: ["Uniform cooling zones", "Reduced residual stress"],
      images: [
        "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Sizing",
      title: "Vacuum Sizing & Dimensional Control",
      text:
        "Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains roundness and uniform wall thickness along the length.",
      bullets: ["OD / wall thickness monitoring", "Inline gauging feedback"],
      images: [
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Quality Control",
      title: "In-Process Quality Control",
      text:
        "Samples are checked for impact resistance, ovality, and surface finish; non-conforming lengths are segregated and documented for corrective action.",
      bullets: ["Impact &amp; MFI checks", "Traceable batch records"],
      images: [
        "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Marking",
      title: "Laser & Inkjet Marking",
      text:
        "Production date, standard references, and manufacturer details are applied in compliance with marking norms for downstream identification.",
      bullets: ["Standard-compliant legends", "Readable contrast on PE surface"],
      images: [
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Cutting",
      title: "Accurate Length Cutting",
      text:
        "Planetary or flying cutters deliver square ends at specified coil or bar lengths, ready for socket preparation or coiling stations.",
      bullets: ["Length tolerance control", "Clean chip removal"],
      images: [
        "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1200&auto=format&fit=crop",
      ],
    },
    {
      label: "Packaging",
      title: "Coiling, Strapping & Dispatch",
      text:
        "Finished pipes are coiled or stacked, strapped, labelled, and staged for dispatch with loading checks to protect product integrity in transit.",
      bullets: ["Coil stability &amp; strapping pattern", "Dispatch documentation"],
      images: [
        "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop",
      ],
    },
  ];

  var processTabsEl = document.getElementById("processTabs");
  var processTitleEl = document.getElementById("processTitle");
  var processTextEl = document.getElementById("processText");
  var processBulletsEl = document.getElementById("processBullets");
  var processImageEl = document.getElementById("processImage");
  var processPrev = document.getElementById("processPrev");
  var processNext = document.getElementById("processNext");

  var activeProcessStep = 0;
  var processImageIdx = 0;

  function renderProcessBullets(items) {
    if (!processBulletsEl) return;
    processBulletsEl.innerHTML = "";
    items.forEach(function (text) {
      var li = document.createElement("li");
      li.innerHTML = text;
      processBulletsEl.appendChild(li);
    });
  }

  function updateProcessImage() {
    if (!processImageEl) return;
    var imgs = processSteps[activeProcessStep].images;
    var n = imgs.length;
    processImageIdx = ((processImageIdx % n) + n) % n;
    processImageEl.src = imgs[processImageIdx];
  }

  function renderProcessStep() {
    var step = processSteps[activeProcessStep];
    if (processTitleEl) processTitleEl.textContent = step.title;
    if (processTextEl) processTextEl.innerHTML = step.text;
    renderProcessBullets(step.bullets);
    processImageIdx = 0;
    updateProcessImage();

    if (processTabsEl) {
      var btns = processTabsEl.querySelectorAll(".process-tab");
      btns.forEach(function (b, i) {
        b.classList.toggle("is-active", i === activeProcessStep);
        b.setAttribute("aria-pressed", i === activeProcessStep ? "true" : "false");
      });
    }
  }

  function buildProcessTabs() {
    if (!processTabsEl) return;
    processTabsEl.innerHTML = "";
    processSteps.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "process-tab" + (i === 0 ? " is-active" : "");
      b.textContent = s.label;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        activeProcessStep = i;
        renderProcessStep();
      });
      processTabsEl.appendChild(b);
    });
    renderProcessStep();
  }

  if (processPrev) {
    processPrev.addEventListener("click", function () {
      processImageIdx -= 1;
      updateProcessImage();
    });
  }
  if (processNext) {
    processNext.addEventListener("click", function () {
      processImageIdx += 1;
      updateProcessImage();
    });
  }

  buildProcessTabs();

  /* ---------- catalogue CTA → brochure modal ---------- */

  var catalogueBtn = document.getElementById("catalogueBtn");
  var catalogueEmail = document.getElementById("catalogue-email");
  if (catalogueBtn) {
    catalogueBtn.addEventListener("click", function () {
      var email = catalogueEmail && catalogueEmail.value ? catalogueEmail.value.trim() : "";
      openModal("brochure", { email: email });
    });
  }

  /* ---------- init hero carousel ---------- */

  updateCarousel(0);
})();
