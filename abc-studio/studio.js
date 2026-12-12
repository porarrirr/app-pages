const menu = document.querySelector(".menu");
const languages = document.querySelector("[data-lang-switcher]");

menu.hidden = false;
menu.addEventListener("click", () => {
  const opening = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", opening);
  if (opening) document.querySelector("#navigation a").focus();
});
document.addEventListener("click", (event) => {
  if (!languages.contains(event.target)) languages.open = false;
  if (!menu.contains(event.target)) menu.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (languages.open) {
    languages.open = false;
    languages.querySelector("summary").focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
  }
});

function setupTour() {
  const tabs = Array.from(document.querySelectorAll("[data-tour-tab]"));
  const panels = document.querySelectorAll("[data-tour-panel]");
  function show(selected) {
    for (const tab of tabs) {
      tab.setAttribute("aria-selected", tab === selected);
      tab.tabIndex = tab === selected ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.tourPanel !== selected.dataset.tourTab;
    }
  }

  const forward = document.dir === "rtl" ? -1 : 1;
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => show(tab));
    tab.addEventListener("keydown", (event) => {
      const positions = {
        ArrowRight: index + forward, ArrowLeft: index - forward,
        ArrowDown: index + 1, ArrowUp: index - 1,
        Home: 0, End: tabs.length - 1,
      };
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      const next = tabs[(positions[event.key] + tabs.length) % tabs.length];
      show(next);
      next.focus();
    });
  });
}

function setupPlayer(player) {
  const audio = player.querySelector("audio");
  const button = player.querySelector("button");
  const track = player.querySelector(".track");
  const slider = player.querySelector("input");
  const time = player.querySelector("time");

  function update() {
    const duration = Number(slider.max);
    const current = Number(slider.value);
    const seconds = Math.floor(current || duration);
    time.textContent = "0:" + String(seconds).padStart(2, "0");
    slider.setAttribute("aria-valuetext", "0:" + String(Math.floor(current)).padStart(2, "0"));
    track.style.setProperty("--played", (current / duration) * 100 + "%");
  }

  function showNativeControls() {
    button.hidden = track.hidden = true;
    audio.controls = true;
  }

  audio.addEventListener("error", showNativeControls);
  button.addEventListener("click", async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") showNativeControls();
    }
  });
  audio.addEventListener("play", () => button.setAttribute("aria-pressed", "true"));
  audio.addEventListener("pause", () => button.setAttribute("aria-pressed", "false"));
  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(audio.duration)) slider.max = audio.duration;
  });
  audio.addEventListener("timeupdate", () => {
    slider.value = audio.ended ? 0 : audio.currentTime;
    update();
  });
  slider.addEventListener("input", () => {
    audio.currentTime = Number(slider.value);
    update();
  });
  audio.controls = false;
  button.hidden = track.hidden = false;
}

const player = document.querySelector(".player");
if (player) {
  setupPlayer(player);
  setupTour();
}
