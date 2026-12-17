const privacyTab = document.getElementById("privacy-tab");
const termsTab = document.getElementById("terms-tab");
const privacyPanel = document.getElementById("privacy-panel");
const termsPanel = document.getElementById("terms-panel");

function selectTab(tab) {
  const showPrivacy = tab === "privacy";

  privacyPanel.hidden = !showPrivacy;
  termsPanel.hidden = showPrivacy;

  privacyTab.setAttribute("aria-selected", String(showPrivacy));
  termsTab.setAttribute("aria-selected", String(!showPrivacy));

  if (showPrivacy) {
    history.replaceState(null, "", "#privacy");
  } else {
    history.replaceState(null, "", "#terms");
  }
}

privacyTab.addEventListener("click", () => selectTab("privacy"));
termsTab.addEventListener("click", () => selectTab("terms"));

function selectTabFromHash() {
  const hash = window.location.hash.toLowerCase();

  if (hash === "#terms") {
    selectTab("terms");
  } else {
    selectTab("privacy");
  }
}

window.addEventListener("hashchange", selectTabFromHash);

privacyTab.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") {
    termsTab.focus();
    selectTab("terms");
  }
});

termsTab.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") {
    privacyTab.focus();
    selectTab("privacy");
  }
});

const languageButton = document.getElementById("language-toggle");

function applyLanguage(language) {
  const isArabic = language === "ar";

  document.documentElement.lang = language;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";

  document.querySelectorAll("[data-en][data-ar]").forEach(element => {
    element.textContent = isArabic
      ? element.dataset.ar
      : element.dataset.en;
  });

  languageButton.textContent = isArabic ? "English" : "العربية";

  document.title = isArabic
    ? "NovaSoft | المعلومات القانونية"
    : "NovaSoft | Legal Information";

  localStorage.setItem("novasoft-language", language);
}

const savedLanguage = localStorage.getItem("novasoft-language") || "en";
applyLanguage(savedLanguage);

languageButton.addEventListener("click", () => {
  const currentLanguage = document.documentElement.lang;
  applyLanguage(currentLanguage === "ar" ? "en" : "ar");
});

const themeButton = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  themeButton.textContent = theme === "dark"
    ? "☀️ Light"
    : "🌙 Dark";

  localStorage.setItem("novasoft-theme", theme);
}

const savedTheme = localStorage.getItem("novasoft-theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

applyTheme(savedTheme || (systemDark ? "dark" : "light"));

themeButton.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

selectTabFromHash();
