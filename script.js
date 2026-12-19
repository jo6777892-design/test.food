/* ==========================================================
   FOOD COURT – Zamalek Promenade (Unified Single-Link Edition)
   ==========================================================
   All 5 restaurants live inside ./menus/<id>/ in this SAME repo.
   Clicking a restaurant opens its menu inside the same page/URL
   using hash routing (#e3genha, #mabhara, #go-crispy, #batatsaya, #5-burger).
   ========================================================== */
const CONFIG = {
  logo: "food_court_logo.jpg",

  instagramUrl: "https://www.instagram.com/foodcourt.zamalek?exln=MXZrZWxxeTUwZHdmNA==",

  restaurants: [
    {
      id: "e3genha",
      name: { ar: "اعجنها", en: "E3GENHA" },
      url: "menus/e3genha/index.html",
      image: "e3genha_logo_.jpg",
      bg: "#65350f",
      desc: { ar: "استكشف منيو اعجنها.", en: "Explore the E3GENHA menu." },
      storageKey: "e3genha-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "mabhara",
      name: { ar: "مبهرة", en: "MABHARA" },
      url: "menus/mabhara/index.html",
      image: "mubhara_logo.jpg",
      bg: "#ffffff",
      desc: { ar: "اكتشف منيو مبهرة.", en: "Discover the MABHARA menu." },
      storageKey: "mabhara-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "go-crispy",
      name: { ar: "GO CRISPY", en: "GO CRISPY" },
      url: "menus/go-crispy/index.html",
      image: "go_crispy_logo_.jpg",
      bg: "#ffffff",
      desc: { ar: "استكشف منيو GO CRISPY.", en: "Explore the GO CRISPY menu." },
      storageKey: "gc-lang",
      langBtnSelector: "#lang"
    },
    {
      id: "batatsaya",
      name: { ar: "بطاطسايه", en: "BATATSAYA" },
      url: "menus/batatsaya/index.html",
      image: "batatsay_logo.jpg",
      bg: "#fdf0dc",
      desc: { ar: "اكتشف منيو بطاطسايه.", en: "Discover the BATATSAYA menu." },
      storageKey: "batatsaya-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "5-burger",
      name: { ar: "5 BURGER", en: "5 BURGER" },
      url: "menus/5-burger/index.html",
      image: "5-burger_logo.jpg",
      bg: "#f4ebe4",
      desc: { ar: "استكشف منيو 5 BURGER.", en: "Explore the 5 BURGER menu." },
      storageKey: "5b-lang",
      langBtnSelector: "#langBtn"
    }
  ]
};

/* ---------- Interface text ---------- */
const I18N = {
  ar: {
    skip: "تخطَّ إلى المطاعم",
    langBtn: "English",
    langAria: "Switch language to English",
    instagramAria: "حساب FOOD COURT الرسمي على إنستجرام (يفتح في نافذة جديدة)",
    instagramText: "تابعنا على إنستجرام",
    logoAlt: "شعار FOOD COURT ممشى الزمالك",
    heroHeadline: "اكتشف مطعمك المفضل في مكان واحد.",
    heroDesc: "استكشف مجموعة متنوعة من المطاعم في مكان واحد مع FOOD COURT – ممشى الزمالك.",
    cta: "اكتشف المطاعم",
    sectionTitle: "مطاعمنا",
    cardAction: "استكشف المنيو",
    opensHere: "يفتح داخل نفس الصفحة",
    backBtn: "المطاعم",
    backAria: "الرجوع إلى قائمة المطاعم",
    loadingMenu: "جاري تحميل المنيو...",
    footer: "FOOD COURT – ممشى الزمالك",
    title: "FOOD COURT | ممشى الزمالك"
  },
  en: {
    skip: "Skip to restaurants",
    langBtn: "العربية",
    langAria: "التبديل إلى اللغة العربية",
    instagramAria: "FOOD COURT official Instagram (opens in a new tab)",
    instagramText: "Follow us on Instagram",
    logoAlt: "FOOD COURT Zamalek Promenade logo",
    heroHeadline: "Discover Your Next Favorite Restaurant.",
    heroDesc: "Explore a variety of restaurant experiences, all in one place at FOOD COURT, Zamalek Promenade.",
    cta: "Explore Restaurants",
    sectionTitle: "Our Restaurants",
    cardAction: "Explore Menu",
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

/* ---------- Safe storage ---------- */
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
      if (r.storageKey) {
        localStorage.setItem(r.storageKey, v);
      }
    });
  } catch (e) { /* storage unavailable */ }
}

