const intro = document.querySelector(".biz-intro");
const introStage = intro.querySelector(".intro-stage");
const introHeading = intro.querySelector(".intro-heading");
const introPhrase = intro.querySelector(".intro-phrase");
const engineer = intro.querySelector(".intro-engineer");
const drawer = document.querySelector("#hikidashi");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let introFrame = null;
let previousIntroProgress;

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

  const stageStyle = getComputedStyle(introStage);
  const stickyTop = parseFloat(stageStyle.top);
  const scrollScale = Number(stageStyle.getPropertyValue("--intro-scroll-scale"));
  const progress = (stickyTop - intro.getBoundingClientRect().top) / distance * scrollScale;
  const room = Math.max(0, introPhrase.clientWidth - engineer.offsetWidth);
  const prefixWidth = introPhrase.getBoundingClientRect().left - introHeading.getBoundingClientRect().left;
  const rowHeight = engineer.offsetHeight + parseFloat(getComputedStyle(introHeading).rowGap);
  const speakerSettled = 0.35;
  const speakerLeaves = 0.445;
  const speakerCleared = 0.565;
  const designSettled = 0.93;
  const revealStart = 1.18;
  const revealEnd = revealStart + 0.25;
  const revealToneEnd = revealEnd + 0.0775;
  intro.style.setProperty("--engineer-shift", `${room}px`);
  intro.style.setProperty("--engineer-progress", scrollPhase(progress, 0.011, 0.156));
  intro.style.setProperty("--engineer-drop", `${rowHeight * scrollPhase(progress, speakerCleared, 0.668)}px`);
  intro.style.setProperty("--engineer-return", `${(prefixWidth + room) * scrollPhase(progress, 0.605, 0.675)}px`);
  const speakerEntry = scrollPhase(progress, 0.20, speakerSettled);
  const speakerExit = scrollPhase(progress, speakerLeaves, speakerCleared);
  intro.style.setProperty("--speaker-offset", 1 - speakerEntry - speakerExit);
  intro.style.setProperty("--design-offset", 1 - scrollPhase(progress, 0.75, designSettled));
  const revealTone = 1 - scrollPhase(progress, revealEnd, revealToneEnd);
  const inkSwitch = Number(stageStyle.getPropertyValue("--reveal-ink-switch"));
  intro.style.setProperty("--scene-open", scrollPhase(progress, revealStart, revealEnd));
  intro.style.setProperty("--scene-tone", revealTone);
  intro.toggleAttribute("data-reveal-dark", revealTone >= inkSwitch);

  const activeFinish = intro.dataset.introFinish;
  const finishVisible = activeFinish === "speaker"
    ? progress >= speakerSettled && progress < speakerCleared
    : progress >= designSettled && progress < revealEnd;
  if (activeFinish && !finishVisible) {
    intro.removeAttribute("data-intro-finish");
  }
  const speakerFinished = previousIntroProgress < speakerSettled && progress >= speakerSettled && progress < speakerLeaves;
  const designFinished = previousIntroProgress < designSettled && progress >= designSettled && progress < revealStart;
  if (speakerFinished || designFinished) {
    // Restart the effect if a fast scroll jumps directly between the two phrases.
    if (activeFinish) {
      engineer.getBoundingClientRect();
    }
    intro.dataset.introFinish = speakerFinished ? "speaker" : "design";
  }
  previousIntroProgress = progress;
}

function queueIntroUpdate() {
  if (introFrame === null && !reduceMotion.matches) {
    introFrame = requestAnimationFrame(updateIntro);
  }
}

intro.setAttribute("data-scroll-intro", "");
window.addEventListener("scroll", queueIntroUpdate, { passive: true });
window.addEventListener("resize", queueIntroUpdate);
reduceMotion.addEventListener("change", () => {
  previousIntroProgress = undefined;
  intro.removeAttribute("data-intro-finish");
  queueIntroUpdate();
});
drawer.addEventListener("toggle", () => {
  if (!drawer.open || document.querySelector("#instagram-embed-script")) return;

  const script = document.createElement("script");
  script.id = "instagram-embed-script";
  script.src = "https://www.instagram.com/embed.js";
  script.async = true;
  script.addEventListener("load", () => window.instgrm?.Embeds.process(), { once: true });
  script.addEventListener("error", () => script.remove(), { once: true });
  document.head.append(script);
});
queueIntroUpdate();
