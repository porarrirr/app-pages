const root = document.documentElement;
const lamp = document.querySelector(".lighting");
function light(dark) {
  root.toggleAttribute("data-dark", dark);
  lamp.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#18181a" : "#f5f4ef";
}
try {
  light(sessionStorage.getItem("tvrimo.theme") === "night");
} catch {
  light(false);
}
lamp.hidden = false;
lamp.addEventListener("click", () => {
  const dark = !root.hasAttribute("data-dark");
  light(dark);
  try {
    sessionStorage.setItem("tvrimo.theme", dark ? "night" : "day");
  } catch {}
});

const menu = document.querySelector(".menu");
document.addEventListener("click", (event) => {
  if (menu.open && (!menu.contains(event.target) || event.target.closest("a"))) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
const preview = document.querySelector(".preview");
const choices = document.querySelectorAll("[data-shot]");
for (const option of choices) {
  option.addEventListener("toggle", async () => {
    if (!option.open) return;
    for (const other of choices) if (other !== option) other.open = false;
    const name = option.dataset.shot;
    if (preview.dataset.current === name) return;
    // Keep the previous screen visible until the next image is decoded.
    const next = preview.querySelector("img." + name);
    try {
      await next.decode();
    } catch {
      // If the request failed, the image's alt text describes this feature.
    }
    if (option.open) preview.dataset.current = name;
  });
}
function revealTV() {
  const item = document.getElementById(location.hash.slice(1));
  if (item?.matches("details[name=brand]")) item.open = true;
}
for (const link of document.querySelectorAll(".family a")) {
  link.addEventListener("click", () => {
    document.getElementById(link.hash.slice(1)).open = true;
  });
}
revealTV();
window.addEventListener("hashchange", revealTV);

if (preview) {
  const compact = window.matchMedia("(max-width: 710px)");
  const keys = [...document.querySelectorAll(".segments button")];
  const items = [...choices];
  function select(i) {
    items[i].open = true;
    keys.forEach((key, j) => key.setAttribute("aria-pressed", String(i === j)));
  }
  function sync() {
    if (compact.matches)
      select(
        Math.max(
          0,
          items.findIndex((item) => item.open),
        ),
      );
  }
  if (keys.length === items.length) {
    keys.forEach((key, i) => key.addEventListener("click", () => select(i)));
    compact.addEventListener("change", sync);
    sync();
    document.querySelector(".functions").classList.add("has-switcher");
    let start;
    preview.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    preview.addEventListener(
      "touchend",
      (e) => {
        if (!compact.matches || !start || e.touches.length) return;
        const delta = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        if (Math.abs(delta) > 45 && Math.abs(delta) > Math.abs(dy) * 1.5) {
          const i = items.findIndex((el) => el.open);
          select((i + (delta < 0 ? 1 : -1) + items.length) % items.length);
        }
        start = null;
      },
      { passive: true },
    );
  }
}
