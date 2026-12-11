/**
 * Varshan VS — Portfolio Interactive Script (Vanilla JavaScript)
 * Features:
 * - Mobile navigation toggle & outside-click / Escape handling
 * - Smooth scrolling & active navigation link highlighting
 * - Scroll reveal animations (IntersectionObserver)
 * - Subtle animated hero canvas background
 * - Contact form validation & real EmailJS integration
 * - Resume download feedback & placeholder link guard
 * - Back-to-top button
 */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const backToTopBtn = document.getElementById("back-to-top");
  const currentYearEl = document.getElementById("current-year");
  const toastEl = document.getElementById("toast");
  const downloadResumeBtn = document.getElementById("download-resume-btn");

  const contactForm = document.getElementById("contact-form");
  const submitBtn = document.getElementById("submit-btn");
  const formStatus = document.getElementById("form-status");

  const fields = {
    fullName: document.getElementById("full-name"),
    email: document.getElementById("email-address"),
    subject: document.getElementById("subject"),
    message: document.getElementById("message")
  };

  const errorEls = {
    fullName: document.getElementById("error-full-name"),
    email: document.getElementById("error-email-address"),
    subject: document.getElementById("error-subject"),
    message: document.getElementById("error-message")
  };

  let toastTimer = null;
  let isSubmitting = false;

  /* ------------------------------------------------------------------------
     Utility: Toast Notification
     ------------------------------------------------------------------------ */
  function showToast(message, durationMs = 3600) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    // Force reflow before adding .show so CSS transition plays smoothly
    void toastEl.offsetWidth;
    toastEl.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
      setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, durationMs);
  }

  /* ------------------------------------------------------------------------
     Footer Current Year
     ------------------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  function setMobileMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("open", isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMobileMenuOpen(false);
      });
    });

    // Close mobile menu when clicking outside
    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });

    // Close mobile menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        setMobileMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Smooth Scrolling (Enhanced for anchor links)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetSection = document.querySelector(targetId);
      if (!targetSection) return;

      event.preventDefault();
      const headerOffset = header ? header.offsetHeight + 12 : 80;
      const topPosition =
        targetSection.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, topPosition),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth"
      });
    });
  });

  /* ------------------------------------------------------------------------
     Sticky Header State, Active Navigation Highlighting & Back-to-Top
     ------------------------------------------------------------------------ */
  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("active", isMatch);
    });
  }

  function handleScrollUI() {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollY > 420);
    }

    // Active section fallback calculation (handles tall sections & bottom of page)
    const offset = (header ? header.offsetHeight : 74) + 80;
    let currentSectionId = sections[0] ? sections[0].id : "home";

    for (const section of sections) {
      if (scrollY + offset >= section.offsetTop) {
        currentSectionId = section.id;
      }
    }

    // Ensure last section activates when scrolled to the bottom
    if (
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24 &&
      sections.length > 0
    ) {
      currentSectionId = sections[sections.length - 1].id;
    }

    setActiveNavLink(currentSectionId);
  }

  window.addEventListener("scroll", handleScrollUI, { passive: true });
  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth"
      });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     Subtle Hero Particle Constellation Background
     ------------------------------------------------------------------------ */
  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrameId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(48, Math.max(18, Math.floor((width * height) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        radius: Math.random() * 1.6 + 1
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(147, 197, 253, 0.55)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 135) {
            const alpha = (1 - dist / 135) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(129, 140, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(draw);
    }

    resize();
    draw();

    let resizeTimeout = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resize, 160);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden && !animationFrameId) {
        draw();
      }
    });
  }

  initHeroCanvas();

  /* ------------------------------------------------------------------------
     Placeholder Link Guard (Prevents broken navigation while links are unedited)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href") || "";
      if (href.includes("YOUR_")) {
        event.preventDefault();
        const label = link.dataset.placeholderLink || "this link";
        showToast(
          `Placeholder link for ${label}. Update its href in index.html with your live URL.`
        );
      }
    });
  });

  /* ------------------------------------------------------------------------
     Resume Download Handler
     ------------------------------------------------------------------------ */
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      showToast("Downloading resume.pdf...");
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & EmailJS Integration
     ------------------------------------------------------------------------ */
  function isEmailJSConfigured(config) {
    if (!config) return false;
    const { PUBLIC_KEY, SERVICE_ID, TEMPLATE_ID } = config;
    return (
      Boolean(PUBLIC_KEY && SERVICE_ID && TEMPLATE_ID) &&
      !PUBLIC_KEY.startsWith("YOUR_") &&
      !SERVICE_ID.startsWith("YOUR_") &&
      !TEMPLATE_ID.startsWith("YOUR_")
    );
  }

  function initializeEmailJS() {
    const config = window.EMAILJS_CONFIG;
    if (window.emailjs && isEmailJSConfigured(config)) {
      window.emailjs.init({
        publicKey: config.PUBLIC_KEY
      });
    }
  }

  initializeEmailJS();

  function setFieldError(key, message) {
    const input = fields[key];
    const errorEl = errorEls[key];
    if (!input || !errorEl) return;

    const group = input.closest(".form-group");
    if (message) {
      if (group) group.classList.add("has-error");
      errorEl.textContent = message;
    } else {
      if (group) group.classList.remove("has-error");
      errorEl.textContent = "";
    }
  }

  function validateField(key) {
    const input = fields[key];
    if (!input) return true;
    const value = input.value.trim();

    if (key === "fullName") {
      if (value.length < 2) {
        setFieldError(key, "Please enter your full name (at least 2 characters).");
        return false;
      }
    } else if (key === "email") {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        setFieldError(key, "Please enter a valid email address.");
        return false;
      }
    } else if (key === "subject") {
      if (value.length < 3) {
        setFieldError(key, "Please provide a subject (at least 3 characters).");
        return false;
      }
    } else if (key === "message") {
      if (value.length < 10) {
        setFieldError(key, "Please write a message of at least 10 characters.");
        return false;
      }
    }

    setFieldError(key, "");
    return true;
  }

  function validateForm() {
    const results = Object.keys(fields).map((key) => validateField(key));
    return results.every(Boolean);
  }

  function showFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
    formStatus.textContent = message;
    formStatus.hidden = false;
  }

  function clearFormStatus() {
    if (!formStatus) return;
    formStatus.hidden = true;
    formStatus.textContent = "";
    formStatus.className = "form-status";
  }

  function setSubmittingState(loading) {
    isSubmitting = loading;
    if (!submitBtn) return;

    submitBtn.disabled = loading;
    submitBtn.classList.toggle("is-loading", loading);
    const label = submitBtn.querySelector(".btn-label");
    if (label) {
      label.textContent = loading ? "Sending..." : "Send Message";
    }
  }

  // Live per-field validation feedback
  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    if (!input) return;

    input.addEventListener("input", () => {
      if (input.closest(".form-group")?.classList.contains("has-error")) {
        validateField(key);
      }
      if (formStatus && !formStatus.hidden) {
        clearFormStatus();
      }
    });

    input.addEventListener("blur", () => {
      if (input.value.trim().length > 0) {
        validateField(key);
      }
    });
  });

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Prevent duplicate submissions while a request is in flight
      if (isSubmitting) return;

      clearFormStatus();

      if (!validateForm()) {
        showFormStatus("error", "Please fix the highlighted fields before sending.");
        const firstInvalid = contactForm.querySelector(".has-error input, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const config = window.EMAILJS_CONFIG;

      // Never simulate delivery if EmailJS credentials are still placeholders
      if (!isEmailJSConfigured(config)) {
        showFormStatus(
          "error",
          "EmailJS is not configured yet. Please add your Public Key, Service ID, and Template ID in email-config.js to enable email delivery."
        );
        return;
      }

      if (!window.emailjs || typeof window.emailjs.send !== "function") {
        showFormStatus(
          "error",
          "EmailJS SDK could not be loaded. Please check your internet connection and try again."
        );
        return;
      }

      setSubmittingState(true);

      const templateParams = {
        from_name: fields.fullName.value.trim(),
        from_email: fields.email.value.trim(),
        subject: fields.subject.value.trim(),
        message: fields.message.value.trim(),
        to_email: config.RECIPIENT_EMAIL || "varshanvs06@gmail.com"
      };

      try {
        // Ensure EmailJS is initialized with the configured Public Key
        window.emailjs.init({ publicKey: config.PUBLIC_KEY });

        await window.emailjs.send(config.SERVICE_ID, config.TEMPLATE_ID, templateParams);

        showFormStatus(
          "success",
          "Your message has been sent successfully. Thank you for reaching out!"
        );
        showToast("Message sent successfully!");
        contactForm.reset();
        Object.keys(fields).forEach((key) => setFieldError(key, ""));
      } catch (error) {
        console.error("EmailJS submission failed:", error);
        showFormStatus(
          "error",
          "Failed to send your message via EmailJS. Please verify your Service/Template configuration or email varshanvs06@gmail.com directly."
        );
      } finally {
        setSubmittingState(false);
      }
    });
  }
})();
