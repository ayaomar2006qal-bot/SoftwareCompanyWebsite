// ===============================
// 1. Theme: Light and Dark
// ===============================

const themeButton = document.getElementById("theme-toggle");
const root = document.documentElement;

function applyTheme(theme) {
  root.dataset.theme = theme;

  if (themeButton) {
    themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
  }
}

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
  applyTheme(savedTheme);
} else {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(systemDark ? "dark" : "light");
}

themeButton?.addEventListener("click", () => {
  const nextTheme =
    root.dataset.theme === "dark" ? "light" : "dark";

  applyTheme(nextTheme);
  localStorage.setItem("theme", nextTheme);
});

// ===============================
// 2. Language: English and Arabic
// ===============================

const languageButton = document.getElementById("language-toggle");

function applyLanguage(language) {
  const isArabic = language === "ar";

  root.lang = language;
  root.dir = isArabic ? "rtl" : "ltr";

  document.querySelectorAll("[data-en][data-ar]").forEach((element) => {
    element.textContent = isArabic
      ? element.dataset.ar
      : element.dataset.en;
  });

  if (languageButton) {
    languageButton.textContent = isArabic ? "EN" : "AR";
  }

  document.title = isArabic
    ? "نوفاسوفت | حلول برمجية"
    : "NovaSoft | Software Solutions";
}

const savedLanguage = localStorage.getItem("language") || "en";
applyLanguage(savedLanguage);

languageButton?.addEventListener("click", () => {
  const nextLanguage = root.lang === "ar" ? "en" : "ar";

  applyLanguage(nextLanguage);
  localStorage.setItem("language", nextLanguage);
});

// ===============================
// 3. Headroom Header
// ===============================

const header = document.getElementById("site-header");

let lastScrollPosition = window.scrollY;

window.addEventListener("scroll", () => {
  const currentScroll = window.scrollY;

  if (currentScroll < 80) {
    header?.classList.remove("header-hidden");
  } else if (currentScroll > lastScrollPosition) {
    header?.classList.add("header-hidden");
  } else {
    header?.classList.remove("header-hidden");
  }

  lastScrollPosition = currentScroll;
});

// ===============================
// 4. Scroll Animations
// ===============================

const revealSections = document.querySelectorAll(".reveal");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (reducedMotion) {
  revealSections.forEach((section) => {
    section.classList.add("visible");
  });
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealSections.forEach((section) => {
    revealObserver.observe(section);
  });
}

// ===============================
// 5. Unavailable Projects Tooltip
// ===============================

const unavailableProjects = document.querySelectorAll(".unavailable");

unavailableProjects.forEach((project) => {
  project.addEventListener("click", () => {
    project.classList.toggle("tooltip-visible");

    setTimeout(() => {
      project.classList.remove("tooltip-visible");
    }, 2000);
  });

  project.addEventListener("blur", () => {
    project.classList.remove("tooltip-visible");
  });
});

console.log("[landing] JavaScript loaded successfully");
