// Keep the current screenshot and translated description when the user switches tabs.
const screenshots = document.querySelectorAll(
  "main > section:first-of-type :is(figure, .device-iphone-screen, .hero-visual .phone) img, .feature-media .phone img"
);
if (typeof HTMLDialogElement !== "undefined" && screenshots.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "screen-view";
  const enlarged = new Image();
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", document.documentElement.lang === "ja" ? "閉じる" : "Close");
  dialog.append(enlarged, close);
  dialog.addEventListener("click", () => dialog.close());
  document.body.append(dialog);

  for (const image of screenshots) {
    if (image.closest("a, button, [aria-hidden=true]")) continue;
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "screen-zoom";
    zoom.setAttribute("aria-haspopup", "dialog");
    image.replaceWith(zoom);
    zoom.append(image);
    zoom.addEventListener("click", () => {
      enlarged.src = image.currentSrc || image.src;
      enlarged.alt = image.alt;
      dialog.setAttribute("aria-label", image.alt);
      dialog.showModal();
    });
  }
}
