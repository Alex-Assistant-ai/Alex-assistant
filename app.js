(() => {
  const script = document.currentScript || document.querySelector("script[data-base]");
  const base = (script && script.dataset.base) || ".";
  const cfg = window.ALEX_CONFIG || {};

  const setAttrAll = (selector, attr, value) => {
    document.querySelectorAll(selector).forEach((el) => el.setAttribute(attr, value));
  };
  const setTextAll = (selector, value) => {
    document.querySelectorAll(selector).forEach((el) => { el.textContent = value; });
  };

  const repo = String(cfg.githubRepo || "").trim();
  const repoReady = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo) &&
                    !repo.includes("YOUR_GITHUB_USERNAME");
  const downloadUrl = "https://github.com/" + repo + "/releases/latest/download/Alex.exe";
  const releasesUrl = "https://github.com/" + repo + "/releases";

  if (repoReady) {
    setAttrAll("[data-download]", "href", downloadUrl);
    setAttrAll("[data-releases]", "href", releasesUrl);
  }
  if (cfg.telegramBot) {
    setAttrAll("[data-telegram]", "href", "https://t.me/" + encodeURIComponent(cfg.telegramBot));
  }
  if (cfg.supportEmail) {
    setAttrAll("[data-email]", "href", "mailto:" + cfg.supportEmail);
    setTextAll("[data-email]", cfg.supportEmail);
  }

  // Актуальная версия и размер из updates/latest.json.
  fetch(base + "/updates/latest.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((manifest) => {
      if (!manifest) return;
      if (manifest.version) setTextAll("[data-version]", String(manifest.version));
    })
    .catch(() => { /* статическая версия в HTML останется как есть */ });

  // Мобильное меню.
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Тень шапки при прокрутке.
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Плавное появление блоков при прокрутке.
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Год в подвале.
  setTextAll("[data-year]", String(new Date().getFullYear()));
})();
