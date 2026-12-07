(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileBackdrop = document.getElementById("mobile-backdrop");
  const drawerClose = document.getElementById("drawer-close");
  const toastEl = document.getElementById("toast");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  const THEME_KEY = "portfolio-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (systemDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State & Active Nav Highlighting
     ------------------------------------------------------------------------ */
  function handleScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }

  window.addEventListener("scroll", handleScrollHeader, { passive: true });
  handleScrollHeader();

  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  const sections = document.querySelectorAll("main > section[id]");

  function setActiveSection(id) {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === id;
      link.classList.toggle("active", isMatch);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0
      }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  let lastFocusedBeforeDrawer = null;

  function openDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle) return;
    lastFocusedBeforeDrawer = document.activeElement;
    mobileBackdrop.hidden = false;
    mobileDrawer.classList.add("open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    drawerClose?.focus();
  }

  function closeDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle) return;
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileBackdrop.hidden = true;
    document.body.classList.remove("drawer-open");
    if (lastFocusedBeforeDrawer instanceof HTMLElement) {
      lastFocusedBeforeDrawer.focus();
    }
  }

  menuToggle?.addEventListener("click", openDrawer);
  drawerClose?.addEventListener("click", closeDrawer);
  mobileBackdrop?.addEventListener("click", closeDrawer);

  document.querySelectorAll(".mobile-nav-link, .mobile-cta").forEach((el) => {
    el.addEventListener("click", closeDrawer);
  });

  /* ------------------------------------------------------------------------
     5. Hero Role Rotator
     ------------------------------------------------------------------------ */
  const roleEl = document.getElementById("role-rotator");
  const roles = [
    "Web Development",
    "HTML & CSS",
    "C Programming",
    "Python"
  ];

  if (roleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    setInterval(() => {
      roleEl.classList.add("switching");
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.classList.remove("switching");
      }, 220);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal & Skill Bars Animation
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  const skillMeters = document.querySelectorAll(".skill-meter");

  function fillSkillMeter(meter) {
    const level = meter.dataset.level || "0";
    const fill = meter.querySelector(".skill-fill");
    if (fill) {
      fill.style.width = `${level}%`;
    }
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in-view"));
    skillMeters.forEach(fillSkillMeter);
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add("in-view");
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          fillSkillMeter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    skillMeters.forEach((meter) => skillObserver.observe(meter));
  }

  /* ------------------------------------------------------------------------
     7. Project Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterBtns.forEach((tab) => {
        const selected = tab === btn;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });

      projectCards.forEach((card) => {
        const category = card.dataset.category;
        const show = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Project Case Study Modal
     ------------------------------------------------------------------------ */
  const projectData = {
    portfolio: {
      category: "HTML & CSS • Personal Site",
      title: "Personal Portfolio Website",
      summary:
        "A responsive personal student developer portfolio built with semantic HTML, modern CSS, and vanilla JavaScript to present my education, learning skills, and projects.",
      metrics: [
        { value: "Active", label: "Project status" },
        { value: "Responsive", label: "Mobile & desktop" },
        { value: "Student Build", label: "1st Year IT" }
      ],
      highlights: [
        "Includes Home, About Me, Skills, Projects, and Contact sections.",
        "Supports dark and light themes with a responsive mobile navigation drawer.",
        "Built cleanly without external UI frameworks."
      ],
      tech: ["HTML", "CSS", "JavaScript"],
      codeUrl: "https://github.com"
    },
    "web-placeholder": {
      category: "HTML & CSS • Editable Placeholder",
      title: "Web Layout Project (Placeholder)",
      summary:
        "This is an editable project placeholder for your next HTML and CSS build. Update the title, description, and repository link in index.html and script.js once ready.",
      metrics: [
        { value: "Placeholder", label: "Project status" },
        { value: "HTML & CSS", label: "Focus area" },
        { value: "Editable", label: "Template slot" }
      ],
      highlights: [
        "Idea: Build a responsive tribute page, book reading list, or music playlist UI.",
        "Practice semantic HTML structure, Flexbox, and CSS Grid layouts.",
        "Replace this note with what you built and learned."
      ],
      tech: ["HTML", "CSS", "Placeholder"],
      codeUrl: "https://github.com"
    },
    "c-placeholder": {
      category: "C Programming • Editable Placeholder",
      title: "C Console Project (Placeholder)",
      summary:
        "This is an editable project placeholder for a C programming project. Replace these details with your own console application as you learn C.",
      metrics: [
        { value: "Placeholder", label: "Project status" },
        { value: "C Language", label: "Focus area" },
        { value: "Editable", label: "Template slot" }
      ],
      highlights: [
        "Idea: Create a menu-driven calculator, student marks average tool, or number guessing game.",
        "Practice functions, loops, conditional logic, and arrays in C.",
        "Add your GitHub repository link once you upload your code."
      ],
      tech: ["C Programming", "Console App", "Placeholder"],
      codeUrl: "https://github.com"
    },
    "python-placeholder": {
      category: "Python • Editable Placeholder",
      title: "Python Mini Project (Placeholder)",
      summary:
        "This is an editable project placeholder for a beginner Python project. Customize the card and modal details whenever you complete a new script.",
      metrics: [
        { value: "Placeholder", label: "Project status" },
        { value: "Python", label: "Focus area" },
        { value: "Editable", label: "Template slot" }
      ],
      highlights: [
        "Idea: Build a command-line quiz app, to-do tracker, or simple password generator.",
        "Practice Python functions, lists, dictionaries, and clean input handling.",
        "Replace this placeholder text with your project summary."
      ],
      tech: ["Python", "Scripting", "Placeholder"],
      codeUrl: "https://github.com"
    }
  };

  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalMetrics = document.getElementById("modal-metrics");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTech = document.getElementById("modal-tech");
  const modalCodeLink = document.getElementById("modal-code-link");
  let lastFocusedBeforeModal = null;

  function openProjectModal(key) {
    const item = projectData[key];
    if (!item || !modal) return;

    lastFocusedBeforeModal = document.activeElement;
    modalCategory.textContent = item.category;
    modalTitle.textContent = item.title;
    modalSummary.textContent = item.summary;

    modalMetrics.innerHTML = "";
    item.metrics.forEach((m) => {
      const box = document.createElement("div");
      box.className = "modal-metric";
      const strong = document.createElement("strong");
      strong.textContent = m.value;
      const span = document.createElement("span");
      span.textContent = m.label;
      box.append(strong, span);
      modalMetrics.appendChild(box);
    });

    modalHighlights.innerHTML = "";
    item.highlights.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      modalHighlights.appendChild(li);
    });

    modalTech.innerHTML = "";
    item.tech.forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      modalTech.appendChild(li);
    });

    if (modalCodeLink) {
      modalCodeLink.href = item.codeUrl;
    }

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalClose?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedBeforeModal instanceof HTMLElement) {
      lastFocusedBeforeModal.focus();
    }
  }

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.project);
    });
  });

  modalClose?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeProjectModal();
      if (mobileDrawer?.classList.contains("open")) closeDrawer();
    }
  });

  /* ------------------------------------------------------------------------
     9. Copy Email Button
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email");

  copyEmailBtn?.addEventListener("click", async () => {
    const value = copyEmailBtn.dataset.copy || "";
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      copyEmailBtn.textContent = "Copied!";
      showToast(`Copied ${value} to clipboard`);
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy";
      }, 2000);
    } catch {
      showToast(`Email: ${value}`);
    }
  });

  /* ------------------------------------------------------------------------
     10. Contact Form Validation & Submission
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  function setFieldError(field, message) {
    const group = field.closest(".form-group");
    const errorEl = document.getElementById(`${field.id}-error`);
    if (group) group.classList.toggle("has-error", Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  function validateField(field) {
    const val = field.value.trim();
    if (!val) {
      setFieldError(field, "This field is required.");
      return false;
    }
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setFieldError(field, "Please enter a valid email address.");
      return false;
    }
    if (field.id === "message" && val.length < 10) {
      setFieldError(field, "Please include at least 10 characters.");
      return false;
    }
    setFieldError(field, "");
    return true;
  }

  if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll("input, textarea"));

    fields.forEach((field) => {
      field.addEventListener("input", () => {
        if (field.closest(".form-group")?.classList.contains("has-error")) {
          validateField(field);
        }
      });
    });

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.className = "form-status";
      }

      const allValid = fields.map(validateField).every(Boolean);
      if (!allValid) {
        const firstInvalid = fields.find((f) =>
          f.closest(".form-group")?.classList.contains("has-error")
        );
        firstInvalid?.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        if (submitBtn) submitBtn.disabled = false;
        contactForm.reset();
        if (formStatus) {
          formStatus.textContent = "Message received! Thanks for reaching out — I'll reply soon.";
          formStatus.classList.add("success");
        }
        showToast("Message sent successfully");
      }, 450);
    });
  }

  /* ------------------------------------------------------------------------
     11. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
