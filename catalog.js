const filters = document.querySelectorAll("nav button");
const cards = document.querySelectorAll("main a");
for (const filter of filters) {
  filter.addEventListener("click", () => {
    for (const button of filters) {
      button.setAttribute("aria-pressed", button === filter);
    }
    for (const card of cards) {
      card.hidden = filter !== filters[0] && card.dataset.category !== filter.dataset.category;
    }
  });
}
document.querySelector("nav").hidden = false;
