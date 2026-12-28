/* ========================================
   Portfolio SPA — Application Logic
   ======================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------
  const state = {
    theme: localStorage.getItem("theme") || "dark",
    activeSection: "home",
    filter: "all",
    // Set `link` (live demo) or `source` to a URL to show its button.
    projects: [
      {
        id: 1,
        title: "TaskFlow",
        category: "web",
        badge: "React · Node.js",
        description:
          "A collaborative task management platform with real-time updates, drag-and-drop boards, and team workspaces. Built with React, TypeScript, and Node.js, featuring WebSocket-powered live collaboration.",
        tech: [
          "React",
          "TypeScript",
          "Node.js",
          "PostgreSQL",
          "Socket.io",
          "Tailwind CSS",
        ],
        image:
          "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
      {
        id: 2,
        title: "FinanceMate",
        category: "web",
        badge: "Next.js · TypeScript",
        description:
          "Personal finance dashboard that aggregates bank transactions, visualizes spending trends, and helps users set savings goals. Includes Plaid integration and exportable reports.",
        tech: [
          "Next.js",
          "TypeScript",
          "Tailwind CSS",
          "Plaid API",
          "Recharts",
          "Vercel",
        ],
        image:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
      {
        id: 3,
        title: "SwiftTrack",
        category: "mobile",
        badge: "React Native",
        description:
          "Cross-platform fitness tracking mobile app with GPS route mapping, workout logging, and progress charts. Published on iOS and Android with offline-first data sync.",
        tech: ["React Native", "TypeScript", "Expo", "Realm", "Maps SDK"],
        image:
          "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
      {
        id: 4,
        title: "A11yLint",
        category: "open-source",
        badge: "CLI · Open Source",
        description:
          "An open-source accessibility linting CLI that scans HTML for WCAG 2.1 AA violations and provides auto-fix suggestions. 1.2k+ stars on GitHub.",
        tech: ["Node.js", "TypeScript", "jsdom", "axe-core", "CLI"],
        image:
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
      {
        id: 5,
        title: "NovaStore",
        category: "web",
        badge: "Shopify · Headless",
        description:
          "Headless e-commerce storefront built with Next.js and Shopify's Storefront API. Features ISR, dynamic cart, and checkout flow with < 1s LCP.",
        tech: ["Next.js", "Shopify API", "TypeScript", "Stripe", "Vercel"],
        image:
          "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
      {
        id: 6,
        title: "ClipVault",
        category: "open-source",
        badge: "Browser Extension",
        description:
          "Privacy-focused clipboard manager browser extension with end-to-end encryption, history search, and cross-device sync. Available for Chrome and Firefox.",
        tech: ["JavaScript", "WebExtensions", "IndexedDB", "Web Crypto API"],
        image:
          "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=1000&auto=format&fit=crop",
        link: null,
        source: null,
      },
    ],
  };

  // ------------------------------------------------------------------
  // DOM elements
  // ------------------------------------------------------------------
  const els = {
    html: document.documentElement,
    themeToggle: document.getElementById("theme-toggle"),
    navbar: document.getElementById("navbar"),
    navToggle: document.getElementById("nav-toggle"),
    navMenu: document.getElementById("nav-menu"),
    navLinks: document.querySelectorAll(".nav-link"),
    projectGrid: document.getElementById("project-grid"),
    filterBtns: document.querySelectorAll(".filter-btn"),
    contactForm: document.getElementById("contact-form"),
    formStatus: document.getElementById("form-status"),
    contactEmail: document.getElementById("contact-email"),
    year: document.getElementById("year"),
  };

  // ------------------------------------------------------------------
  // Theme
  // ------------------------------------------------------------------
  function applyTheme() {
    els.html.setAttribute("data-theme", state.theme);
    const sun = els.themeToggle.querySelector(".sun");
    const moon = els.themeToggle.querySelector(".moon");
    els.themeToggle.setAttribute(
      "data-active",
      state.theme === "light" ? "true" : "false",
    );
    sun.style.display = state.theme === "light" ? "block" : "none";
    moon.style.display = state.theme === "dark" ? "block" : "none";
  }

  els.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", state.theme);
    applyTheme();
  });

  // ------------------------------------------------------------------
  // Navbar scroll effect
  // ------------------------------------------------------------------
  function handleScroll() {
    if (window.scrollY > 20) {
      els.navbar.classList.add("scrolled");
    } else {
      els.navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // ------------------------------------------------------------------
  // Mobile navigation
  // ------------------------------------------------------------------
  let menuOpen = false;

  function setMenuOpen(open) {
    menuOpen = open;
    els.navToggle.setAttribute("aria-expanded", String(open));
    els.navMenu.classList.toggle("open", open);
    // Animate hamburger bars
    els.navToggle
      .querySelectorAll(".nav-toggle-bar")
      .forEach((bar) => bar.classList.toggle("open", open));
  }

  els.navToggle.addEventListener("click", () => setMenuOpen(!menuOpen));

  // Close menu when clicking a link
  els.navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      els.navToggle.focus();
    }
  });

  // ------------------------------------------------------------------
  // Active section highlighting (Intersection Observer)
  // ------------------------------------------------------------------
  const observerOptions = { threshold: 0.25, rootMargin: "-10% 0% -60% 0%" };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        state.activeSection = entry.target.id;
        updateActiveNav();
      }
    });
  }, observerOptions);

  document.querySelectorAll("section").forEach((section) => {
    sectionObserver.observe(section);
  });

  function updateActiveNav() {
    els.navLinks.forEach((link) => {
      const isActive = link.dataset.section === state.activeSection;
      link.classList.toggle("active", isActive);
      link.setAttribute("aria-current", isActive ? "page" : "false");
    });
  }

  // Smooth scroll for anchor links
  els.navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          // CSS scroll-behavior decides whether this is animated
          target.scrollIntoView({ block: "start" });
          // Push state for a SPA-like feel without breaking the back button
          history.pushState(null, "", href);
        }
      }
    });
  });

  // ------------------------------------------------------------------
  // Projects rendering + filtering
  // ------------------------------------------------------------------
  function renderProjects() {
    const fragment = document.createDocumentFragment();

    state.projects
      .filter((p) => state.filter === "all" || p.category === state.filter)
      .forEach((project) => {
        const card = document.createElement("article");
        card.className = "project-card";
        card.dataset.id = project.id;
        card.innerHTML = `
          <div class="project-media">
            <img src="${project.image}" alt="${project.title} preview" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;" />
            <span class="project-badge">${project.badge}</span>
          </div>
          <div class="project-info">
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="project-tags">
              ${project.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
          <div class="project-actions">
            <button class="btn btn-outline view-btn" data-id="${project.id}">View details</button>
            ${project.source ? `<a href="${project.source}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Source</a>` : ""}
          </div>
        `;
        fragment.appendChild(card);
      });

    els.projectGrid.innerHTML = "";
    els.projectGrid.appendChild(fragment);

    // Reveal animation for new cards
    observeReveals();
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  els.filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      els.filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderProjects();
    });
  });

  // ------------------------------------------------------------------
  // Project modal (detail view)
  // ------------------------------------------------------------------
  function openProject(id, trigger) {
    const project = state.projects.find((p) => p.id === Number(id));
    if (!project) return;

    // Build modal markup
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", `modal-title-${project.id}`);

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 id="modal-title-${project.id}">${project.title}</h3>
          <button class="modal-close" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">
          <img src="${project.image}" alt="${project.title}" style="width:100%;border-radius:var(--radius);margin-bottom:1rem;display:block;" />
          <p>${project.description}</p>
          <div class="modal-tech">
            ${project.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
        ${
          project.link || project.source
            ? `<div class="modal-footer">
          ${project.link ? `<a href="${project.link}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Live demo</a>` : ""}
          ${project.source ? `<a href="${project.source}" class="btn btn-outline" target="_blank" rel="noopener noreferrer">View source</a>` : ""}
        </div>`
            : ""
        }
      </div>
    `;

    // Keep focus and assistive technology inside the dialog
    const background = document.querySelectorAll(
      "body > nav, body > main, body > footer",
    );
    const setBackgroundInert = (inert) =>
      background.forEach((el) => (el.inert = inert));

    const closeButton = overlay.querySelector(".modal-close");

    const closeModal = () => {
      document.removeEventListener("keydown", onKey);
      setBackgroundInert(false);
      document.body.style.overflow = "";
      trigger.focus();
      overlay.inert = true;
      overlay.addEventListener("transitionend", (e) => {
        if (e.target === overlay) overlay.remove();
      });
      overlay.classList.remove("open");
    };

    const onKey = (e) => {
      if (e.key === "Escape") closeModal();
    };

    closeButton.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener("keydown", onKey);

    document.body.appendChild(overlay);
    // Prevent body scroll
    document.body.style.overflow = "hidden";
    setBackgroundInert(true);
    closeButton.focus();

    // Force reflow so the opening transition runs, then open
    overlay.getBoundingClientRect();
    overlay.classList.add("open");
  }

  els.projectGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".view-btn");
    if (btn) {
      openProject(btn.dataset.id, btn);
    }
  });

  // ------------------------------------------------------------------
  // Contact form
  // ------------------------------------------------------------------
  function showStatus(message, type) {
    els.formStatus.textContent = message;
    els.formStatus.className =
      "form-status " + (type === "error" ? "error" : "success");
    els.formStatus.style.color =
      type === "error" ? "var(--color-danger)" : "var(--color-success)";
  }

  function validateForm(form) {
    let valid = true;
    const fields = ["name", "email", "subject", "message"];

    fields.forEach((field) => {
      const input = form.elements[field];
      const errorEl = document.getElementById(`${field}-error`);
      if (!input.value.trim()) {
        errorEl.textContent = `${input.labels[0].textContent.trim()} is required.`;
        input.setAttribute("aria-invalid", "true");
        valid = false;
      } else if (
        field === "email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)
      ) {
        errorEl.textContent = "Please enter a valid email address.";
        input.setAttribute("aria-invalid", "true");
        valid = false;
      } else {
        errorEl.textContent = "";
        input.removeAttribute("aria-invalid");
      }
    });

    return valid;
  }

  // The site has no backend, so the visitor sends the message themselves.
  function buildMailto(form) {
    const value = (field) => form.elements[field].value.trim();
    const body = [value("message"), "", value("name"), value("email")]
      .join("\n")
      .replace(/\r?\n/g, "\r\n");
    const address = els.contactEmail.textContent.trim();
    return `mailto:${address}?subject=${encodeURIComponent(value("subject"))}&body=${encodeURIComponent(body)}`;
  }

  els.contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!validateForm(els.contactForm)) {
      showStatus("Please fix the errors above.", "error");
      return;
    }

    const mailto = buildMailto(els.contactForm);
    const address = els.contactEmail.textContent.trim();
    showStatus(
      "Your email app should open with your message ready to send. If it doesn't, write to ",
      "success",
    );
    const fallback = document.createElement("a");
    fallback.href = mailto;
    fallback.textContent = address;
    els.formStatus.append(fallback, ".");

    window.location.href = mailto;
  });

  // Real-time error clearing on input
  els.contactForm.addEventListener("input", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
      const errorEl = document.getElementById(`${e.target.id}-error`);
      if (errorEl) errorEl.textContent = "";
      e.target.removeAttribute("aria-invalid");
    }
  });

  // ------------------------------------------------------------------
  // Reveal-on-scroll animation
  // ------------------------------------------------------------------
  function observeReveals() {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" },
    );

    document
      .querySelectorAll(".reveal")
      .forEach((el) => revealObserver.observe(el));
  }

  // Mark revealable elements
  function initReveals() {
    const selectors = [
      ".section-header",
      ".hero-content > *",
      ".hero-visual",
      ".about-image",
      ".about-text > *",
      ".skill-category",
      ".project-card",
      ".contact-content > *",
      ".contact-form",
    ];
    selectors.forEach((sel) => {
      document
        .querySelectorAll(sel)
        .forEach((el) => el.classList.add("reveal"));
    });
    observeReveals();
  }

  // ------------------------------------------------------------------
  // Footer year
  // ------------------------------------------------------------------
  if (els.year) {
    els.year.textContent = new Date().getFullYear();
  }

  // ------------------------------------------------------------------
  // Initialize
  // ------------------------------------------------------------------
  function init() {
    applyTheme();
    renderProjects();
    initReveals();
    updateActiveNav();
  }

  init();
})();