/* ---------- Image extension fallback ---------- */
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

/* ---------- Logo ---------- */
function resolveLogo() {
  const list = [CONFIG.logo, "logo.png", "logo.jpg", "logo.jpeg", "logo.webp", "food_court_logo.png", "food-court-logo.png", "food-court-logo.jpg"];
  let i = 0;
  (function next() {
    if (i >= list.length) return;
    const f = list[i++];
    const probe = new Image();
    probe.onload = function () {
      const hero = document.querySelector(".hero__logo");
      if (hero) hero.src = f;
      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(function (l) { l.href = f; });
      const wm = document.querySelector(".watermark");
      if (wm) wm.style.setProperty("--logo-url", 'url("' + f + '")');
    };
    probe.onerror = next;
    probe.src = f;
  })();
}

/* ---------- Find restaurant ---------- */
function findRestaurant(id) {
  return CONFIG.restaurants.find(function (r) { return r.id === id; }) || null;
}

/* ---------- Sync language into active iframe ---------- */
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
  } catch (e) {
    /* ignore cross-origin issues if ever opened directly via file:// */
  }
}

/* ---------- Build cards once ---------- */
function buildCards() {
  const wrap = document.getElementById("cards");
  CONFIG.restaurants.forEach(function (r, i) {
    const a = document.createElement("a");
    a.className = "card";
    a.href = "#" + r.id;
    a.style.setProperty("--i", i);
    a.dataset.id = r.id;

    a.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      navigateToRestaurant(r.id);
    });

    const imgBox = document.createElement("div");
    imgBox.className = "card__img";
    imgBox.style.setProperty("--bg-img", r.bg);
    const img = document.createElement("img");
    img.src = r.image;
    img.width = 800;
    img.height = 600;
    img.decoding = "async";
    img.loading = i < 2 ? "eager" : "lazy";
    attachFallback(img, r.image);
    imgBox.appendChild(img);

    const body = document.createElement("div");
    body.className = "card__body";
    body.innerHTML =
      '<div class="card__text">' +
        '<h3 class="card__name"></h3>' +
        '<p class="card__desc"></p>' +
        '<span class="card__action"></span>' +
      '</div>' +
      '<span class="card__go" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
      '</span>';

    a.appendChild(imgBox);
    a.appendChild(body);
    wrap.appendChild(a);
  });
}

/* ---------- Build viewer switcher tabs once ---------- */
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

/* ---------- Open / Close viewer ---------- */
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

/* ---------- Apply language ---------- */
function applyLang(next, animate) {
  lang = next;
  const t = I18N[lang];
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t[el.dataset.i18n];
    if (animate) {
      el.classList.remove("fade");
      void el.offsetWidth;
      el.classList.add("fade");
    }
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    el.setAttribute("aria-label", t[el.dataset.i18nAria]);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    el.alt = t[el.dataset.i18nAlt];
  });

  CONFIG.restaurants.forEach(function (r) {
    const card = document.querySelector('.card[data-id="' + r.id + '"]');
    if (card) {
      card.querySelector(".card__name").textContent = r.name[lang];
      card.querySelector(".card__desc").textContent = r.desc[lang];
      card.querySelector(".card__action").textContent = t.cardAction;
      card.querySelector("img").alt = r.name[lang] + " – " + (lang === "ar" ? "شعار المطعم" : "restaurant logo");
      card.setAttribute("aria-label", r.name[lang] + " – " + t.cardAction + " (" + t.opensHere + ")");
    }
    const tab = document.querySelector('.viewer__tab[data-id="' + r.id + '"]');
    if (tab) {
      tab.textContent = r.name[lang];
    }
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

/* ---------- Toggle language ---------- */
function toggleLanguage() {
  const next = lang === "ar" ? "en" : "ar";
  saveLang(next);
  applyLang(next, true);
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("instagram-link").href = CONFIG.instagramUrl;
  document.getElementById("instagram-footer").href = CONFIG.instagramUrl;

  resolveLogo();
  buildCards();
  buildViewerTabs();
  applyLang(readLang(), false);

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
    if (active) {
      syncIframeLang(active);
    }
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && activeRestaurantId) {
      closeViewer(true);
    }
  });

  // Support direct links like #e3genha on initial load
  syncFromHash();
});
