/* ==========================================================
   FOOD COURT – Zamalek Promenade (Compact Bento Hub Edition)
   ==========================================================
   All 5 restaurants live inside ./menus/<id>/ in this SAME repo.
   Clicking a tile opens its menu inside the same URL using hash
   routing (#go-crispy, #e3genha, #5-burger, #batatsaya, #mabhara).
   ========================================================== */
const CONFIG = {
  logo: "food_court_logo.jpg",
  instagramUrl: "https://www.instagram.com/foodcourt.zamalek?exln=MXZrZWxxeTUwZHdmNA==",

  // Ordered for balanced Bento Grid: [top-right, top-left, center wide, bottom-right, bottom-left]
  restaurants: [
    {
      id: "go-crispy",
      name: { ar: "GO CRISPY", en: "GO CRISPY" },
      tag: { ar: "فراخ كريسبي", en: "Crispy chicken" },
      url: "menus/go-crispy/index.html",
      image: "go_crispy_logo_.jpg",
      storageKey: "gc-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "e3genha",
      name: { ar: "أعجنها", en: "E3GENHA" },
      tag: { ar: "بيتزا وفطير", en: "Pizza & feteer" },
      url: "menus/e3genha/index.html",
      image: "e3genha_logo_.jpg",
      storageKey: "e3genha-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "5-burger",
      name: { ar: "5 BURGER", en: "5 BURGER" },
      tag: { ar: "برجر وساندوتشات", en: "Burgers & sides" },
      url: "menus/5-burger/index.html",
      image: "5-burger_logo.jpg",
      storageKey: "5b-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "batatsaya",
      name: { ar: "بطاطساية", en: "BATATSAYA" },
      tag: { ar: "بطاطس ووافل", en: "Fries & waffles" },
      url: "menus/batatsaya/index.html",
      image: "batatsay_logo.jpg",
      storageKey: "batatsaya-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "mabhara",
      name: { ar: "مبهرة", en: "MABHARA" },
      tag: { ar: "باستا ونودلز", en: "Pasta & noodles" },
      url: "menus/mabhara/index.html",
      image: "mubhara_logo.jpg",
      storageKey: "mabhara-lang",
      langBtnSelector: "#langBtn"
    }
  ]
};

const I18N = {
  ar: {
    location: "ممشى الزمالك",
    langBtn: "EN",
    langAria: "Switch language to English",
    instagramAria: "حساب FOOD COURT الرسمي على إنستجرام",
    instagramText: "إنستجرام",
    logoAlt: "شعار FOOD COURT ممشى الزمالك",
    pickLabel: "اختر مطعمك واستكشف المنيو",
    opensHere: "يفتح داخل نفس الصفحة",
    backBtn: "المطاعم",
    backAria: "الرجوع إلى قائمة المطاعم",
    loadingMenu: "جاري تحميل المنيو...",
    footer: "FOOD COURT – ممشى الزمالك",
    title: "FOOD COURT | ممشى الزمالك"
  },
  en: {
    location: "Zamalek Promenade",
    langBtn: "ع",
    langAria: "التبديل إلى اللغة العربية",
    instagramAria: "FOOD COURT official Instagram",
    instagramText: "Instagram",
    logoAlt: "FOOD COURT Zamalek Promenade logo",
    pickLabel: "Choose your restaurant & explore the menu",
    opensHere: "opens inside this page",
    backBtn: "Restaurants",
    backAria: "Back to restaurants list",
    loadingMenu: "Loading menu...",
    footer: "FOOD COURT – Zamalek Promenade",
    title: "FOOD COURT | Zamalek Promenade"
  }
};

const STORAGE_KEY = "foodcourt-lang";
const EXTS = ["jpg", "jpeg", "png", "webp"];
let lang = "ar";
let activeRestaurantId = null;

function readLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "en" || v === "ar" ? v : "ar";
  } catch (e) {
    return "ar";
  }
}

function saveLang(v) {
  try {
    localStorage.setItem(STORAGE_KEY, v);
    CONFIG.restaurants.forEach(function (r) {
      if (r.storageKey) localStorage.setItem(r.storageKey, v);
    });
  } catch (e) {}
}

function attachFallback(img, file) {
  const base = file.replace(/\.[^.]+$/, "");
  const tried = new Set([file.split(".").pop().toLowerCase()]);
  img.addEventListener("error", function onErr() {
    const next = EXTS.find(function (e) { return !tried.has(e); });
    if (!next) { img.removeEventListener("error", onErr); img.alt = ""; return; }
    tried.add(next);
    img.src = base + "." + next;
  });
}

function findRestaurant(id) {
  return CONFIG.restaurants.find(function (r) { return r.id === id; }) || null;
}

function syncIframeLang(r) {
  if (!r) return;
  const frame = document.getElementById("viewer-frame");
  try {
    const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    if (!doc || !doc.documentElement) return;
    const currentFrameLang = (doc.documentElement.lang || "ar").toLowerCase().slice(0, 2);
    if (currentFrameLang !== lang && r.langBtnSelector) {
      const btn = doc.querySelector(r.langBtnSelector);
      if (btn) btn.click();
    }
  } catch (e) {}
}

