const modes = {
  biz: "BIZ",
  art: "ART",
  kansai: "関西人",
};

const links = [...document.querySelectorAll("[data-switch]")];
const views = [...document.querySelectorAll(".view")];
const status = document.querySelector("#mode-status");
const themeColor = document.querySelector('meta[name="theme-color"]');
const intro = document.querySelector(".biz-intro");
const introStage = intro.querySelector(".intro-stage");
const introPhrase = intro.querySelector(".intro-phrase");
const engineer = intro.querySelector(".intro-engineer");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let introFrame = null;

function easePhase(progress, start, end) {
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
  const scrolled = stickyTop - intro.getBoundingClientRect().top;
  const progress = scrolled / distance;
  const room = Math.max(0, introPhrase.clientWidth - engineer.offsetWidth);
  intro.style.setProperty("--engineer-shift", `${room * easePhase(progress, 0.03, 0.25)}px`);
  intro.style.setProperty("--speaker-rise", easePhase(progress, 0.32, 0.55));
  intro.style.setProperty("--design-rise", easePhase(progress, 0.66, 0.89));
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
    intro.style.removeProperty("--engineer-shift");
    intro.style.removeProperty("--speaker-rise");
    intro.style.removeProperty("--design-rise");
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
