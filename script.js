/* ==========================================================
   FOOD COURT – Zamalek Promenade (Minimal 3 + 2 Icon Hub)
   ==========================================================
   All 5 restaurants live inside ./menus/<id>/ in this SAME repo.
   Clicking an icon opens its menu inside the same URL using hash
   routing (#go-crispy, #e3genha, #5-burger, #batatsaya, #mabhara).
   Includes unified cross-restaurant shopping cart via localStorage.
   ========================================================== */
const CONFIG = {
  logo: "food_court_logo.jpg",
  instagramUrl: "https://www.instagram.com/foodcourt.zamalek?exln=MXZrZWxxeTUwZHdmNA==",

  restaurants: [
    {
      id: "go-crispy",
      name: { ar: "GO CRISPY", en: "GO CRISPY" },
      tag: { ar: "فراخ كريسبي", en: "Crispy chicken" },
      url: "menus/go-crispy/index.html",
      image: "go_crispy_logo_.jpg",
      iconBg: "#ffffff",
      storageKey: "gc-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "e3genha",
      name: { ar: "أعجنها", en: "E3GENHA" },
      tag: { ar: "بيتزا وفطير", en: "Pizza & feteer" },
      url: "menus/e3genha/index.html",
      image: "e3genha_logo_.jpg",
      iconBg: "#65350f",
      storageKey: "e3genha-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "5-burger",
      name: { ar: "5 BURGER", en: "5 BURGER" },
      tag: { ar: "برجر", en: "Burgers" },
      url: "menus/5-burger/index.html",
      image: "5-burger_logo.jpg",
      iconBg: "#161616",
      storageKey: "5b-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "batatsaya",
      name: { ar: "بطاطساية", en: "BATATSAYA" },
      tag: { ar: "بطاطس ووافل", en: "Fries & waffles" },
      url: "menus/batatsaya/index.html",
      image: "batatsay_logo.jpg",
      iconBg: "#fdf0dc",
      storageKey: "batatsaya-lang",
      langBtnSelector: "#langBtn"
    },
    {
      id: "mabhara",
      name: { ar: "مبهرة", en: "MABHARA" },
      tag: { ar: "باستا ونودلز", en: "Pasta & noodles" },
      url: "menus/mabhara/index.html",
      image: "mubhara_logo.jpg",
      iconBg: "#ffffff",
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
    pickLabel: "اختر مطعمك",
    opensHere: "يفتح داخل نفس الصفحة",
    backBtn: "المطاعم",
    backAria: "الرجوع إلى قائمة المطاعم",
    loadingMenu: "جاري تحميل المنيو...",
    footer: "FOOD COURT – ممشى الزمالك",
    title: "FOOD COURT | ممشى الزمالك",
    cartAria: "سلة الطلبات",
    cartTitle: "سلة الطلبات",
    clearCart: "تفريغ",
    closeCartAria: "إغلاق السلة",
    emptyCart: "السلة فاضية دلوقتي — اختار مطعمك وضيف أصنافك!",
    noteLabel: "ملاحظات الطلب / رقم الطاولة",
    notePlaceholder: "مثال: طاولة 5 — بدون بصل",
    totalLabel: "الإجمالي",
    vatNote: "شامل ضريبة القيمة المضافة 14%",
    copyOrderBtn: "نسخ ملخص الطلب",
    currency: "ج.م",
    itemsWord: "أصناف",
    itemWord: "صنف",
    copiedToast: "تم نسخ ملخص الطلب ✓",
    clearedToast: "تم تفريغ السلة"
  },
  en: {
    location: "Zamalek Promenade",
    langBtn: "ع",
    langAria: "التبديل إلى اللغة العربية",
    instagramAria: "FOOD COURT official Instagram",
    instagramText: "Instagram",
    logoAlt: "FOOD COURT Zamalek Promenade logo",
    pickLabel: "Choose your restaurant",
    opensHere: "opens inside this page",
    backBtn: "Restaurants",
    backAria: "Back to restaurants list",
    loadingMenu: "Loading menu...",
    footer: "FOOD COURT – Zamalek Promenade",
    title: "FOOD COURT | Zamalek Promenade",
    cartAria: "Shopping cart",
    cartTitle: "Your Order",
    clearCart: "Clear",
    closeCartAria: "Close cart",
    emptyCart: "Your cart is empty — pick a restaurant and add items!",
    noteLabel: "Order note / Table number",
    notePlaceholder: "e.g. Table 5 — no onions",
    totalLabel: "Total",
    vatNote: "Includes 14% VAT",
    copyOrderBtn: "Copy order summary",
    currency: "EGP",
    itemsWord: "items",
    itemWord: "item",
    copiedToast: "Order summary copied ✓",
    clearedToast: "Cart cleared"
  }
};

const STORAGE_KEY = "foodcourt-lang";
const CART_KEY = "foodcourt-cart";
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

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {}
  updateCartBadges();
  const drawer = document.getElementById("cart-drawer");
  if (drawer && !drawer.hidden) renderCartDrawer();
  // Notify active iframe so its floating bar stays in sync
  const frame = document.getElementById("viewer-frame");
  if (frame && frame.contentWindow) {
    try {
      frame.contentWindow.postMessage({ type: "fc-cart-sync" }, "*");
    } catch (e) {}
  }
}

