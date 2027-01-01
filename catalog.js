// OM Textiles — reads the product sheet, draws the product grid and the photo popup.
// You should not need to edit this file. Products live in your Google Sheet.

(function () {
  var cfg = window.OM_CONFIG || {};
  var state = { products: [], category: "", query: "", sort: "newest" };
  var modalState = { photos: [], index: 0, opener: null };

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---------- CSV reading ----------
  function parseCSV(text) {
    var rows = [], row = [], field = "", inQuotes = false, i, c;
    text = text.replace(/^\uFEFF/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field); field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); field = "";
        rows.push(row); row = [];
      } else {
        field += c;
      }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function splitList(s) {
    return (s || "").split(/[;|]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function isAvailable(v) {
    v = (v || "yes").trim();
    if (/^(no|n|false|0)$/i.test(v)) return false;
    return !/sold|out of stock|unavailable|not available/i.test(v);
  }

  // Accepts this site's columns and the older starter-sheet columns
  // (color, stock, occasion, image1..image5).
  function rowsToProducts(rows) {
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var out = [];
    for (var r = 1; r < rows.length; r++) {
      var o = {};
      head.forEach(function (h, i) { o[h] = (rows[r][i] || "").trim(); });
      if (!o.name) continue; // skip blank rows
      var photos = splitList(o.photos);
      ["image1", "image2", "image3", "image4", "image5"].forEach(function (k) {
        if (o[k]) photos.push(o[k]);
      });
      out.push({
        id: o.id || ("row" + r),
        name: o.name,
        category: o.category || "Other",
        price: o.price || "",
        fabric: o.fabric || "",
        work: o.work || "",
        description: o.description || "",
        tag: o.tag || o.occasion || "",
        colors: splitList(o.colors || o.color),
        photos: photos,
        available: isAvailable(o.available || o.stock)
      });
    }
    return out;
  }

  function loadProducts() {
    var url = cfg.SHEET_CSV_URL || "products.csv";
    return fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("Could not load " + url + " (HTTP " + res.status + ")");
        return res.text();
      })
      .then(function (text) { return rowsToProducts(parseCSV(text)); });
  }

  // ---------- helpers ----------
  function priceNumber(p) {
    var n = Number(String(p).replace(/[,₹\s]/g, ""));
    return (p !== "" && isFinite(n)) ? n : NaN;
  }

  function formatPrice(p) {
    var n = priceNumber(p);
    return isNaN(n) ? p : "₹" + n.toLocaleString("en-IN");
  }

  function photoUrl(p) {
    if (/^\s*(javascript|data):/i.test(p)) return "";
    if (/^https?:\/\//i.test(p) || p.indexOf("/") !== -1) return p;
    return "images/" + p;
  }

  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  function unique(list) {
    var seen = {}, out = [];
    list.forEach(function (x) {
      var k = x.toLowerCase();
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  }

  function waNumber() {
    var n = String(cfg.WHATSAPP_NUMBER || "").replace(/\D/g, "");
    return n.length >= 10 ? n : "";
  }

  function waLink(text) {
    var n = waNumber();
    return n ? "https://wa.me/" + n + "?text=" + encodeURIComponent(text) : "";
  }

  function shopName() { return cfg.SHOP_NAME || "OM Textiles"; }

  function placeholder(p, small) {
    var ph = el("div", "ph ph-" + (hash(p.id) % 3 + 1));
    ph.appendChild(el("b", "", "OM"));
    if (!small) ph.appendChild(el("small", "", "Photo coming soon"));
    return ph;
  }

  function imageWithFallback(src, alt, cls, p) {
    var img = document.createElement("img");
    if (cls) img.className = cls;
    img.alt = alt;
    img.loading = "lazy";
    img.src = src;
    img.addEventListener("error", function () {
      if (img.parentNode) img.parentNode.replaceChild(placeholder(p), img);
    });
    return img;
  }

  function priceOrder(p) {
    var n = priceNumber(p.price);
    return isNaN(n) ? Infinity : n;
  }

  // ---------- product grid ----------
  function buildCard(p) {
    var card = el("button", "product-card" + (p.available ? "" : " sold-out"));
    card.type = "button";
    card.setAttribute("aria-label", "View " + p.name);

    var wrap = el("div", "product-image-wrap");
    var photos = p.photos.map(photoUrl).filter(Boolean);
    if (photos.length) wrap.appendChild(imageWithFallback(photos[0], p.name, "product-image", p));
    else wrap.appendChild(placeholder(p));
    if (photos.length > 1) wrap.appendChild(el("span", "image-count", photos.length + " photos"));
    if (!p.available) wrap.appendChild(el("span", "badge-sold", "Sold out"));
    card.appendChild(wrap);

    card.appendChild(el("p", "product-name", p.name));
    if (p.price) card.appendChild(el("p", "product-price", formatPrice(p.price)));
    var meta = [];
    if (p.fabric) meta.push(p.fabric);
    if (p.colors.length) meta.push(p.colors.length + (p.colors.length === 1 ? " colour" : " colours"));
    if (meta.length) card.appendChild(el("p", "product-meta", meta.join(" · ")));

    card.addEventListener("click", function () { openModal(p, card); });
    return card;
  }

  function visibleProducts() {
    var q = state.query.toLowerCase();
    var list = state.products.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) {
      var p = x.p;
      if (state.category && p.category.toLowerCase() !== state.category.toLowerCase()) return false;
      if (!q) return true;
      return [p.name, p.category, p.fabric, p.work, p.tag, p.colors.join(" ")].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    list.sort(function (a, b) {
      if (state.sort === "low") return priceOrder(a.p) - priceOrder(b.p) || b.i - a.i;
      if (state.sort === "high") {
        var pa = priceOrder(a.p), pb = priceOrder(b.p);
        if (pa === Infinity && pb !== Infinity) return 1;
        if (pb === Infinity && pa !== Infinity) return -1;
        return pb - pa || b.i - a.i;
      }
      return b.i - a.i; // newest = lowest in the sheet
    });
    return list.map(function (x) { return x.p; });
  }

  function draw() {
    var grid = $("grid");
    var shown = visibleProducts();
    grid.innerHTML = "";
    shown.forEach(function (p) { grid.appendChild(buildCard(p)); });
    $("status").textContent = shown.length + (shown.length === 1 ? " design" : " designs") +
      (state.category ? " in " + state.category : "");
    if (!shown.length) {
      var empty = el("div", "empty-state");
      empty.appendChild(el("h3", "", "No designs found"));
      empty.appendChild(el("p", "", "Try another category or a different search word."));
      grid.appendChild(empty);
    }
  }

  function setCategory(c) {
    state.category = c;
    $("categorySelect").value = c;
    $("catalogTitle").textContent = c || "All Designs";
    Array.prototype.forEach.call(document.querySelectorAll("#mainNav a[data-filter]"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-filter").toLowerCase() === c.toLowerCase());
    });
    draw();
  }

  // ---------- photo popup ----------
  var lastFocus = null;

  function showPhoto(i) {
    var s = modalState;
    if (!s.photos.length) return;
    s.index = (i + s.photos.length) % s.photos.length;
    var holder = $("modalMain").querySelector(".photo-holder");
    holder.innerHTML = "";
    var img = document.createElement("img");
    img.src = s.photos[s.index];
    img.alt = s.product.name + " — photo " + (s.index + 1);
    img.addEventListener("error", function () {
      if (img.parentNode) img.parentNode.replaceChild(placeholder(s.product), img);
    });
    holder.appendChild(img);
    var counter = $("modalMain").querySelector(".photo-counter");
    if (counter) counter.textContent = (s.index + 1) + " / " + s.photos.length;
    Array.prototype.forEach.call($("modalThumbs").children, function (b, k) {
      b.classList.toggle("active", k === s.index);
    });
  }

  function openModal(p, opener) {
    var photos = p.photos.map(photoUrl).filter(Boolean);
    modalState = { photos: photos, index: 0, opener: opener, product: p };

    var main = $("modalMain"), thumbs = $("modalThumbs"), info = $("modalInfo");
    main.innerHTML = ""; thumbs.innerHTML = ""; info.innerHTML = "";

    var holder = el("div", "photo-holder");
    holder.style.cssText = "position:absolute;inset:0;";
    main.appendChild(holder);
    if (!photos.length) holder.appendChild(placeholder(p));

    if (photos.length > 1) {
      var prev = el("button", "photo-arrow prev", "‹");
      prev.type = "button"; prev.setAttribute("aria-label", "Previous photo");
      prev.addEventListener("click", function () { showPhoto(modalState.index - 1); });
      var next = el("button", "photo-arrow next", "›");
      next.type = "button"; next.setAttribute("aria-label", "Next photo");
      next.addEventListener("click", function () { showPhoto(modalState.index + 1); });
      main.appendChild(prev); main.appendChild(next);
      main.appendChild(el("span", "photo-counter", ""));
      photos.forEach(function (src, k) {
        var b = el("button", "");
        b.type = "button";
        b.setAttribute("aria-label", "Show photo " + (k + 1));
        var t = document.createElement("img");
        t.src = src; t.alt = ""; t.loading = "lazy";
        t.addEventListener("error", function () { b.style.display = "none"; });
        b.appendChild(t);
        b.addEventListener("click", function () { showPhoto(k); });
        thumbs.appendChild(b);
      });
    }
    if (photos.length) showPhoto(0);

    // details column
    var label = [p.category, p.tag].filter(Boolean).join(" · ");
    info.appendChild(el("p", "eyebrow", label));
    var title = el("h2", "", p.name);
    title.id = "modalTitle";
    info.appendChild(title);
    if (p.price) info.appendChild(el("p", "modal-price", formatPrice(p.price)));
    if (p.description) info.appendChild(el("p", "modal-desc", p.description));

    var specs = el("dl", "product-specs");
    function spec(k, v) {
      if (!v) return;
      specs.appendChild(el("dt", "", k));
      var dd = el("dd", "");
      if (typeof v === "string") dd.textContent = v; else dd.appendChild(v);
      specs.appendChild(dd);
    }
    spec("Category", p.category);
    spec("Fabric", p.fabric);
    spec("Work", p.work);
    if (p.colors.length) {
      var chips = el("div", "spec-colors");
      p.colors.forEach(function (c) { chips.appendChild(el("span", "", c)); });
      spec(p.colors.length > 1 ? "Colours" : "Colour", chips);
    }
    spec("Design code", p.id);
    info.appendChild(specs);

    info.appendChild(el("p", "availability" + (p.available ? "" : " sold"), p.available ? "Available at the shop" : "Currently sold out"));

    var msg = p.available
      ? "Hi " + shopName() + ", I'm interested in: " + p.name + " (ID " + p.id + ")"
      : "Hi " + shopName() + ", " + p.name + " (ID " + p.id + ") is sold out. Do you have something similar?";
    var wa = waLink(msg);
    if (wa) {
      var a = el("a", "button button-dark whatsapp-button", p.available ? "Enquire on WhatsApp" : "Ask for similar designs");
      a.href = wa; a.target = "_blank"; a.rel = "noopener";
      info.appendChild(a);
    } else {
      var v = el("a", "button button-dark", "Visit the shop");
      v.href = "#location";
      v.addEventListener("click", closeModal);
      info.appendChild(v);
    }
    info.appendChild(el("p", "modal-help", "Photos are for reference. Colours may look slightly different on your screen."));

    lastFocus = opener || document.activeElement;
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("modal").querySelector(".modal-close").focus();
  }

  function closeModal() {
    if ($("modal").hidden) return;
    $("modal").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onKey(e) {
    if ($("modal").hidden) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "ArrowLeft") { showPhoto(modalState.index - 1); return; }
    if (e.key === "ArrowRight") { showPhoto(modalState.index + 1); return; }
    if (e.key === "Tab") {
      var f = $("modal").querySelectorAll("button, a[href]");
      var list = Array.prototype.filter.call(f, function (n) { return n.offsetParent !== null || n.classList.contains("modal-close"); });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  // ---------- page pieces ----------
  function renderContact() {
    var c = $("contactBody"), l = $("locationBody");
    var num = waNumber();
    if (num) {
      var p1 = el("p", "");
      var a = el("a", "", "WhatsApp: +" + num);
      a.href = "https://wa.me/" + num; a.target = "_blank"; a.rel = "noopener";
      p1.appendChild(a);
      c.appendChild(p1);
      c.appendChild(el("p", "", "Send us the design name or code and we'll reply."));
      var hdr = $("headerWa");
      hdr.href = "https://wa.me/" + num; hdr.target = "_blank"; hdr.rel = "noopener"; hdr.hidden = false;
    } else {
      c.appendChild(el("p", "", "Visit the shop to speak with us."));
    }
    l.appendChild(el("p", "", cfg.ADDRESS || "Surat, Gujarat"));
    l.appendChild(el("p", "", "Open daily"));
    if (cfg.MAP_URL && /^https?:\/\//i.test(cfg.MAP_URL)) {
      var m = el("p", "");
      var ma = el("a", "", "Open in Google Maps");
      ma.href = cfg.MAP_URL; ma.target = "_blank"; ma.rel = "noopener";
      m.appendChild(ma);
      l.appendChild(m);
    }
  }

  function renderHeroPhoto() {
    var newest = state.products.slice().reverse().filter(function (p) { return p.photos.length; })[0];
    if (!newest) return;
    var src = photoUrl(newest.photos[0]);
    if (!src) return;
    var img = document.createElement("img");
    img.alt = "";
    img.src = src;
    img.addEventListener("error", function () { img.remove(); });
    $("heroArt").appendChild(img);
  }

  function setup() {
    var cats = unique(state.products.map(function (p) { return p.category; }));

    var navCats = $("navCats"), select = $("categorySelect");
    cats.forEach(function (c) {
      var a = el("a", "", c);
      a.href = "#catalog";
      a.setAttribute("data-filter", c);
      navCats.appendChild(a);
      var o = el("option", "", c);
      o.value = c;
      select.appendChild(o);
    });

    $("mainNav").addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      if (a.hasAttribute("data-filter")) setCategory(a.getAttribute("data-filter"));
      $("mainNav").classList.remove("open");
      $("menuToggle").setAttribute("aria-expanded", "false");
    });
    select.addEventListener("change", function () { setCategory(select.value); });
    $("sortSelect").addEventListener("change", function () { state.sort = $("sortSelect").value; draw(); });
    $("searchInput").addEventListener("input", function () {
      state.query = $("searchInput").value.trim();
      draw();
    });

    var wanted = new URLSearchParams(location.search).get("category") || "";
    var match = cats.filter(function (c) { return c.toLowerCase() === wanted.toLowerCase(); })[0] || "";
    setCategory(match);
    renderHeroPhoto();
  }

  function init() {
    $("menuToggle").addEventListener("click", function () {
      var open = $("mainNav").classList.toggle("open");
      $("menuToggle").setAttribute("aria-expanded", open ? "true" : "false");
    });
    $("modal").addEventListener("click", function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute("data-close")) closeModal();
    });
    document.addEventListener("keydown", onKey);
    renderContact();

    loadProducts().then(function (products) {
      state.products = products;
      setup();
    }).catch(function (err) {
      console.error(err);
      $("status").textContent = location.protocol === "file:"
        ? "The catalogue can't load when the page is opened from a file on your computer. Open it from the website address instead."
        : "We couldn't load the catalogue right now. Please refresh in a minute.";
    });
  }

  window.OMCatalog = { parseCSV: parseCSV, rowsToProducts: rowsToProducts };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
