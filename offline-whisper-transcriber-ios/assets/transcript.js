// Use the localized feature descriptions and matching screenshots for the tour.
const visual = document.querySelector(".hero-visual");
const transcript = visual.querySelector("img");
const steps = document.createElement("div");
steps.className = "transcription-steps";
visual.removeAttribute("aria-hidden");
visual.querySelector(".phone:last-child").remove();
visual.prepend(steps);
for (const row of document.querySelectorAll("#features .feature-row")) {
  const screen = row.querySelector(".feature-media img");
  const step = document.createElement("button");
  step.type = "button";
  step.textContent = row.querySelector(".eyebrow").textContent;
  step.addEventListener("click", () => {
    transcript.src = screen.src;
    transcript.alt = screen.alt;
    for (const item of steps.children) item.setAttribute("aria-pressed", item === step);
  });
  steps.append(step);
}
steps.firstElementChild.click();
