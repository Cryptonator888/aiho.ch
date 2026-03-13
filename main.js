// Handle overlay animation using arrow keys and scroll

(function () {
  const body = document.body;
  const blackOverlay = document.querySelector(".black-overlay");
  const whiteOverlay = document.querySelector(".white-overlay");
  const navDots = document.querySelectorAll(".nav-dot[data-section]");
  let isAnimating = false;
  const carouselItems = Array.from(
    document.querySelectorAll(".carousel-item")
  );
  let activeCarouselIndex =
    carouselItems.length > 0 ? Math.floor(carouselItems.length / 2) : 0;
  let carouselItemSpacing = 220; // will be refined on load
  const slideImageSets = [
    ["assets/img/slide1-1.jpg", "assets/img/slide1-2.jpg", "assets/img/slide1-3.jpg"],
    ["assets/img/slide2-1.jpg", "assets/img/slide2-2.jpg", "assets/img/slide2-3.jpg"],
    ["assets/img/slide3-1.jpg", "assets/img/slide3-2.jpg", "assets/img/slide3-3.jpg"],
    ["assets/img/slide4-1.jpg", "assets/img/slide4-2.jpg", "assets/img/slide4-3.jpg"],
    ["assets/img/slide5-1.jpg", "assets/img/slide5-2.jpg", "assets/img/slide5-3.jpg"],
  ];
  const slideInnerIndexes = new Array(carouselItems.length).fill(0);
  const slideDots = new Array(carouselItems.length).fill(null);
  const slideInfoPanel = document.querySelector(".slide-info-panel");
  const slideInfoTextEl = document.querySelector(".slide-info-text");
  const slideInfoTexts = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Curabitur blandit tempus porttitor."
  ];
  let isInfoOpen = false;
  const whitePlus = document.querySelector(".white-plus");
  const whiteInfoPanel = document.querySelector(".white-info-panel");
  let isWhiteInfoOpen = false;

  function getState() {
    const hasBlack = body.classList.contains("show-black");
    const hasWhite = body.classList.contains("show-white");

    if (!hasBlack && !hasWhite) return "hero";
    if (hasBlack && !hasWhite) return "black";
    if (hasBlack && hasWhite) return "white";
    return "hero";
  }

  function goDown() {
    if (isAnimating) return;

    const state = getState();
    if (state === "hero") {
      body.classList.add("show-black");
      isAnimating = true;
    } else if (state === "black") {
      body.classList.add("show-white");
      isAnimating = true;
    }
  }

  function goUp() {
    if (isAnimating) return;

    const state = getState();
    if (state === "white") {
      body.classList.remove("show-white");
      isAnimating = true;
    } else if (state === "black") {
      body.classList.remove("show-black");
      isAnimating = true;
    }
  }

  function goToSection(target) {
    if (isAnimating) return;

    const state = getState();

    if (target === "1") {
      // Target: black overlay visible, white hidden
      if (state === "hero") {
        body.classList.add("show-black");
        isAnimating = true;
      } else if (state === "white") {
        body.classList.remove("show-white");
        isAnimating = true;
      }
      // if already "black", do nothing
    } else if (target === "2") {
      // Target: white overlay visible (black automatically underneath)
      if (state === "hero") {
        body.classList.add("show-black");
        body.classList.add("show-white");
        isAnimating = true;
      } else if (state === "black") {
        body.classList.add("show-white");
        isAnimating = true;
      }
      // if already "white", do nothing
    }
  }

  function normalizeCarouselIndex(index) {
    if (!carouselItems.length) return 0;
    const total = carouselItems.length;
    return ((index % total) + total) % total;
  }

  function updateCarouselPositions() {
    if (!carouselItems.length) return;

    const total = carouselItems.length;

    carouselItems.forEach((item, i) => {
      // Circular offset from active index
      let offset = i - activeCarouselIndex;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const translateX = offset * carouselItemSpacing;
      const isActive = offset === 0;

      // z-index: center on top, neighbors below, outermost lowest
      const absOffset = Math.abs(offset);
      let z = 0;
      if (absOffset === 0) z = 2;
      else if (absOffset === 1) z = 1;
      else z = 0;

      // the further back the item is, the smaller it should be
      const scale = 0.9 - (absOffset * 0.1);
      item.style.transform = `translate(-50%, -50%) translateX(${translateX}px) scale(${scale})`;
      item.style.opacity = 1;
      // items at the back should e darker. the further back the darker
      // middle item should be the brightest
      const brightness = 1 - (absOffset * 0.4);
      item.style.filter = `brightness(${brightness})`;
      item.style.zIndex = String(z);
      item.classList.toggle("is-active", isActive);
    });
  }

  function setActiveCarouselIndex(index) {
    activeCarouselIndex = normalizeCarouselIndex(index);
    updateCarouselPositions();

    // Close info panel and reset plus/minus when changing slides
    if (slideInfoPanel && isInfoOpen) {
      slideInfoPanel.classList.remove("is-open");
      slideInfoPanel.setAttribute("aria-hidden", "true");
      isInfoOpen = false;
    }

    const plusButtons = document.querySelectorAll(".slide-plus");
    plusButtons.forEach((btn) => {
      btn.textContent = "+";
      btn.setAttribute("aria-label", "Show slide details");
    });
  }

  function updateSlideDots(slideIndex) {
    const dots = slideDots[slideIndex];
    if (!dots) return;
    const current = slideInnerIndexes[slideIndex] || 0;
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      goDown();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      goUp();
    }
  });

  // Use scroll wheel / touchpad scroll to control the animation
  window.addEventListener(
    "wheel",
    (event) => {
      // Prevent the page from actually scrolling
      event.preventDefault();

      if (event.deltaY > 0) {
        // scrolling down
        goDown();
      } else if (event.deltaY < 0) {
        // scrolling up
        goUp();
      }
    },
    { passive: false }
  );

  // Nav dot click handlers
  navDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = dot.getAttribute("data-section");
      if (!target) return;
      goToSection(target);
    });
  });

  // Carousel: move between slides by clicking an image
  if (carouselItems.length > 0) {
    // Measure spacing once layout is ready and center on middle item
    window.addEventListener("load", () => {
      const firstRect = carouselItems[0].getBoundingClientRect();
      if (firstRect.width) {
        // Bring slides closer so about 30–40% of the back image is covered
        carouselItemSpacing = firstRect.width * 0.3;
      }
      setActiveCarouselIndex(activeCarouselIndex);
    });

    carouselItems.forEach((item, index) => {
      item.addEventListener("click", () => {
        setActiveCarouselIndex(index);
      });

      const leftArrow = item.querySelector(".slide-arrow--left");
      const rightArrow = item.querySelector(".slide-arrow--right");
      const img = item.querySelector("img");
      const plusButton = item.querySelector(".slide-plus");
      const images =
        slideImageSets[index] && slideImageSets[index].length
          ? slideImageSets[index]
          : img
          ? [img.src]
          : [];

      // Build dots for this slide
      if (images.length > 1) {
        const dotsContainer = document.createElement("div");
        dotsContainer.className = "slide-dots";
        const dots = [];
        images.forEach((_, dotIndex) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "slide-dot";
          dots.push(dot);
          dotsContainer.appendChild(dot);

          dot.addEventListener("click", (event) => {
            event.stopPropagation();
            slideInnerIndexes[index] = dotIndex;
            img.src = images[slideInnerIndexes[index]];
            updateSlideDots(index);
          });
        });
        slideDots[index] = dots;
        item.appendChild(dotsContainer);
        // initial state
        updateSlideDots(index);
      }

      if (leftArrow && img && images.length > 1) {
        leftArrow.addEventListener("click", (event) => {
          event.stopPropagation();
          const total = images.length;
          slideInnerIndexes[index] =
            ((slideInnerIndexes[index] - 1) % total + total) % total;
          img.src = images[slideInnerIndexes[index]];
          updateSlideDots(index);
        });
      }

      if (rightArrow && img && images.length > 1) {
        rightArrow.addEventListener("click", (event) => {
          event.stopPropagation();
          const total = images.length;
          slideInnerIndexes[index] =
            (slideInnerIndexes[index] + 1) % total;
          img.src = images[slideInnerIndexes[index]];
          updateSlideDots(index);
        });
      }

      if (plusButton && slideInfoPanel) {
        plusButton.addEventListener("click", (event) => {
          event.stopPropagation();
          const text =
            slideInfoTexts[index % slideInfoTexts.length] || "";
          if (slideInfoTextEl) {
            slideInfoTextEl.textContent = text;
          }
          const willOpen = !isInfoOpen;
          isInfoOpen = willOpen;
          slideInfoPanel.classList.toggle("is-open", willOpen);
          slideInfoPanel.setAttribute("aria-hidden", willOpen ? "false" : "true");
          plusButton.textContent = willOpen ? "−" : "+";
          plusButton.setAttribute(
            "aria-label",
            willOpen ? "Hide slide details" : "Show slide details"
          );
        });
      }
    });
  }

  // White overlay plus/info behavior
  if (whitePlus && whiteInfoPanel) {
    whitePlus.addEventListener("click", () => {
      const willOpen = !isWhiteInfoOpen;
      isWhiteInfoOpen = willOpen;
      whiteInfoPanel.classList.toggle("is-open", willOpen);
      whiteInfoPanel.setAttribute("aria-hidden", willOpen ? "false" : "true");
      whitePlus.textContent = willOpen ? "−" : "+";
      whitePlus.setAttribute(
        "aria-label",
        willOpen ? "Hide details" : "Show details"
      );
    });
  }

  // Clear animation lock when transitions finish
  if (blackOverlay) {
    blackOverlay.addEventListener("transitionend", (event) => {
      if (event.propertyName !== "transform") return;
      // Any completed black-overlay slide (in or out) unlocks further actions
      isAnimating = false;
    });
  }

  if (whiteOverlay) {
    whiteOverlay.addEventListener("transitionend", (event) => {
      if (event.propertyName !== "transform") return;
      // Any completed white-overlay slide (in or out) unlocks further actions
      isAnimating = false;
    });
  }
})();

