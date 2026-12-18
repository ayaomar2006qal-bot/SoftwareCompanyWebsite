const privacyTab = document.getElementById("privacy-tab");
const termsTab = document.getElementById("terms-tab");

const privacyPanel = document.getElementById("privacy-panel");
const termsPanel = document.getElementById("terms-panel");

function showTab(tab) {
  const showPrivacy = tab === "privacy";

  privacyPanel.hidden = !showPrivacy;
  termsPanel.hidden = showPrivacy;

  privacyTab.setAttribute("aria-selected", String(showPrivacy));
  termsTab.setAttribute("aria-selected", String(!showPrivacy));

  history.replaceState(
    null,
    "",
    showPrivacy ? "#privacy" : "#terms"
  );
}

privacyTab.addEventListener("click", () => {
  showTab("privacy");
});

termsTab.addEventListener("click", () => {
  showTab("terms");
});

if (window.location.hash === "#terms") {
  showTab("terms");
} else {
  showTab("privacy");
}