function showHubToast(msg) {
  const t = document.getElementById("hub-toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showHubToast._tm);
  showHubToast._tm = setTimeout(function () { t.hidden = true; }, 2200);
}

function updateCartBadges() {
  const count = readCart().reduce(function (s, it) { return s + (Number(it.qty) || 0); }, 0);
  ["cart-badge", "viewer-cart-badge"].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = String(count);
    el.hidden = count <= 0;
  });
}

function openCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer) return;
  renderCartDrawer();
  drawer.hidden = false;
  document.body.classList.add("cart-open");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.classList.remove("cart-open");
}

function formatMoney(n) {
  const rounded = Math.round(Number(n) || 0);
  return rounded + " " + I18N[lang].currency;
}

function renderCartDrawer() {
  const t = I18N[lang];
  const cart = readCart();
  const body = document.getElementById("cart-body");
  const foot = document.getElementById("cart-footer");
  const sub = document.getElementById("cart-subtitle");
  const clearBtn = document.getElementById("cart-clear-btn");
  const totalEl = document.getElementById("cart-grand-total");

  const totalCount = cart.reduce(function (s, it) { return s + (Number(it.qty) || 0); }, 0);
  const grandTotal = cart.reduce(function (s, it) { return s + (Number(it.price) || 0) * (Number(it.qty) || 0); }, 0);

  if (totalCount === 0) {
    sub.textContent = "";
    clearBtn.hidden = true;
    foot.hidden = true;
    body.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    empty.innerHTML =
      '<div class="cart-empty__icon">' +
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>' +
      "</div>";
    const p = document.createElement("p");
    p.textContent = t.emptyCart;
    empty.appendChild(p);
    body.appendChild(empty);
    return;
  }

  sub.textContent = totalCount + " " + (totalCount === 1 ? t.itemWord : t.itemsWord);
  clearBtn.hidden = false;
  foot.hidden = false;
  totalEl.textContent = formatMoney(grandTotal);

  // Group items by brandId preserving insertion order
  const groups = [];
  const map = {};
  cart.forEach(function (item) {
    const bid = item.brandId || "other";
    if (!map[bid]) {
      const bName = item.brandName && (item.brandName[lang] || item.brandName.ar || item.brandName.en);
      const cfg = findRestaurant(bid);
      map[bid] = {
        brandId: bid,
        title: bName || (cfg ? cfg.name[lang] : bid),
        items: [],
        subtotal: 0
      };
      groups.push(map[bid]);
    }
    map[bid].items.push(item);
    map[bid].subtotal += (Number(item.price) || 0) * (Number(item.qty) || 0);
  });

  body.innerHTML = "";
  groups.forEach(function (g) {
    const card = document.createElement("div");
    card.className = "cart-group";

    const head = document.createElement("div");
    head.className = "cart-group__head";
    const gTitle = document.createElement("span");
    gTitle.textContent = g.title;
    const gSub = document.createElement("span");
    gSub.className = "cart-group__sub";
    gSub.textContent = formatMoney(g.subtotal);
    head.appendChild(gTitle);
    head.appendChild(gSub);
    card.appendChild(head);

    g.items.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "cart-row";

      if (item.image) {
        const img = document.createElement("img");
        img.className = "cart-row__img";
        img.src = item.image;
        img.alt = "";
        row.appendChild(img);
      }

      const info = document.createElement("div");
      info.className = "cart-row__info";
      const nm = document.createElement("p");
      nm.className = "cart-row__name";
      nm.textContent = (item.name && (item.name[lang] || item.name.ar || item.name.en)) || "";
      info.appendChild(nm);

      const meta = document.createElement("div");
      meta.className = "cart-row__meta";
      if (item.variant) {
        const vSpan = document.createElement("span");
        vSpan.className = "cart-row__variant";
        vSpan.textContent = item.variant;
        meta.appendChild(vSpan);
      }
      const pSpan = document.createElement("span");
      pSpan.className = "cart-row__price";
      pSpan.textContent = formatMoney(item.price);
      meta.appendChild(pSpan);
      info.appendChild(meta);
      row.appendChild(info);

      const qtyBox = document.createElement("div");
      qtyBox.className = "cart-qty";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "cart-qty__btn" + (item.qty <= 1 ? " cart-qty__btn--del" : "");
      minusBtn.textContent = item.qty <= 1 ? "×" : "−";
      minusBtn.addEventListener("click", function () {
        const next = readCart();
        const idx = next.findIndex(function (c) { return c.key === item.key; });
        if (idx === -1) return;
        if (next[idx].qty <= 1) next.splice(idx, 1);
        else next[idx].qty -= 1;
        writeCart(next);
      });

      const qtyVal = document.createElement("span");
      qtyVal.className = "cart-qty__val";
      qtyVal.textContent = String(item.qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "cart-qty__btn";
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", function () {
        const next = readCart();
        const idx = next.findIndex(function (c) { return c.key === item.key; });
        if (idx === -1) return;
        next[idx].qty += 1;
        writeCart(next);
      });

      qtyBox.appendChild(minusBtn);
      qtyBox.appendChild(qtyVal);
      qtyBox.appendChild(plusBtn);
      row.appendChild(qtyBox);

      card.appendChild(row);
    });

    body.appendChild(card);
  });
}

