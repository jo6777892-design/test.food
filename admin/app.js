(function () {
  const OVERRIDE_KEY = "foodcourt-menus-override";
  const BRAND_ORDER = ["go-crispy", "e3genha", "5-burger", "batatsaya", "mabhara"];

  let state = null;
  let activeBrand = BRAND_ORDER[0];
  let searchTerm = "";
  let dirty = false;

  const statusText = document.getElementById("statusText");
  const brandTabs = document.getElementById("brandTabs");
  const editorRoot = document.getElementById("editorRoot");
  const searchInput = document.getElementById("searchInput");
  const odooEndpoint = document.getElementById("odooEndpoint");
  const odooEnabled = document.getElementById("odooEnabled");
  const toastEl = document.getElementById("toast");

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  function setStatus(text, cls) {
    statusText.textContent = text;
    statusText.className = "status-pill" + (cls ? " " + cls : "");
  }

  function markDirty() {
    dirty = true;
    setStatus("لديك تعديلات غير محفوظة — اضغط «حفظ للمعاينة» أو «تحميل menus.json»", "is-dirty");
  }

  function renderTabs() {
    brandTabs.innerHTML = "";
    BRAND_ORDER.forEach(function (bid) {
      const b = state.brands[bid];
      if (!b) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "brand-tab" + (bid === activeBrand ? " is-active" : "");
      btn.textContent = b.brand.ar;
      btn.addEventListener("click", function () {
        activeBrand = bid;
        renderTabs();
        renderEditor();
      });
      brandTabs.appendChild(btn);
    });
  }

  function renderEditor() {
    const brand = state.brands[activeBrand];
    if (!brand) return;
    const q = searchTerm.trim().toLowerCase();
    editorRoot.innerHTML = "";

    brand.sections.forEach(function (sec) {
      const matched = sec.items.filter(function (it) {
        if (!q) return true;
        return (it.name.ar || "").toLowerCase().includes(q) ||
          (it.name.en || "").toLowerCase().includes(q) ||
          ((it.desc && it.desc.ar) || "").toLowerCase().includes(q);
      });
      if (matched.length === 0) return;

      const card = document.createElement("section");
      card.className = "sec-card";

      const head = document.createElement("div");
      head.className = "sec-card__head";
      head.innerHTML = "<h2>" + sec.title.ar + "</h2><span class='sec-card__count'>" + matched.length + " صنف</span>";
      card.appendChild(head);

      matched.forEach(function (item) {
        item.desc = item.desc || { ar: "", en: "" };

        const wrapper = document.createElement("div");
        wrapper.className = "edit-wrap" + (item.available === false ? " is-soldout" : "");

        const row = document.createElement("div");
        row.className = "edit-row";

        // Info column
        const info = document.createElement("div");
        info.className = "edit-info";

        const names = document.createElement("div");
        names.className = "edit-names";
        if (item.image) {
          const thumb = document.createElement("img");
          thumb.src = item.image;
          thumb.alt = "";
          thumb.className = "admin-thumb";
          names.appendChild(thumb);
        }
        const strong = document.createElement("strong");
        strong.textContent = item.name.ar;
        const sub = document.createElement("span");
        sub.textContent = item.name.en || "";
        names.appendChild(strong);
        names.appendChild(sub);
        info.appendChild(names);

        const meta = document.createElement("div");
        meta.className = "edit-meta";

        // Availability toggle
        const availBtn = document.createElement("button");
        availBtn.type = "button";
        const isOn = item.available !== false;
        availBtn.className = "avail-btn " + (isOn ? "is-on" : "is-off");
        availBtn.textContent = isOn ? "متاح" : "نفذت الكمية";
        availBtn.addEventListener("click", function () {
          item.available = item.available === false ? true : false;
          markDirty();
          renderEditor();
        });
        meta.appendChild(availBtn);

        // Badge selector
        const sel = document.createElement("select");
        sel.className = "mini-select";
        [
          ["", "بدون شارة"],
          ["bestseller", "الأكثر طلباً"],
          ["chef", "ترشيح الشيف"],
          ["recommend", "ترشيحنا"],
          ["new", "جديد"]
        ].forEach(function (opt) {
          const o = document.createElement("option");
          o.value = opt[0];
          o.textContent = opt[1];
          if ((item.badge || "") === opt[0]) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener("change", function () {
          if (sel.value) item.badge = sel.value;
          else delete item.badge;
          markDirty();
        });
        meta.appendChild(sel);

        // Collapsible Ingredients & Image button
        const detailsBtn = document.createElement("button");
        detailsBtn.type = "button";
        detailsBtn.className = "details-btn";
        detailsBtn.textContent = item.image ? "المكونات والصورة ✓" : "المكونات والصورة";
        meta.appendChild(detailsBtn);

        // Odoo ID placeholder input
        const odooIn = document.createElement("input");
        odooIn.type = "text";
        odooIn.className = "odoo-input";
        odooIn.dir = "ltr";
        odooIn.placeholder = "Odoo ID";
        odooIn.value = item.odoo_id || "";
        odooIn.addEventListener("input", function () {
          item.odoo_id = odooIn.value.trim() || null;
          markDirty();
        });
        meta.appendChild(odooIn);

        info.appendChild(meta);
        row.appendChild(info);

        // Prices column
        const pricesDiv = document.createElement("div");
        pricesDiv.className = "edit-prices";
        if (Array.isArray(item.prices)) {
          item.prices.forEach(function (p, pi) {
            const pf = document.createElement("label");
            pf.className = "price-field";
            const lbl = document.createElement("small");
            lbl.textContent = (sec.cols && sec.cols[pi] ? sec.cols[pi].ar : "سعر " + (pi + 1));
            const inp = document.createElement("input");
            inp.type = "number";
            inp.min = "0";
            inp.step = "1";
            inp.className = "price-input";
            inp.value = p;
            inp.addEventListener("input", function () {
              const num = Number(inp.value);
              if (!isNaN(num)) {
                item.prices[pi] = num;
                markDirty();
              }
            });
            pf.appendChild(lbl);
            pf.appendChild(inp);
            pricesDiv.appendChild(pf);
          });
        } else {
          const pf = document.createElement("label");
          pf.className = "price-field";
          const lbl = document.createElement("small");
          lbl.textContent = "ج.م";
          const inp = document.createElement("input");
          inp.type = "number";
          inp.min = "0";
          inp.step = "1";
          inp.className = "price-input";
          inp.value = item.price;
          inp.addEventListener("input", function () {
            const num = Number(inp.value);
            if (!isNaN(num)) {
              item.price = num;
              markDirty();
            }
          });
          pf.appendChild(lbl);
          pf.appendChild(inp);
          pricesDiv.appendChild(pf);
        }

        row.appendChild(pricesDiv);
        wrapper.appendChild(row);

        // Expandable Drawer: Ingredients (AR/EN) + Product Image
        const drawer = document.createElement("div");
        drawer.className = "edit-drawer";
        drawer.hidden = true;

        const descArLabel = document.createElement("label");
        descArLabel.className = "drawer-field";
        descArLabel.innerHTML = "<span>المكونات / الوصف (عربي)</span>";
        const descAr = document.createElement("textarea");
        descAr.rows = 2;
        descAr.placeholder = "مثال: 4 ستربس، بيف بيكون، شيدر، صوص رانش...";
        descAr.value = item.desc.ar || "";
        descAr.addEventListener("input", function () {
          item.desc.ar = descAr.value;
          markDirty();
        });
        descArLabel.appendChild(descAr);

        const descEnLabel = document.createElement("label");
        descEnLabel.className = "drawer-field";
        descEnLabel.innerHTML = "<span>المكونات / الوصف (إنجليزي)</span>";
        const descEn = document.createElement("textarea");
        descEn.rows = 2;
        descEn.dir = "ltr";
        descEn.placeholder = "e.g. 4 strips, beef bacon, cheddar, ranch...";
        descEn.value = item.desc.en || "";
        descEn.addEventListener("input", function () {
          item.desc.en = descEn.value;
          markDirty();
        });
        descEnLabel.appendChild(descEn);

        const imgBox = document.createElement("div");
        imgBox.className = "drawer-img-box";

        const imgPreview = document.createElement("img");
        imgPreview.className = "drawer-preview";
        imgPreview.alt = "";
        if (item.image) {
          imgPreview.src = item.image;
        } else {
          imgPreview.hidden = true;
        }

        const imgControls = document.createElement("div");
        imgControls.className = "drawer-img-controls";

        const urlLabel = document.createElement("label");
        urlLabel.className = "drawer-field";
        urlLabel.innerHTML = "<span>رابط صورة المنتج (أو ارفع صورة للمعاينة)</span>";
        const urlIn = document.createElement("input");
        urlIn.type = "text";
        urlIn.dir = "ltr";
        urlIn.placeholder = "https://... أو مسار الصورة";
        urlIn.value = item.image && !item.image.startsWith("data:") ? item.image : "";
        urlIn.addEventListener("input", function () {
          item.image = urlIn.value.trim() || null;
          if (item.image) {
            imgPreview.src = item.image;
            imgPreview.hidden = false;
          } else {
            imgPreview.hidden = true;
          }
          markDirty();
        });
        urlLabel.appendChild(urlIn);

        const fileRow = document.createElement("div");
        fileRow.className = "file-row";

        const fileLabel = document.createElement("label");
        fileLabel.className = "file-btn";
        fileLabel.textContent = "اختيار صورة من الجهاز";
        const fileIn = document.createElement("input");
        fileIn.type = "file";
        fileIn.accept = "image/*";
        fileIn.hidden = true;
        fileIn.addEventListener("change", function () {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = function () {
            item.image = reader.result;
            imgPreview.src = item.image;
            imgPreview.hidden = false;
            urlIn.value = "";
            detailsBtn.textContent = "المكونات والصورة ✓";
            markDirty();
            toast("تمت إضافة الصورة للمعاينة — اضغط «حفظ للمعاينة»");
          };
          reader.readAsDataURL(f);
        });
        fileLabel.appendChild(fileIn);

        const clearImgBtn = document.createElement("button");
        clearImgBtn.type = "button";
        clearImgBtn.className = "clear-img-btn";
        clearImgBtn.textContent = "مسح الصورة";
        clearImgBtn.addEventListener("click", function () {
          item.image = null;
          imgPreview.hidden = true;
          imgPreview.removeAttribute("src");
          urlIn.value = "";
          detailsBtn.textContent = "المكونات والصورة";
          markDirty();
        });

        fileRow.appendChild(fileLabel);
        fileRow.appendChild(clearImgBtn);

        imgControls.appendChild(urlLabel);
        imgControls.appendChild(fileRow);

        imgBox.appendChild(imgPreview);
        imgBox.appendChild(imgControls);

        drawer.appendChild(descArLabel);
        drawer.appendChild(descEnLabel);
        drawer.appendChild(imgBox);

        detailsBtn.addEventListener("click", function () {
          drawer.hidden = !drawer.hidden;
          detailsBtn.classList.toggle("is-open", !drawer.hidden);
        });

        wrapper.appendChild(drawer);
        card.appendChild(wrapper);
      });

      editorRoot.appendChild(card);
    });

    if (!editorRoot.hasChildNodes()) {
      editorRoot.innerHTML = "<div class='sec-card' style='padding:24px;text-align:center;color:#6b6359;font-weight:700;'>لا توجد أصناف مطابقة للبحث.</div>";
    }
  }

  function syncOdooInputs() {
    state.odoo_sync = state.odoo_sync || {};
    odooEndpoint.value = state.odoo_sync.endpoint || "";
    odooEnabled.checked = !!state.odoo_sync.enabled;
  }

  function savePreview() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state));
      dirty = false;
      setStatus("تم الحفظ للمعاينة الفورية — افتح الموقع الرئيسي أو أي منيو لتجربة التعديلات", "is-saved");
      toast("تم الحفظ للمعاينة الفورية ✓");
    } catch (e) {
      toast("حجم الصور كبير على ذاكرة المتصفح — جرّب صورة أصغر أو رابط صورة");
    }
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "menus.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("تم تحميل menus.json — استبدل به data/menus.json");
  }

  function resetToServer() {
    try { localStorage.removeItem(OVERRIDE_KEY); } catch (e) {}
    loadData(true);
    toast("تمت استعادة البيانات الأصلية من السيرفر");
  }

  function loadData(skipOverride) {
    if (!skipOverride) {
      try {
        const ov = localStorage.getItem(OVERRIDE_KEY);
        if (ov) {
          state = JSON.parse(ov);
          setStatus("تعرض الآن نسخة معاينة محفوظة في هذا المتصفح", "is-dirty");
          syncOdooInputs();
          renderTabs();
          renderEditor();
          return;
        }
      } catch (e) {}
    }
    fetch("../data/menus.json", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        state = json;
        dirty = false;
        setStatus("البيانات متزامنة مع data/menus.json", "is-saved");
        syncOdooInputs();
        renderTabs();
        renderEditor();
      })
      .catch(function () {
        setStatus("تعذر تحميل data/menus.json — تأكد من فتح اللوحة عبر السيرفر أو GitHub Pages", "is-dirty");
      });
  }

  searchInput.addEventListener("input", function () {
    searchTerm = searchInput.value;
    renderEditor();
  });

  document.getElementById("showOdooIds").addEventListener("change", function (ev) {
    document.body.classList.toggle("show-odoo", ev.target.checked);
  });

  odooEndpoint.addEventListener("input", function () {
    if (!state) return;
    state.odoo_sync = state.odoo_sync || {};
    state.odoo_sync.endpoint = odooEndpoint.value.trim();
    markDirty();
  });

  odooEnabled.addEventListener("change", function () {
    if (!state) return;
    state.odoo_sync = state.odoo_sync || {};
    state.odoo_sync.enabled = odooEnabled.checked;
    markDirty();
  });

  document.getElementById("previewBtn").addEventListener("click", savePreview);
  document.getElementById("downloadBtn").addEventListener("click", downloadJson);
  document.getElementById("resetBtn").addEventListener("click", resetToServer);

  loadData(false);
})();
