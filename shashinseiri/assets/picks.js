const picks = document.querySelector(".picks");
for (const photo of picks.querySelectorAll("button")) {
  photo.addEventListener("click", () => {
    const remove = photo.getAttribute("aria-pressed") === "false";
    photo.setAttribute("aria-pressed", remove);
    photo.querySelector("span").textContent = remove ? picks.dataset.remove : picks.dataset.keep;
  });
}
picks.hidden = false;