function buildTiles() {
  const wrap = document.getElementById("cards");
  CONFIG.restaurants.forEach(function (r, i) {
    const a = document.createElement("a");
    a.className = "tile tile--" + r.id;
    a.href = "#" + r.id;
    a.style.setProperty("--i", i);
    a.dataset.id = r.id;

    a.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      navigateToRestaurant(r.id);
    });

    const logoWrap = document.createElement("div");
    logoWrap.className = "tile__logo-wrap";
    const img = document.createElement("img");
    img.className = "tile__logo";
    img.src = r.image;
    img.width = 180;
    img.height = 180;
    img.decoding = "async";
    img.loading = "eager";
    attachFallback(img, r.image);
    logoWrap.appendChild(img);

    const meta = document.createElement("div");
    meta.className = "tile__meta";
    meta.innerHTML =
      '<h2 class="tile__name"></h2>' +
      '<span class="tile__tag"></span>';

    const arrow = document.createElement("span");
    arrow.className = "tile__arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

    a.appendChild(logoWrap);
    a.appendChild(meta);
    a.appendChild(arrow);
    wrap.appendChild(a);
  });
}

function buildViewerTabs() {
  const nav = document.getElementById("viewer-tabs");
  CONFIG.restaurants.forEach(function (r) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "viewer__tab";
    btn.dataset.id = r.id;
    btn.addEventListener("click", function () {
      navigateToRestaurant(r.id, true);
    });
    nav.appendChild(btn);
  });
}

function updateActiveTab(id) {
  document.querySelectorAll(".viewer__tab").forEach(function (btn) {
    const active = btn.dataset.id === id;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    if (active) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });
}

function openViewer(id) {
  const r = findRestaurant(id);
  if (!r) return;

  const viewer = document.getElementById("menu-viewer");
  const frame = document.getElementById("viewer-frame");
  const loading = document.getElementById("viewer-loading");
  const titleEl = document.getElementById("viewer-title");

  activeRestaurantId = r.id;
  saveLang(lang);

  titleEl.textContent = r.name[lang];
  document.title = r.name[lang] + " | FOOD COURT";
  frame.title = r.name[lang];
  updateActiveTab(r.id);

  viewer.hidden = false;
  document.body.classList.add("viewer-open");

  if (frame.dataset.loadedId !== r.id) {
    loading.classList.remove("is-hidden");
    frame.dataset.loadedId = r.id;
    frame.src = r.url;
  } else {
    loading.classList.add("is-hidden");
    syncIframeLang(r);
  }
}

function closeViewer(updateHash) {
  const viewer = document.getElementById("menu-viewer");
  if (viewer.hidden && !activeRestaurantId) return;

  activeRestaurantId = null;
  viewer.hidden = true;
  document.body.classList.remove("viewer-open");
  document.title = I18N[lang].title;

  if (updateHash && window.location.hash && window.location.hash !== "#restaurants") {
    history.pushState("", document.title, window.location.pathname + window.location.search + "#restaurants");
  }
}

function navigateToRestaurant(id, replace) {
  const hash = "#" + id;
  if (window.location.hash !== hash) {
    if (replace && activeRestaurantId) {
      history.replaceState(null, "", hash);
    } else {
      history.pushState(null, "", hash);
    }
  }
  openViewer(id);
}

function syncFromHash() {
  const raw = (window.location.hash || "").replace(/^#/, "").trim();
  const r = findRestaurant(raw);
  if (r) {
    openViewer(r.id);
  } else {
    closeViewer(false);
  }
}

function applyLang(next) {
  lang = next;
  const t = I18N[lang];
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t[el.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    el.setAttribute("aria-label", t[el.dataset.i18nAria]);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    el.alt = t[el.dataset.i18nAlt];
  });

  CONFIG.restaurants.forEach(function (r) {
    const tile = document.querySelector('.tile[data-id="' + r.id + '"]');
    if (tile) {
      tile.querySelector(".tile__name").textContent = r.name[lang];
      tile.querySelector(".tile__tag").textContent = r.tag[lang];
      tile.querySelector("img").alt = r.name[lang] + " – " + (lang === "ar" ? "شعار المطعم" : "restaurant logo");
      tile.setAttribute("aria-label", r.name[lang] + " – " + r.tag[lang] + " (" + t.opensHere + ")");
    }
    const tab = document.querySelector('.viewer__tab[data-id="' + r.id + '"]');
    if (tab) tab.textContent = r.name[lang];
  });

  const active = findRestaurant(activeRestaurantId);
  if (active) {
    document.getElementById("viewer-title").textContent = active.name[lang];
    document.title = active.name[lang] + " | FOOD COURT";
    syncIframeLang(active);
  } else {
    document.title = t.title;
  }
}

function toggleLanguage() {
  const next = lang === "ar" ? "en" : "ar";
  saveLang(next);
  applyLang(next);
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("instagram-link").href = CONFIG.instagramUrl;
  document.getElementById("instagram-footer").href = CONFIG.instagramUrl;

  buildTiles();
  buildViewerTabs();
  applyLang(readLang());

  document.getElementById("lang-toggle").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-lang").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-back").addEventListener("click", function () {
    closeViewer(true);
  });

  const frame = document.getElementById("viewer-frame");
  const loading = document.getElementById("viewer-loading");
  frame.addEventListener("load", function () {
    loading.classList.add("is-hidden");
    const active = findRestaurant(activeRestaurantId);
    if (active) syncIframeLang(active);
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && activeRestaurantId) closeViewer(true);
  });

  syncFromHash();
});
