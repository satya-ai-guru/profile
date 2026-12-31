/* ==========================================================================
   Satya Gunampalli — Executive Profile Platform Interactivity (v2)
   Zero-dependency vanilla JS · Accessible Tabs, Filters & Contact Helpers
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* 1. Sticky Header Scroll Shadow & Mobile Drawer */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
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
      if (window.innerWidth > 1024 && mobileDrawer.classList.contains("is-open")) {
        closeMobileDrawer();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        closeMobileDrawer();
        navToggle.focus();
      }
    });
  }

  /* 2. Accessible Capability Tablist (Keyboard + Click) */
  const capTabs = Array.from(document.querySelectorAll("[role='tab'][data-cap-tab]"));
  const capPanels = Array.from(document.querySelectorAll("[role='tabpanel'][data-cap-panel]"));

  function activateCapTab(tabToActivate, moveFocus) {
    const key = tabToActivate.getAttribute("data-cap-tab");
    capTabs.forEach((tab) => {
      const selected = tab === tabToActivate;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    capPanels.forEach((panel) => {
      panel.hidden = panel.getAttribute("data-cap-panel") !== key;
    });
    if (moveFocus) tabToActivate.focus();
  }

  if (capTabs.length) {
    capTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateCapTab(tab, false));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activateCapTab(capTabs[(idx + 1) % capTabs.length], true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activateCapTab(capTabs[(idx - 1 + capTabs.length) % capTabs.length], true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activateCapTab(capTabs[0], true);
        } else if (event.key === "End") {
          event.preventDefault();
          activateCapTab(capTabs[capTabs.length - 1], true);
        }
      });
    });
  }

  /* 3. Topic Filtering (Speaking, White Papers, Blogs) with Hash Sync, Tag Pills & Scroll */
  const filterBtns = Array.from(document.querySelectorAll("[data-topic-filter]"));
  const filterItems = Array.from(document.querySelectorAll("[data-topic-item]"));
  const filterCountEl = document.getElementById("filter-count");

  function applyFilter(key, shouldScroll) {
    if (!filterBtns.length || !filterItems.length) return;
    const valid = filterBtns.some((b) => b.getAttribute("data-topic-filter") === key) ? key : "all";

    filterBtns.forEach((btn) => {
      const active = btn.getAttribute("data-topic-filter") === valid;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    filterItems.forEach((item) => {
      const cats = (item.getAttribute("data-topic-item") || "").split(/\s+/);
      const match = valid === "all" || cats.includes(valid);
      item.hidden = !match;
      if (match) visibleCount += 1;
    });

    if (filterCountEl) {
      const activeBtn = filterBtns.find((b) => b.getAttribute("data-topic-filter") === valid);
      const label = activeBtn ? activeBtn.textContent.replace(/\s*\(\d+\)\s*$/, "") : "All";
      filterCountEl.textContent =
        valid === "all"
          ? `Showing all ${visibleCount} executive posts`
          : `Showing ${visibleCount} ${visibleCount === 1 ? "post" : "posts"} tagged "${label}"`;
    }

    if (shouldScroll) {
      const container = document.getElementById("filter-results");
      if (container) container.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (filterBtns.length && filterItems.length) {
    const activateTopic = (key, shouldScroll) => {
      applyFilter(key, shouldScroll);
      if (history.replaceState) {
        history.replaceState(null, "", key === "all" ? window.location.pathname : "#" + key);
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activateTopic(btn.getAttribute("data-topic-filter"), false);
      });
    });

    document.querySelectorAll("[data-tag-jump]").forEach((tagBtn) => {
      tagBtn.addEventListener("click", () => {
        activateTopic(tagBtn.getAttribute("data-tag-jump"), true);
      });
    });

    const syncHash = () => {
      const hash = (window.location.hash || "").replace(/^#/, "");
      if (hash && filterBtns.some((b) => b.getAttribute("data-topic-filter") === hash)) {
        applyFilter(hash, true);
      } else {
        applyFilter("all", false);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
  }

  /* 3b. Blog Reading Progress Bar & Quick Copy Actions */
  const progressEl = document.getElementById("read-progress");
  if (progressEl) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressEl.style.width = pct.toFixed(1) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  const copyArticleBtn = document.getElementById("copy-article-link");
  if (copyArticleBtn) {
    copyArticleBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        copyArticleBtn.textContent = "Link Copied";
        setTimeout(() => {
          copyArticleBtn.textContent = "Copy Article Link";
        }, 2400);
      } catch (_err) {
        copyArticleBtn.textContent = "Copy URL from Address Bar";
      }
    });
  }

  const copyDiscussBtn = document.getElementById("copy-exec-discuss");
  const discussFeedback = document.getElementById("exec-discuss-feedback");
  if (copyDiscussBtn) {
    copyDiscussBtn.addEventListener("click", async () => {
      const subject =
        copyDiscussBtn.getAttribute("data-copy-subject") ||
        "C-Suite Discussion — The DNA of the Next-Generation Firm";
      const articleTitle =
        copyDiscussBtn.getAttribute("data-copy-title") ||
        "The DNA of the Next-Generation Firm: Building Organizations That Compound Intelligence";
      const msg =
        "To: Satya@G5InfoTech.com\n" +
        `Subject: ${subject}\n\n` +
        "Hi Satya,\n\n" +
        `I read your article "${articleTitle}" and would like to connect to explore how these ideas apply to our team and organization.\n\n` +
        "Organization & Role:\n" +
        "Topics to Explore:\n" +
        "Suggested Times for a Conversation:\n";
      try {
        await navigator.clipboard.writeText(msg);
        if (discussFeedback) {
          discussFeedback.textContent = "Copied intro note & email address (Satya@G5InfoTech.com) to clipboard.";
        }
      } catch (_err) {
        if (discussFeedback) {
          discussFeedback.textContent = "Direct Email: Satya@G5InfoTech.com";
        }
      }
    });
  }

  /* 4. Discreet Executive Contact & Copy-to-Clipboard Selector */
  const intentData = {
    search: {
      label: "Executive Search & C-Suite Leadership",
      title: "VP / SVP AI Transformation · Enterprise AI Platforms · Principal Program Executive",
      desc: "Discreet conversations with executive search partners, CIOs, CTOs, and boards regarding senior AI transformation, platform engineering, and enterprise reliability leadership mandates.",
      email: "Satya@G5InfoTech.com",
      subject: "Executive Leadership Inquiry — Satya Gunampalli",
      body: "Hi Satya,\n\nI am reaching out regarding a senior AI Transformation / Platform Leadership opportunity.\n\nOrganization / Search Firm:\nMandate Scope:\nSuggested times for a confidential introduction:\n"
    },
    speaking: {
      label: "Keynotes & Executive Roundtables",
      title: "C-Suite Briefings, Board Sessions & Engineering Leadership Keynotes",
      desc: "Invite Satya to address your executive leadership team, board, or engineering summit on agentic AI reliability, OpenTelemetry data foundations, engineering economics, and organizational change.",
      email: "Satya@G5InfoTech.com",
      subject: "Executive Speaking / Briefing Invitation — Satya Gunampalli",
      body: "Hi Satya,\n\nWe would like to invite you to speak at our upcoming executive briefing or leadership event.\n\nEvent / Audience:\nTopic of Interest:\nTarget Dates & Location:\n"
    },
    board: {
      label: "Board & Technical Peer Dialogue",
      title: "Architecture Reviews, Peer Exchange & Research Collaboration",
      desc: "Connect as a fellow CTO, CIO, Chief AI Officer, or engineering leader to exchange perspectives on agentic governance, observability modernization, and AI-native operating models.",
      email: "Satya@G5InfoTech.com",
      subject: "Executive Peer Dialogue — AI Transformation & Architecture",
      body: "Hi Satya,\n\nI read your books and executive papers on enterprise agentic AI and observability, and would welcome a peer conversation.\n\nRole & Organization:\nTopics to discuss:\n"
    },
    media: {
      label: "Interactive Books & Executive Media",
      title: "Executive Podcasts, Panels & Open-Source Book Inquiries",
      desc: "Reach out regarding interviews, panel discussions, or inquiries about Enterprise Agentic AI Architecture, The AI-Native Enterprise, Engineering Intelligence, or companion interactive open-source books.",
      email: "Satya@G5InfoTech.com",
      subject: "Interactive Book / Media Inquiry — Satya Gunampalli",
      body: "Hi Satya,\n\nI am reaching out regarding your interactive open-source books / an executive interview opportunity.\n\nPublication / Podcast:\nFocus Topic:\nProposed Timeline:\n"
    }
  };

  const intentButtons = Array.from(document.querySelectorAll("[data-intent]"));
  const previewLabel = document.getElementById("intent-preview-label");
  const previewTitle = document.getElementById("intent-preview-title");
  const previewDesc = document.getElementById("intent-preview-desc");
  const previewMailBtn = document.getElementById("intent-mail-btn");
  const copyBriefBtn = document.getElementById("copy-brief-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  let activeItem = intentData.search;

  function selectIntent(key) {
    activeItem = intentData[key] || intentData.search;
    intentButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-intent") === key));
    });
    if (previewLabel) previewLabel.textContent = activeItem.label;
    if (previewTitle) previewTitle.textContent = activeItem.title;
    if (previewDesc) previewDesc.textContent = activeItem.desc;
    if (previewMailBtn) {
      previewMailBtn.href =
        "mailto:" +
        encodeURIComponent(activeItem.email) +
        "?subject=" +
        encodeURIComponent(activeItem.subject) +
        "&body=" +
        encodeURIComponent(activeItem.body);
      previewMailBtn.textContent = "Email " + activeItem.email;
    }
    if (copyFeedback) copyFeedback.textContent = "";
  }

  if (intentButtons.length) {
    intentButtons.forEach((btn) => {
      btn.addEventListener("click", () => selectIntent(btn.getAttribute("data-intent")));
    });
    selectIntent("search");
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      const text = `To: ${activeItem.email}\nSubject: ${activeItem.subject}\n\n${activeItem.body}`;
      try {
        await navigator.clipboard.writeText(text);
        if (copyFeedback) copyFeedback.textContent = "Copied email & message template to clipboard (ready for webmail).";
      } catch (_err) {
        if (copyFeedback) copyFeedback.textContent = "Direct Email: " + activeItem.email;
      }
    });
  }

  /* 5. Progressive Scroll Reveal */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length && "IntersectionObserver" in window) {
    const revealVisibleOrAbove = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 40) {
          el.classList.add("is-visible");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
    revealVisibleOrAbove();
    window.addEventListener("scroll", revealVisibleOrAbove, { passive: true });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
