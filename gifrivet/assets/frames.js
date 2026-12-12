const stage = document.querySelector("[data-instrument-stage]");
const toggle = stage.querySelector(".play-toggle");
const strip = stage.querySelector(".anim-playhead").parentElement;
const frames = [...strip.children].slice(0, -1);
const animations = () => stage.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation);
const loopLength = strip.querySelector(".anim-playhead").getAnimations()[0]?.effect.getTiming().duration;

function setPaused(paused) {
  stage.classList.toggle("paused", paused);
  toggle.textContent = paused ? "▶" : "Ⅱ";
  toggle.setAttribute("aria-pressed", String(!paused));
  for (const animation of animations()) {
    if (paused) animation.pause();
    else animation.play();
  }
}

if (loopLength) {
  toggle.hidden = false;
  toggle.addEventListener("click", () => setPaused(!stage.classList.contains("paused")));
  frames.forEach((cell, index) => {
    const button = document.createElement("button");
    button.className = cell.className + " frame";
    button.textContent = cell.textContent.trim();
    button.addEventListener("click", () => {
      setPaused(true);
      for (const animation of animations()) {
        animation.currentTime = index / frames.length * loopLength;
      }
    });
    cell.replaceWith(button);
  });
}
