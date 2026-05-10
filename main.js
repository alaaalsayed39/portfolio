(() => {
  const prefersReducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;

  const navbar = document.querySelector(".navbar");
  const navLinks = Array.from(document.querySelectorAll("[data-nav]")).filter(
    (a) => a.tagName === "A" && a.getAttribute("href")?.startsWith("#")
  );
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const toTopBtn = document.getElementById("toTop");
  const yearEl = document.getElementById("year");

  const getNavbarOffset = () => {
    const h = navbar?.getBoundingClientRect?.().height ?? 0;
    return Math.ceil(h + 12);
  };

  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const y = window.scrollY + el.getBoundingClientRect().top - getNavbarOffset();
    window.scrollTo({
      top: Math.max(0, y),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const setActiveLink = (hash) => {
    const normalized = hash?.startsWith("#") ? hash : `#${hash}`;
    navLinks.forEach((a) => {
      const isActive = a.getAttribute("href") === normalized;
      a.classList.toggle("active", isActive);
      if (isActive) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  };

  // Smooth scrolling for nav links
  navLinks.forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      history.pushState(null, "", href);
      scrollToId(id);

      // Auto close mobile menu after click
      const navCollapse = document.getElementById("navbarContent");
      if (navCollapse?.classList?.contains("show")) {
        const bsCollapse = window.bootstrap?.Collapse?.getInstance(navCollapse);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });

  // Active section highlighting on scroll
  const computeActiveSection = () => {
    const offset = getNavbarOffset();
    const y = window.scrollY + offset + 2;

    let current = sections[0]?.id ?? "home";
    for (const s of sections) {
      const top = s.offsetTop;
      if (top <= y) current = s.id;
    }
    setActiveLink(`#${current}`);
  };

  // Scroll-to-top button
  const updateToTop = () => {
    if (!toTopBtn) return;
    const show = window.scrollY > 600;
    toTopBtn.classList.toggle("show", show);
  };

  toTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  // Initialize AOS
  if (window.AOS) {
    window.AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      once: true,
      disable: prefersReducedMotion,
    });
  }

  // Footer year
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Initial state
  computeActiveSection();
  updateToTop();

  // Observers / events
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      computeActiveSection();
      updateToTop();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    computeActiveSection();
  });

  // Handle hash navigation on load (with correct offset)
  window.addEventListener("load", () => {
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const id = hash.slice(1);
      if (document.getElementById(id)) {
        scrollToId(id);
      }
    }
  });

  // Handle back/forward navigation
  window.addEventListener("popstate", () => {
    const hash = window.location.hash || "#home";
    setActiveLink(hash);
    if (hash.length > 1) scrollToId(hash.slice(1));
  });
})();
