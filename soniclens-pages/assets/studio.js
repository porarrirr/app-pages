(() => {
  "use strict";

  const root = document.querySelector(".tour");
  const screen = root.querySelector(".screen");
  const shot = screen.querySelector("img");
  const caption = root.querySelector("figcaption");
  const narrow = matchMedia("(max-width: 760px)");
  let panel = "structure";
  let device;
  let strings;
  let language;

  const viewer = document.querySelector("#viewer");
  screen.addEventListener("click", () => {
    viewer.dataset.size = screen.dataset.size;
    viewer.querySelector("strong").textContent = shot.alt;
    viewer.querySelector("img").src = shot.src;
    viewer.querySelector("button").setAttribute("aria-label", strings.close);
    viewer.showModal();
    viewer.querySelector("div").scrollTo(0, 0);
  });
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });

  function showPanel() {
    if (!strings) return;
    const size = device || (narrow.matches ? "iphone" : "ipad");
    const name = size === "iphone" ? "iPhone" : "iPad";
    root.querySelectorAll("[data-panel]").forEach(button => {
      button.setAttribute("aria-pressed", button.dataset.panel === panel);
    });
    root.querySelectorAll("[data-device]").forEach(button => {
      button.setAttribute("aria-pressed", button.dataset.device === size);
    });
    screen.dataset.size = size;
    shot.alt = ["SonicLens", name, strings[panel]].join(" · ");
    shot.src = "assets/screens/" + language + "/" + size + "-" + panel + ".webp";
    caption.textContent = strings[panel + "Hint"];
  }
  root.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button === screen) return;
    if (button.dataset.panel) panel = button.dataset.panel;
    if (button.dataset.device) device = button.dataset.device;
    showPanel();
  });
  narrow.addEventListener("change", showPanel);

  // The local 30-second sample is separate from the track in the app screenshots.
  const audio = document.querySelector("#sample");
  const play = document.querySelector("#play");
  const seek = document.querySelector("#seek");
  const elapsed = document.querySelector("#elapsed");
  const wave = document.querySelector(".wave canvas");
  const ctx = wave.getContext("2d");
  const peaks = [94,75,68,58,42,29,21,70,63,69,72,81,88,82,62,36,62,67,64,100,72,70,60,42,39,51,73,65,75,72,87,89,80,52,49,70,61,83,88,72,65,53,38,28,56,70,56,77,68,90,83,75,44,37,73,51,91,73,70,65,51,37,42,66,71,65,77,69,93,88,71,47,59,72,41,94,75,71,62,47,36,43,95,70,81,81,67,73,86,65,46,65,68,65,100,72,71,60,45,39,51,77,80,82,70,87,89,80,54,49,87,65,84,88,72,69,56,46,40,74,80,74,89,71,73,92,82,49,46,74,52,91,73,70,65,52,42,42,66,93,75,77,68,93,88,73,47,62,83,43,95,75,68,58,44,33,21,94,66,79,80,65,74,87,66,37,62,67,64,100,72,70,60,45,39,51,77,80,82,70,87,89,80,54,49,87,65,84,88,72,65,53,43,28,72,79,71,88,70,69,90,81,46,37,73,51,91,73,70,65,51,42,42,66,93,75,77,68,93,88,73,47,62,83,43,95,75,71,62,47,36,43,95,70,81,81,67,73,86,65,46,65,68,65,100,72,71,60,45,39,51,77,80,82,70,87,89,80,54,49,87,65,84,88,72,69,56,46,40,74,80,74,89,71,73,92,82,49,46,74,52,78,86,78,70,56,51,40,32,29,26,19,14,14,10,7,5,4,2,1];
  let time = 0;
  let frame;

  function clock(value) {
    const seconds = Math.floor(value);
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  function draw() {
    const { width, height } = wave;
    const ratio = window.devicePixelRatio || 1;
    const progress = width * time / Number(seek.max);
    const count = Math.max(1, Math.floor(width / (4 * ratio)));
    const step = width / count;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < count; ++i) {
      const level = peaks[Math.floor(i * peaks.length / count)];
      const h = Math.max(2 * ratio, height * .89 * level / 100);
      ctx.fillStyle = i * step < progress ? "#ff5822" : "#96958f";
      ctx.fillRect(i * step, (height - h) / 2, step * .63, h);
    }
    ctx.fillStyle = "#f7f5ee";
    ctx.fillRect(Math.min(width - ratio * 2, progress), 0, ratio * 2, height);
  }

  new ResizeObserver(() => {
    const ratio = window.devicePixelRatio || 1;
    wave.width = Math.round(wave.clientWidth * ratio);
    wave.height = Math.round(wave.clientHeight * ratio);
    draw();
  }).observe(wave);

  function update(value) {
    time = Math.min(Number(seek.max), Math.max(0, value));
    seek.value = time;
    elapsed.textContent = clock(time);
    seek.setAttribute("aria-valuetext", clock(time));
    draw();
  }
  function jump(value) {
    update(value);
    if (audio.readyState) audio.currentTime = time;
    else if (!audio.currentSrc) audio.load();
  }
  function playing() {
    const active = !audio.paused && !audio.ended;
    document.body.classList.toggle("playing", active);
    if (strings) play.setAttribute("aria-label", active ? strings.pause : strings.play);
    cancelAnimationFrame(frame);
    if (active) tick();
  }
  function tick() {
    if (audio.readyState) update(audio.currentTime);
    if (!audio.paused) frame = requestAnimationFrame(tick);
  }
  play.addEventListener("click", () => {
    if (!audio.paused) return audio.pause();
    if (time >= Number(seek.max)) jump(0);
    audio.play().catch(playing);
  });
  audio.addEventListener("loadedmetadata", () => { if (time) audio.currentTime = time; });
  audio.addEventListener("playing", playing);
  audio.addEventListener("pause", playing);
  audio.addEventListener("ended", () => { update(0); playing(); });
  audio.addEventListener("error", () => {
    // Keep the sample available through the browser's native player.
    play.hidden = true;
    audio.controls = true;
  });
  seek.addEventListener("input", () => jump(Number(seek.value)));
  document.querySelector("#back").addEventListener("click", () => jump(time - 10));
  document.querySelector("#forward").addEventListener("click", () => jump(time + 10));

  document.addEventListener("studio:language", event => {
    ({ language, strings } = event.detail);
    document.querySelector("#back").setAttribute("aria-label", strings.seek_back);
    document.querySelector("#forward").setAttribute("aria-label", strings.seek_forward);
    seek.setAttribute("aria-label", strings.playback_position);
    playing();
    showPanel();
  });
})();