function buildOrderSummaryText() {
  const t = I18N[lang];
  const cart = readCart();
  const note = (document.getElementById("cart-note").value || "").trim();
  const lines = [];
  lines.push(lang === "ar" ? "🍽️ طلب FOOD COURT – ممشى الزمالك" : "🍽️ FOOD COURT – Zamalek Promenade Order");
  lines.push("");

  const groups = [];
  const map = {};
  let grandTotal = 0;
  cart.forEach(function (item) {
    const bid = item.brandId || "other";
    if (!map[bid]) {
      const bName = item.brandName && (item.brandName[lang] || item.brandName.ar || item.brandName.en);
      map[bid] = { title: bName || bid, items: [], subtotal: 0 };
      groups.push(map[bid]);
    }
    const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
    map[bid].items.push(item);
    map[bid].subtotal += lineTotal;
    grandTotal += lineTotal;
  });

  groups.forEach(function (g) {
    lines.push("• " + g.title + " (" + formatMoney(g.subtotal) + ")");
    g.items.forEach(function (it) {
      const name = (it.name && (it.name[lang] || it.name.ar || it.name.en)) || "";
      const v = it.variant ? " [" + it.variant + "]" : "";
      lines.push("  - " + it.qty + " × " + name + v + " = " + formatMoney((Number(it.price) || 0) * (Number(it.qty) || 0)));
    });
    lines.push("");
  });

  if (note) {
    lines.push((lang === "ar" ? "📝 ملاحظات: " : "📝 Note: ") + note);
  }
  lines.push((lang === "ar" ? "💰 الإجمالي (شامل 14% ضريبة): " : "💰 Total (incl. 14% VAT): ") + formatMoney(grandTotal));
  return lines.join("\n");
}

function copyOrderSummary() {
  const text = buildOrderSummaryText();
  const t = I18N[lang];
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showHubToast(t.copiedToast);
    }).catch(function () {
      fallbackCopy(text, t.copiedToast);
    });
  } else {
    fallbackCopy(text, t.copiedToast);
  }
}

