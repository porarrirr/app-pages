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
  const closeLabels = {
    "ar": "إغلاق",
    "bn": "বন্ধ করুন",
    "ca": "Tanca",
    "cs": "Zavřít",
    "da": "Luk",
    "de": "Schließen",
    "el": "Κλείσιμο",
    "en": "Close",
    "es": "Cerrar",
    "fi": "Sulje",
    "fr": "Fermer",
    "gu": "બંધ કરો",
    "he": "סגירה",
    "hi": "बंद करें",
    "hr": "Zatvori",
    "hu": "Bezárás",
    "id": "Tutup",
    "it": "Chiudi",
    "ja": "閉じる",
    "kn": "ಮುಚ್ಚಿ",
    "ko": "닫기",
    "ks": "بند کٔرِو",
    "mai": "बन्न करू",
    "ml": "അടയ്ക്കുക",
    "mr": "बंद करा",
    "ms": "Tutup",
    "nb": "Lukk",
    "ne": "बन्द गर्नुहोस्",
    "nl": "Sluiten",
    "or": "ବନ୍ଦ କରନ୍ତୁ",
    "pa": "ਬੰਦ ਕਰੋ",
    "pl": "Zamknij",
    "pt-br": "Fechar",
    "pt-pt": "Fechar",
    "ro": "Închide",
    "ru": "Закрыть",
    "sk": "Zavrieť",
    "sl": "Zapri",
    "sv": "Stäng",
    "ta": "மூடு",
    "te": "మూసివేయి",
    "th": "ปิด",
    "tr": "Kapat",
    "uk": "Закрити",
    "ur": "بند کریں",
    "vi": "Đóng",
    "zh-hans": "关闭",
    "zh-hant": "關閉"
  };
  function localizeClose() {
    const lang = document.documentElement.lang.toLowerCase();
    const base = lang.split("-")[0];
    close.setAttribute("aria-label", closeLabels[lang] ?? closeLabels[base === "no" ? "nb" : base] ?? closeLabels.en);
  }
  localizeClose();
  window.addEventListener("studytrail:langchange", localizeClose);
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
