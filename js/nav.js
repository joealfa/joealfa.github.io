(function () {
  function normalizePath(pathname) {
    let path = pathname || "/";
    if (path.endsWith("/index.html")) {
      path = path.slice(0, -"index.html".length);
    }
    if (path.length > 1 && path.endsWith("/")) {
      path = path.slice(0, -1);
    }
    return path || "/";
  }

  function samePage(url) {
    return normalizePath(url.pathname) === normalizePath(window.location.pathname);
  }

  function markCurrent(nav) {
    const here = normalizePath(window.location.pathname);

    nav.querySelectorAll(".nav-links a[href]").forEach((link) => {
      if (link.getAttribute("target") === "_blank") return;
      const url = new URL(link.getAttribute("href"), window.location.origin);
      if (url.hash) return;
      if (normalizePath(url.pathname) === here) {
        link.setAttribute("aria-current", "page");
      }
    });

    if (here === "/") {
      const logo = nav.querySelector(".logo");
      if (logo) logo.setAttribute("aria-current", "page");
    }
  }

  function setupHamburger(nav) {
    const hamburger = nav.querySelector(".hamburger");
    const navLinks = nav.querySelector(".nav-links");
    if (!hamburger || !navLinks) return;

    const closeMenu = () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "auto";
    };

    hamburger.addEventListener("click", () => {
      const isExpanded = !hamburger.classList.contains("active");
      hamburger.classList.toggle("active", isExpanded);
      navLinks.classList.toggle("active", isExpanded);
      hamburger.setAttribute("aria-expanded", String(isExpanded));
      document.body.style.overflow = isExpanded ? "hidden" : "auto";
    });

    navLinks.querySelectorAll("a").forEach((item) => {
      item.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!hamburger.contains(event.target) && !navLinks.contains(event.target)) {
        closeMenu();
      }
    });
  }

  function setupSectionLinks(nav) {
    nav.querySelectorAll(".nav-links a[href]").forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href.startsWith("http")) return;

        const url = new URL(href, window.location.href);
        if (!url.hash || !samePage(url)) return;

        const target = document.querySelector(url.hash);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.pushState(null, "", url.hash);
      });
    });
  }

  async function loadNav() {
    const mount = document.getElementById("site-nav");
    if (!mount) return;

    try {
      const response = await fetch("/nav.html", { cache: "no-cache" });
      if (!response.ok) return;

      mount.outerHTML = await response.text();
      const nav = document.getElementById("site-nav");
      if (!nav) return;

      markCurrent(nav);
      setupHamburger(nav);
      setupSectionLinks(nav);
    } catch (error) {
      // Leave the empty mount in place if the shared nav cannot be loaded.
    }
  }

  async function loadFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;

    try {
      const response = await fetch("/footer.html", { cache: "no-cache" });
      if (!response.ok) return;

      mount.outerHTML = await response.text();
    } catch (error) {
      // Leave the empty mount in place if the shared footer cannot be loaded.
    }
  }

  function loadShared() {
    loadNav();
    loadFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadShared);
  } else {
    loadShared();
  }
})();
