const phones = document.querySelector("main section [role=group]");
const tablet = document.querySelector('img[src$="ipad-split.png"]').closest("figure").cloneNode(true);
tablet.className = "ipad-preview";
tablet.hidden = true;
const gallery = document.createElement("div");
gallery.className = "chat-screens";
phones.before(gallery);
const controls = document.createElement("div");
gallery.append(controls, phones, tablet);
controls.className = "device-switch";
for (const [name, view] of [["iPhone", phones], ["iPad", tablet]]) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.setAttribute("aria-pressed", !view.hidden);
  controls.append(button);
  button.addEventListener("click", () => {
    phones.hidden = view !== phones;
    tablet.hidden = view !== tablet;
    for (const item of controls.children) item.setAttribute("aria-pressed", item === button);
  });
}
