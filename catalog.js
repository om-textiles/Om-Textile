// OM Textiles — reads the product sheet and draws the product cards.
// You should not need to edit this file. Products live in your sheet.

(function () {
  var cfg = window.OM_CONFIG || {};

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

  function rowsToProducts(rows) {
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var out = [];
    for (var r = 1; r < rows.length; r++) {
      var o = {};
      head.forEach(function (h, i) { o[h] = (rows[r][i] || "").trim(); });
      if (!o.name) continue; // skip blank rows
      out.push({
        id: o.id || ("row" + r),
        name: o.name,
        category: o.category || "Other",
        price: o.price || "",
        fabric: o.fabric || "",
        description: o.description || "",
        tag: o.tag || "",
        colors: splitList(o.colors),
        photos: splitList(o.photos),
        available: !/^(no|n|false|0|sold|sold out)$/i.test(o.available || "yes")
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

  // ---------- small helpers ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function formatPrice(p) {
    var n = Number(String(p).replace(/[,₹\s]/g, ""));
    if (p !== "" && isFinite(n)) return "₹" + n.toLocaleString("en-IN");
    return p;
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
    list.forEach(function (x) { if (!seen[x.toLowerCase()]) { seen[x.toLowerCase()] = 1; out.push(x); } });
    return out;
  }

  function whatsappLink(p) {
    var num = String(cfg.WHATSAPP_NUMBER || "").replace(/\D/g, "");
    if (!num) return "";
    var msg = "Hi " + (cfg.SHOP_NAME || "") + ", I'm interested in: " + p.name + " (ID " + p.id + ")";
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  // ---------- card drawing ----------
  function buildSlideshow(p) {
    var box = el("div", "slideshow");
    var photos = p.photos.map(photoUrl).filter(Boolean);

    if (!photos.length) {
      box.appendChild(el("div", "slide active sw-" + (hash(p.id) % 6 + 1)));
    } else {
      photos.forEach(function (src, i) {
        var slide = el("div", "slide" + (i === 0 ? " active" : ""));
        var img = document.createElement("img");
        img.src = src;
        img.alt = p.name + (photos.length > 1 ? " — photo " + (i + 1) : "");
        img.loading = "lazy";
        slide.appendChild(img);
        box.appendChild(slide);
      });
      if (photos.length > 1) {
        var dots = el("div", "dots");
        photos.forEach(function (_, i) {
          var d = el("button", "dot" + (i === 0 ? " active" : ""));
          d.type = "button";
          d.setAttribute("aria-label", "Show photo " + (i + 1));
          dots.appendChild(d);
        });
        box.appendChild(dots);
      }
    }
    return box;
  }

  function buildCard(p) {
    var card = el("div", "card" + (p.available ? "" : " sold-out"));
    var media = el("div", "card-media");
    media.appendChild(buildSlideshow(p));
    if (!p.available) media.appendChild(el("span", "badge-soldout", "Sold out"));
    card.appendChild(media);

    var body = el("div", "card-body");
    body.appendChild(el("span", "tag", p.tag || p.category));
    body.appendChild(el("h3", "", p.name));
    if (p.fabric) body.appendChild(el("p", "meta", p.fabric));

    if (p.colors.length) {
      var chips = el("div", "color-chips");
      p.colors.forEach(function (c) { chips.appendChild(el("span", "color-chip", c)); });
      body.appendChild(chips);
    }

    if (p.price) body.appendChild(el("p", "price", formatPrice(p.price)));
    if (p.description) body.appendChild(el("p", "desc", p.description));

    var wa = whatsappLink(p);
    if (wa && p.available) {
      var a = el("a", "btn btn-primary btn-wa", "Enquire on WhatsApp");
      a.href = wa; a.target = "_blank"; a.rel = "noopener";
      body.appendChild(a);
    }
    card.appendChild(body);
    window.initSlideshow(media.firstChild);
    return card;
  }

  function showMessage(node, text) {
    node.innerHTML = "";
    node.appendChild(el("p", "status", text));
  }

  var LOAD_ERROR = "We couldn't load the catalogue right now. Please refresh in a minute.";

  // ---------- Shop page ----------
  function renderShop() {
    var grid = document.getElementById("grid");
    var filters = document.getElementById("filters");
    var search = document.getElementById("search");
    var count = document.getElementById("count");

    loadProducts().then(function (products) {
      var cats = unique(products.map(function (p) { return p.category; }));
      var wanted = new URLSearchParams(location.search).get("category") || "";
      var state = {
        category: cats.filter(function (c) { return c.toLowerCase() === wanted.toLowerCase(); })[0] || "",
        query: ""
      };

      function draw() {
        var q = state.query.toLowerCase();
        var shown = products.filter(function (p) {
          if (state.category && p.category !== state.category) return false;
          if (!q) return true;
          return [p.name, p.category, p.fabric, p.tag, p.colors.join(" ")].join(" ").toLowerCase().indexOf(q) !== -1;
        });
        grid.innerHTML = "";
        shown.forEach(function (p) { grid.appendChild(buildCard(p)); });
        count.textContent = shown.length + (shown.length === 1 ? " design" : " designs");
        if (!shown.length) showMessage(grid, "No designs match. Try another category or search word.");
        Array.prototype.forEach.call(filters.children, function (chip) {
          chip.classList.toggle("active", chip.dataset.cat === state.category);
        });
      }

      function addChip(label, cat) {
        var chip = el("button", "chip", label);
        chip.type = "button";
        chip.dataset.cat = cat;
        chip.addEventListener("click", function () {
          state.category = cat;
          history.replaceState(null, "", cat ? "?category=" + encodeURIComponent(cat) : location.pathname);
          draw();
        });
        filters.appendChild(chip);
      }

      addChip("All", "");
      cats.forEach(function (c) { addChip(c, c); });
      search.addEventListener("input", function () { state.query = search.value.trim(); draw(); });
      draw();
    }).catch(function (err) {
      console.error(err);
      showMessage(grid, LOAD_ERROR);
    });
  }

  // ---------- Home page ----------
  function renderHome() {
    var catBox = document.getElementById("categories");
    var latestBox = document.getElementById("latest");

    loadProducts().then(function (products) {
      var cats = unique(products.map(function (p) { return p.category; }));
      catBox.innerHTML = "";
      cats.forEach(function (c) {
        var items = products.filter(function (p) { return p.category === c; });
        var link = el("a", "card");
        link.href = "shop.html?category=" + encodeURIComponent(c);

        var first = items.filter(function (p) { return p.photos.length; })[0];
        var swatch = el("div", "card-swatch sw-" + (hash(c) % 6 + 1));
        if (first) {
          var img = document.createElement("img");
          img.src = photoUrl(first.photos[0]);
          img.alt = c;
          img.loading = "lazy";
          swatch.appendChild(img);
        }
        link.appendChild(swatch);

        var body = el("div", "card-body");
        body.appendChild(el("h3", "", c));
        body.appendChild(el("p", "meta", items.length + (items.length === 1 ? " design" : " designs")));
        link.appendChild(body);
        catBox.appendChild(link);
      });

      latestBox.innerHTML = "";
      products.slice(-4).reverse().forEach(function (p) { latestBox.appendChild(buildCard(p)); });
    }).catch(function (err) {
      console.error(err);
      showMessage(catBox, LOAD_ERROR);
      latestBox.innerHTML = "";
    });
  }

  window.OMCatalog = { renderShop: renderShop, renderHome: renderHome, parseCSV: parseCSV, rowsToProducts: rowsToProducts };
})();
