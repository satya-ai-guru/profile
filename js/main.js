/* ==========================================================================
   Satya Gunampalli — Executive Profile Interactive Behavior
   Zero-dependency vanilla JS with full keyboard & ARIA accessibility
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* 1. Sticky Header Scroll Shadow & Mobile Navigation Drawer */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const willOpen = !mobileDrawer.classList.contains("is-open");
      mobileDrawer.classList.toggle("is-open", willOpen);
      navToggle.setAttribute("aria-expanded", String(willOpen));
      document.body.style.overflow = willOpen ? "hidden" : "";
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileDrawer);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1060 && mobileDrawer.classList.contains("is-open")) {
        closeMobileDrawer();
      }
    });
  }

  /* 1b. Accessible Desktop Dropdown Menus (Blogs, White Papers, Webinars) */
  const dropdownItems = Array.from(document.querySelectorAll(".nav-item[data-dropdown]"));

  function closeAllDropdowns(exceptItem) {
    dropdownItems.forEach((item) => {
      if (item !== exceptItem) {
        item.classList.remove("is-open");
        const trigger = item.querySelector(".nav-dropdown-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-dropdown-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", (event) => {
      if (trigger.tagName === "BUTTON") {
        event.preventDefault();
        const willOpen = !item.classList.contains("is-open");
        closeAllDropdowns(item);
        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      }
    });

    item.addEventListener("mouseenter", () => {
      if (window.innerWidth > 1060) {
        closeAllDropdowns(item);
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    item.addEventListener("mouseleave", () => {
      if (window.innerWidth > 1060) {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-item[data-dropdown]")) {
      closeAllDropdowns(null);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDropdowns(null);
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeMobileDrawer();
        if (navToggle) navToggle.focus();
      }
    }
  });

  /* 2. Active Navigation Spy (Home page anchor links) */
  const navLinks = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (trackedSections.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );
    trackedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* 3. Interactive 5-Domain Capability Explorer (ARIA Tablist) */
  const capTabs = Array.from(document.querySelectorAll("[role='tab'][data-cap-tab]"));
  const capPanels = Array.from(document.querySelectorAll("[role='tabpanel'][data-cap-panel]"));

  function activateCapabilityTab(tabToActivate, moveFocus) {
    const targetKey = tabToActivate.getAttribute("data-cap-tab");
    capTabs.forEach((tab) => {
      const isSelected = tab === tabToActivate;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    capPanels.forEach((panel) => {
      const matches = panel.getAttribute("data-cap-panel") === targetKey;
      panel.hidden = !matches;
    });
    if (moveFocus) {
      tabToActivate.focus();
    }
  }

  if (capTabs.length) {
    capTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateCapabilityTab(tab, false));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activateCapabilityTab(capTabs[(idx + 1) % capTabs.length], true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activateCapabilityTab(capTabs[(idx - 1 + capTabs.length) % capTabs.length], true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activateCapabilityTab(capTabs[0], true);
        } else if (event.key === "End") {
          event.preventDefault();
          activateCapabilityTab(capTabs[capTabs.length - 1], true);
        }
      });
    });
  }

  /* 4. Filterable Experience Timeline */
  const expFilters = Array.from(document.querySelectorAll("[data-exp-filter]"));
  const roleCards = Array.from(document.querySelectorAll("[data-exp-category]"));

  if (expFilters.length && roleCards.length) {
    expFilters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-exp-filter");
        expFilters.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        roleCards.forEach((card) => {
          const cats = (card.getAttribute("data-exp-category") || "").split(/\s+/);
          card.hidden = filter !== "all" && !cats.includes(filter);
        });
      });
    });
  }

  /* 5. Filterable Curated Quote Gallery */
  const quoteFilters = Array.from(document.querySelectorAll("[data-quote-filter]"));
  const quoteCards = Array.from(document.querySelectorAll("[data-quote-theme]"));

  if (quoteFilters.length && quoteCards.length) {
    quoteFilters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-quote-filter");
        quoteFilters.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        quoteCards.forEach((card) => {
          const theme = card.getAttribute("data-quote-theme");
          card.hidden = filter !== "all" && theme !== filter;
        });
      });
    });
  }

  /* 5b. Universal Topic / Track Filtering (Webinars, White Papers, Blogs) + URL Hash Support */
  const topicControls = Array.from(document.querySelectorAll("[data-topic-filter]"));
  const topicItems = Array.from(document.querySelectorAll("[data-topic-item]"));

  function applyTopicFilter(topicKey) {
    if (!topicControls.length || !topicItems.length) return;
    const validKey = topicControls.some((c) => c.getAttribute("data-topic-filter") === topicKey)
      ? topicKey
      : "all";

    topicControls.forEach((ctrl) => {
      const active = ctrl.getAttribute("data-topic-filter") === validKey;
      ctrl.classList.toggle("is-active", active);
      ctrl.setAttribute("aria-pressed", String(active));
    });

    topicItems.forEach((item) => {
      const cats = (item.getAttribute("data-topic-item") || "").split(/\s+/);
      item.hidden = validKey !== "all" && !cats.includes(validKey);
    });
  }

  if (topicControls.length && topicItems.length) {
    topicControls.forEach((ctrl) => {
      ctrl.addEventListener("click", () => {
        const key = ctrl.getAttribute("data-topic-filter");
        applyTopicFilter(key);
        if (key && key !== "all" && history.replaceState) {
          history.replaceState(null, "", "#" + key);
        } else if (history.replaceState) {
          history.replaceState(null, "", window.location.pathname);
        }
      });
    });

    const syncHashFilter = () => {
      const hash = (window.location.hash || "").replace(/^#/, "");
      if (hash && topicControls.some((c) => c.getAttribute("data-topic-filter") === hash)) {
        applyTopicFilter(hash);
      }
    };
    syncHashFilter();
    window.addEventListener("hashchange", syncHashFilter);
  }

  /* 6. Interactive Executive Engagement Selector */
  const intentData = {
    leadership: {
      label: "Executive & AI Transformation Leadership",
      title: "VP / Head of AI Transformation · Principal AI TPM",
      desc: "Exploring senior leadership roles focused on enterprise AI strategy, organizational rewiring, AI-powered SDLC, observability & telemetry transformation, and AI program governance at scale.",
      email: "satya.gunampalli@gmail.com",
      subject: "AI Transformation Leadership Opportunity — Satya Gunampalli",
      body: "Hi Satya,\n\nI reviewed your executive profile and would love to discuss an AI Transformation / Technical Program Leadership opportunity with our organization.\n\nRole / Team:\nKey Priorities:\nBest times to connect:\n"
    },
    advisory: {
      label: "Fractional Advisory via G5InfoTech",
      title: "Fractional Chief AI Advisor (8–10 hrs/week)",
      desc: "Partner with me through G5InfoTech for a 90-day AI org rewiring roadmap, CTO/CIO sounding board, RAG & MCP agent architecture review, or GenAI Center of Excellence setup.",
      email: "Satya@G5InfoTech.com",
      subject: "30-Min AI Transformation Discovery Call — G5InfoTech",
      body: "Hi Satya,\n\nI'd like to schedule a 30-minute discovery briefing regarding fractional AI advisory / GenAI transformation for our organization.\n\nCompany & Industry:\nTop AI Goals for the next 90 days:\nPreferred dates/times (CST):\n"
    },
    mentorship: {
      label: "Mentorship & Career Acceleration",
      title: "TPM Transition · AI-Native Builder · Youth Mentorship",
      desc: "Whether you are an engineer or architect transitioning into Elite TPM or Spec-Driven AI Development, or a student/educator seeking AI literacy mentorship, let's connect.",
      email: "Satya@sunrise-foundation.org",
      subject: "Mentorship & Learning Inquiry — Satya Gunampalli",
      body: "Hi Satya,\n\nI'm reaching out regarding mentorship / joining your learning programs (TPM Transition, Spec-Driven AI Development, or Sunrise Foundation).\n\nMy current background:\nWhat I'm hoping to learn or build:\n"
    },
    speaking: {
      label: "Webinars, Speaking & Sunrise Foundation",
      title: "Executive Briefings · 4 Signature Webinars · School Workshops",
      desc: "Invite me to deliver any of the 4 signature webinars (45 min + 15 min Q&A) for your C-suite, engineering org, university, or school community—or collaborate on Sunrise Foundation's mission.",
      email: "Satya@sunrise-foundation.org",
      subject: "Webinar / Speaking / Sunrise Foundation Inquiry",
      body: "Hi Satya,\n\nWe'd love to explore hosting one of your webinars or collaborating with Sunrise Foundation.\n\nAudience & Organization:\nWebinar / Topic of Interest:\nTarget timeframe:\n"
    }
  };

  const intentButtons = Array.from(document.querySelectorAll("[data-intent]"));
  const previewLabel = document.getElementById("intent-preview-label");
  const previewTitle = document.getElementById("intent-preview-title");
  const previewDesc = document.getElementById("intent-preview-desc");
  const previewMailBtn = document.getElementById("intent-mail-btn");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  let activeEmail = intentData.leadership.email;

  function selectIntent(key) {
    const item = intentData[key] || intentData.leadership;
    activeEmail = item.email;
    intentButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-intent") === key));
    });
    if (previewLabel) previewLabel.textContent = item.label;
    if (previewTitle) previewTitle.textContent = item.title;
    if (previewDesc) previewDesc.textContent = item.desc;
    if (previewMailBtn) {
      previewMailBtn.href =
        "mailto:" +
        encodeURIComponent(item.email) +
        "?subject=" +
        encodeURIComponent(item.subject) +
        "&body=" +
        encodeURIComponent(item.body);
      previewMailBtn.textContent = "Email " + item.email;
    }
    if (copyFeedback) copyFeedback.textContent = "";
  }

  if (intentButtons.length) {
    intentButtons.forEach((btn) => {
      btn.addEventListener("click", () => selectIntent(btn.getAttribute("data-intent")));
    });
    selectIntent("leadership");
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(activeEmail);
        if (copyFeedback) copyFeedback.textContent = "Copied " + activeEmail + " to clipboard.";
      } catch (_err) {
        if (copyFeedback) copyFeedback.textContent = "Email: " + activeEmail;
      }
    });
  }

  /* 7. Progressive Scroll Reveal */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
