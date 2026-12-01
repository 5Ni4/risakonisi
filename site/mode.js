const modes = {
  biz: "BIZ",
  art: "ART",
  kansai: "関西人",
};

const links = [...document.querySelectorAll("[data-switch]")];
const views = [...document.querySelectorAll(".view")];
const status = document.querySelector("#mode-status");
const themeColor = document.querySelector('meta[name="theme-color"]');

function renderMode(announce = false) {
  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  const mode = Object.hasOwn(modes, requestedMode) ? requestedMode : "biz";
  document.documentElement.dataset.mode = mode;
  document.title = `risakonisi — ${modes[mode]}`;
  themeColor.content = getComputedStyle(document.body).backgroundColor;

  for (const view of views) {
    view.hidden = view.id !== mode;
  }
  for (const link of links) {
    if (link.dataset.switch === mode) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  if (announce) {
    status.textContent = `${modes[mode]}に切り替えました`;
  }
}

for (const link of links) {
  link.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    if (link.hasAttribute("aria-current")) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("mode", link.dataset.switch);
    window.history.pushState(null, "", url);
    renderMode(true);
  });
}

window.addEventListener("popstate", () => renderMode(true));
renderMode();
