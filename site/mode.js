const modes = {
  biz: "BIZ",
  art: "ART",
  kansai: "関西人",
};

const header = document.querySelector(".site-header");
const footer = document.querySelector(".site-footer");
const modeNav = document.querySelector(".mode-nav");
const links = [...modeNav.querySelectorAll("[data-switch]")];
const views = [...document.querySelectorAll(".view")];
const status = document.querySelector("#mode-status");
const themeColor = document.querySelector('meta[name="theme-color"]');
const intro = document.querySelector(".biz-intro");
const introStage = intro.querySelector(".intro-stage");
const introHeading = intro.querySelector(".intro-heading");
const introPhrase = intro.querySelector(".intro-phrase");
const engineer = intro.querySelector(".intro-engineer");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let introFrame = null;

function scrollPhase(progress, start, end) {
  const fraction = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return fraction * fraction * (3 - 2 * fraction);
}

function updateIntro() {
  introFrame = null;
  const distance = intro.offsetHeight - introStage.offsetHeight;
  if (distance <= 0) {
    return;
  }

  const stickyTop = parseFloat(getComputedStyle(introStage).top);
  const progress = (stickyTop - intro.getBoundingClientRect().top) / distance;
  const room = Math.max(0, introPhrase.clientWidth - engineer.offsetWidth);
  const prefixWidth = introPhrase.getBoundingClientRect().left - introHeading.getBoundingClientRect().left;
  const rowHeight = engineer.offsetHeight + parseFloat(getComputedStyle(introHeading).rowGap);
  intro.style.setProperty("--engineer-shift", `${room}px`);
  intro.style.setProperty("--engineer-progress", scrollPhase(progress, 0.012, 0.175));
  intro.style.setProperty("--engineer-drop", `${rowHeight * scrollPhase(progress, 0.505, 0.62)}px`);
  intro.style.setProperty("--engineer-return", `${(prefixWidth + room) * scrollPhase(progress, 0.55, 0.63)}px`);
  const speakerEntry = scrollPhase(progress, 0.225, 0.392);
  const speakerExit = scrollPhase(progress, 0.50, 0.635);
  intro.style.setProperty("--speaker-offset", 1 - speakerEntry - speakerExit);
  intro.style.setProperty("--design-offset", 1 - scrollPhase(progress, 0.71, 0.91));
}

function queueIntroUpdate() {
  if (introFrame === null && document.documentElement.dataset.mode === "biz" && !reduceMotion.matches) {
    introFrame = requestAnimationFrame(updateIntro);
  }
}

function renderMode(announce = false) {
  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  const mode = Object.hasOwn(modes, requestedMode) ? requestedMode : "biz";
  document.documentElement.dataset.mode = mode;
  document.title = `risakonisi — ${modes[mode]}`;
  themeColor.content = getComputedStyle(document.body).backgroundColor;
  const navContainer = mode === "biz" ? footer : header;
  if (modeNav.parentElement !== navContainer) {
    const focusedLink = links.includes(document.activeElement) ? document.activeElement : null;
    navContainer.append(modeNav);
    focusedLink?.focus({ preventScroll: true });
  }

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
  queueIntroUpdate();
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
    intro.style.removeProperty("--engineer-progress");
    intro.style.removeProperty("--engineer-drop");
    intro.style.removeProperty("--engineer-return");
    intro.style.removeProperty("--speaker-offset");
    intro.style.removeProperty("--design-offset");
    renderMode(true);
    window.scrollTo(0, 0);
  });
}

intro.setAttribute("data-scroll-intro", "");
window.addEventListener("scroll", queueIntroUpdate, { passive: true });
window.addEventListener("resize", queueIntroUpdate);
reduceMotion.addEventListener("change", queueIntroUpdate);
window.addEventListener("popstate", () => renderMode(true));
renderMode();