function fallbackCopy(text, msg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (e) {}
  ta.remove();
  showHubToast(msg);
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

function buildIcons() {
  const wrap = document.getElementById("cards");
  CONFIG.restaurants.forEach(function (r, i) {
    const a = document.createElement("a");
    a.className = "rest-item";
    a.href = "#" + r.id;
    a.style.setProperty("--i", i);
    a.dataset.id = r.id;

    a.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      navigateToRestaurant(r.id);
    });

    const icon = document.createElement("div");
    icon.className = "rest-item__icon";
    icon.style.setProperty("--icon-bg", r.iconBg || "#ffffff");
    const img = document.createElement("img");
    img.className = "rest-item__img";
    img.src = r.image;
    img.width = 160;
    img.height = 160;
    img.decoding = "async";
    img.loading = "eager";
    attachFallback(img, r.image);
    icon.appendChild(img);

    const name = document.createElement("p");
    name.className = "rest-item__name";
    const tag = document.createElement("p");
    tag.className = "rest-item__tag";

    a.appendChild(icon);
    a.appendChild(name);
    a.appendChild(tag);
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
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
    el.placeholder = t[el.dataset.i18nPlaceholder];
  });

  CONFIG.restaurants.forEach(function (r) {
    const item = document.querySelector('.rest-item[data-id="' + r.id + '"]');
    if (item) {
      item.querySelector(".rest-item__name").textContent = r.name[lang];
      item.querySelector(".rest-item__tag").textContent = r.tag[lang];
      item.querySelector("img").alt = r.name[lang] + " – " + (lang === "ar" ? "شعار المطعم" : "restaurant logo");
      item.setAttribute("aria-label", r.name[lang] + " – " + r.tag[lang] + " (" + t.opensHere + ")");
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

  const drawer = document.getElementById("cart-drawer");
  if (drawer && !drawer.hidden) renderCartDrawer();
}

function toggleLanguage() {
  const next = lang === "ar" ? "en" : "ar";
  saveLang(next);
  applyLang(next);
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("instagram-link").href = CONFIG.instagramUrl;
  document.getElementById("instagram-footer").href = CONFIG.instagramUrl;

  buildIcons();
  buildViewerTabs();
  applyLang(readLang());
  updateCartBadges();

  document.getElementById("lang-toggle").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-lang").addEventListener("click", toggleLanguage);
  document.getElementById("viewer-back").addEventListener("click", function () {
    closeViewer(true);
  });

  // Cart drawer controls
  document.getElementById("cart-btn").addEventListener("click", openCartDrawer);
  document.getElementById("viewer-cart-btn").addEventListener("click", openCartDrawer);
  document.getElementById("cart-close-btn").addEventListener("click", closeCartDrawer);
  document.getElementById("cart-backdrop").addEventListener("click", closeCartDrawer);
  document.getElementById("cart-copy-btn").addEventListener("click", copyOrderSummary);
  document.getElementById("cart-clear-btn").addEventListener("click", function () {
    writeCart([]);
    showHubToast(I18N[lang].clearedToast);
  });

  const frame = document.getElementById("viewer-frame");
  const loading = document.getElementById("viewer-loading");
  frame.addEventListener("load", function () {
    loading.classList.add("is-hidden");
    const active = findRestaurant(activeRestaurantId);
    if (active) syncIframeLang(active);
  });

  // Cross-frame cart messages from restaurant menus
  window.addEventListener("message", function (ev) {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "fc-cart-updated") {
      updateCartBadges();
      const drawer = document.getElementById("cart-drawer");
      if (drawer && !drawer.hidden) renderCartDrawer();
    } else if (ev.data.type === "fc-open-cart") {
      openCartDrawer();
    }
  });

  window.addEventListener("storage", function (ev) {
    if (ev.key === CART_KEY) {
      updateCartBadges();
      const drawer = document.getElementById("cart-drawer");
      if (drawer && !drawer.hidden) renderCartDrawer();
    }
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    const drawer = document.getElementById("cart-drawer");
    if (drawer && !drawer.hidden) {
      closeCartDrawer();
      return;
    }
    if (activeRestaurantId) closeViewer(true);
  });

  syncFromHash();
});
