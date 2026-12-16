(function () {
  "use strict";

  var PAGE = document.body.getAttribute("data-page") || "index";
  var UPDATED = PAGE === "privacy" ? "2026-12-14" : "2026-12-17";
  var CONTACT_EMAIL = "musicbunseiki@rarari.org";
  var STORAGE_KEY = "soniclens-lang";
  var DEFAULT_LOCALE = "ja";


  var LOCALES = [
    "ja", "en", "es", "zh", "fr",
    "ar-SA", "bn-BD", "ca", "cs", "da", "de-DE", "el",
    "en-AU", "en-CA", "en-GB", "es-MX", "fi", "fr-CA",
    "gu-IN", "he", "hi", "hr", "hu", "id", "it",
    "kn-IN", "ko", "ml-IN", "mr-IN", "ms", "nl-NL", "no",
    "or-IN", "pa-IN", "pl", "pt-BR", "pt-PT", "ro", "ru",
    "sk", "sl-SI", "sv", "ta-IN", "te-IN", "th", "tr", "uk",
    "ur-PK", "vi", "zh-Hant"
  ];

  var LOWER_TO_CANONICAL = {};
  LOCALES.forEach(function (code) {
    LOWER_TO_CANONICAL[code.toLowerCase()] = code;
  });

  var RTL_LOCALES = { "ar-sa": true, "he": true, "ur-pk": true };


  var LANG_ATTR = { "zh": "zh-Hans" };


  var BASE_ALIAS = {
    de: "de-DE", pt: "pt-BR", nb: "no", nn: "no", no: "no",
    ar: "ar-SA", bn: "bn-BD", gu: "gu-IN", kn: "kn-IN",
    ml: "ml-IN", mr: "mr-IN", or: "or-IN", pa: "pa-IN",
    sl: "sl-SI", ta: "ta-IN", te: "te-IN", ur: "ur-PK", nl: "nl-NL"
  };

  function normalizeLocale(raw) {
    if (!raw) return null;
    var v = String(raw).trim().replace(/_/g, "-").toLowerCase();
    if (!v) return null;
    if (LOWER_TO_CANONICAL[v]) return LOWER_TO_CANONICAL[v];
    if (v === "es-419") return "es-MX";
    if (v.indexOf("zh") === 0) {
      return /hant|tw|hk|mo/.test(v) ? "zh-Hant" : "zh";
    }
    var base = v.split("-")[0];
    if (LOWER_TO_CANONICAL[base]) return LOWER_TO_CANONICAL[base];
    if (BASE_ALIAS[base] && LOWER_TO_CANONICAL[BASE_ALIAS[base].toLowerCase()]) {
      return BASE_ALIAS[base];
    }
    return null;
  }

  function detectLocale() {
    try {
      var params = new URLSearchParams(location.search);
      var q = params.get("lang") || params.get("hl");
      var fromQuery = normalizeLocale(q);
      if (fromQuery) return fromQuery;
    } catch (_) {}
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      var fromStored = normalizeLocale(stored);
      if (fromStored) return fromStored;
    } catch (_) {}
    var langs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language];
    for (var i = 0; i < langs.length; i += 1) {
      var match = normalizeLocale(langs[i]);
      if (match) return match;
    }
    return DEFAULT_LOCALE;
  }

  function localeName(code) {
    if (code === "or-IN") return "ଓଡ଼ିଆ";
    if (code === "zh") return "简体中文";
    if (code === "zh-Hant") return "繁體中文";
    try {
      var names = new Intl.DisplayNames([code], { type: "language" });
      const language = code.split("-")[0];
      const multiple = LOCALES.filter(item => item.split("-")[0] === language).length > 1;
      return names.of(multiple ? code : language) || code;
    } catch (_) {
      return code;
    }
  }

  function buildPicker() {
    var select = document.getElementById("langSelect");
    if (!select) return;
    select.replaceChildren();
    LOCALES.forEach(function (code) {
      var option = document.createElement("option");
      option.value = code;
      option.textContent = localeName(code);
      option.lang = LANG_ATTR[code] || code;
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      applyLang(select.value);
    });
  }

  function fillPlaceholders(value) {
    return String(value)
      .replace(/\{year\}/g, String(new Date().getFullYear()))
      .replace(/\{updated\}/g, UPDATED);
  }

  const pageLinks = document.querySelectorAll('a[href^="./"], a[href^="support.html"], a[href^="privacy.html"]');

  function render(dict, code) {
    var strings = {};
    if (dict.shared) {
      Object.keys(dict.shared).forEach(function (k) { strings[k] = dict.shared[k]; });
    }
    Object.keys(dict[PAGE] || {}).forEach(function (k) { strings[k] = dict[PAGE][k]; });

    document.documentElement.lang = LANG_ATTR[code] || code;
    document.documentElement.dir = RTL_LOCALES[code.toLowerCase()] ? "rtl" : "ltr";

    if (typeof strings.pageTitle === "string" && strings.pageTitle) {
      document.title = strings.pageTitle;
    }
    if (typeof strings.metaDesc === "string" && strings.metaDesc) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", strings.metaDesc);
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var value = strings[key];
      if (typeof value === "string" && value) {
        const text = fillPlaceholders(value);
        el.textContent = text;
        if (PAGE === "index" && key === "title" && text.includes("\n")) {
          const [line, rest] = text.split("\n");
          el.replaceChildren(line, document.createElement("br"), rest);
        }
      }
    });

    if (PAGE === "index") {
      document.title = "SonicLens — " + strings.title.replace(/\n/g, "");
      document.dispatchEvent(new CustomEvent("studio:language", { detail: { language: code, strings } }));
    }

    // Keep the same language when storage is unavailable or a link is shared.
    pageLinks.forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set("lang", code);
      link.href = url.href;
    });

    if (PAGE === "support" && Array.isArray(strings.faq)) {
      var faqList = document.getElementById("faqList");
      if (faqList) {
        faqList.replaceChildren();
        strings.faq.forEach(function (item) {
          var wrap = document.createElement("details");
          wrap.className = "faq-item";
          var q = document.createElement("summary");
          q.className = "faq-q";
          q.textContent = item.q;
          var a = document.createElement("p");
          a.className = "faq-a";
          a.textContent = item.a;
          wrap.appendChild(q);
          wrap.appendChild(a);
          faqList.appendChild(wrap);
        });
      }
    }

    document.querySelectorAll("#mailLink").forEach(function (link) {
      if (typeof strings.mailSubject === "string" && strings.mailSubject) {
        link.setAttribute(
          "href",
          "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(strings.mailSubject)
        );
      }
    });

    var select = document.getElementById("langSelect");
    if (select) {
      select.value = code;
      document.querySelector(".language span").textContent = localeName(code);
      if (typeof strings.langLabel === "string" && strings.langLabel) {
        select.setAttribute("aria-label", strings.langLabel);
      }
    }
  }

  var dictCache = {};
  var requestId = 0;

  function loadDict(code) {
    if (dictCache[code]) return Promise.resolve(dictCache[code]);
    return fetch("assets/locales/" + code + ".json?v=2")
      .then(function (res) {
        if (!res.ok) throw new Error(code + ": " + res.status);
        return res.json();
      })
      .then(function (json) {
        dictCache[code] = json;
        return json;
      });
  }

  function applyLang(requested) {
    var id = ++requestId;
    var code = normalizeLocale(requested) || detectLocale();
    return loadDict(code)
      .catch(function () {
        code = DEFAULT_LOCALE;
        return loadDict(code);
      })
      .then(function (dict) {
        if (id !== requestId) return;
        render(dict, code);
        if (location.hash) {
          document.getElementById(location.hash.slice(1))?.scrollIntoView();
        }
        try {
          localStorage.setItem(STORAGE_KEY, code);
        } catch (_) {}
        try {
          var url = new URL(location.href);
          url.searchParams.set("lang", code);
          history.replaceState(null, "", url);
        } catch (_) {}
      })
      .catch(function (err) {
        console.error("SonicLens i18n:", err);
      });
  }

  buildPicker();
  applyLang(detectLocale());
})();
