(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const navbar = document.getElementById("navbar");
  const menuBtn = document.getElementById("menuBtn");

  // Theme initialization (dark by default, matching Flotiq brand)
  const savedTheme = localStorage.getItem("flotiq-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else {
    root.setAttribute("data-theme", "dark");
  }

  function updateThemeButton() {
    const isLight = root.getAttribute("data-theme") === "light";
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-label", isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    themeToggle.setAttribute("title", isLight ? "Modo oscuro" : "Modo claro");
    themeToggle.innerHTML = isLight
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  }

  updateThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("flotiq-theme", next);
      updateThemeButton();
    });
  }

  // Mobile navigation toggle
  if (menuBtn && navbar) {
    menuBtn.addEventListener("click", () => {
      const open = navbar.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    navbar.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        navbar.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Interactive Dashboard Preview tabs
  const previewTabs = document.querySelectorAll(".preview-tab");
  const previewPanels = document.querySelectorAll(".preview-panel");
  previewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.preview;
      previewTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      previewPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.panel === target);
      });
    });
  });

  // Module category filter
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const moduleCards = document.querySelectorAll(".module-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      moduleCards.forEach((card) => {
        const match = category === "all" || card.dataset.category === category;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Role tabs
  const roleButtons = document.querySelectorAll(".filter-btn[data-role]");
  const rolePanels = document.querySelectorAll(".role-panel");
  roleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.role;
      roleButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      rolePanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.rolePanel === role);
      });
    });
  });

  // Accessible FAQ accordion
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      item.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });
})();
