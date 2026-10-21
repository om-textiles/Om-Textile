(() => {
  const config = window.OM_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const grid = $("productGrid");
  const searchInput = $("searchInput");
  const categoryFilter = $("categoryFilter");
  const sortSelect = $("sortSelect");
  const status = $("catalogStatus");
  const emptyState = $("emptyState");
  const modal = $("productModal");
  let products = [];
  let activeProduct = null;

  const demoProducts = [
    {id:"SR001", name:"Katan Saree", category:"Silk", occasion:"Wedding", price:2500, fabric:"Silk blend", work:"Traditional weave", color:"Blue", stock:"Available", description:"A graceful saree for celebrations and special occasions.", images:["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR002", name:"Jamdani Saree", category:"Work", occasion:"Festival", price:4000, fabric:"Cotton blend", work:"Jamdani-inspired work", color:"Pink", stock:"Available", description:"A statement saree with a rich traditional look.", images:["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR003", name:"Moslin Saree", category:"Printed", occasion:"Everyday", price:550, fabric:"Soft lightweight fabric", work:"Printed", color:"Red", stock:"Available", description:"A lightweight saree for everyday wear and casual occasions.", images:["https://images.unsplash.com/photo-1583391733958-dcf7b8c0c5e0?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR004", name:"Silk Saree", category:"Silk", occasion:"Wedding", price:7000, fabric:"Silk", work:"Woven detail", color:"Black", stock:"Available", description:"A classic silk look for special occasions.", images:["https://images.unsplash.com/photo-1610189012906-4c6d6f9f2c6a?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR005", name:"Jamdani Saree", category:"Handwork", occasion:"Festival", price:4000, fabric:"Silk blend", work:"Decorative work", color:"Navy", stock:"Available", description:"A festive design with intricate detailing.", images:["https://images.unsplash.com/photo-1610030469668-8e9f641aaf1f?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR006", name:"Black Dye Silk Saree", category:"Silk", occasion:"Festival", price:2500, fabric:"Silk blend", work:"Dye pattern", color:"Black", stock:"Available", description:"A contemporary take on a traditional saree.", images:["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR007", name:"Purple Kashmiri Saree", category:"Work", occasion:"Wedding", price:3500, fabric:"Fabric details on request", work:"Embroidered", color:"Purple", stock:"Available", description:"An occasion-ready saree with a rich colour palette.", images:["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR008", name:"Yellow-Blue Boishak Saree", category:"Printed", occasion:"Festival", price:2500, fabric:"Fabric details on request", work:"Decorative border", color:"Yellow and blue", stock:"Available", description:"A bright design for festive days.", images:["https://images.unsplash.com/photo-1583391733958-dcf7b8c0c5e0?auto=format&fit=crop&w=900&q=85"]},
    {id:"SR009", name:"Yellow Falguni Saree", category:"Printed", occasion:"Festival", price:3000, fabric:"Fabric details on request", work:"Printed", color:"Yellow", stock:"Available", description:"A cheerful saree for celebrations and gatherings.", images:["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85"]}
  ];

  const money = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:0}).format(n) : value || "Price on request";
  };
  const splitImages = (value) => String(value || "").split(/\s*[|;]\s*/).map(s => s.trim()).filter(Boolean);
  const normalise = (raw) => {
    const get = (...keys) => {
      for (const key of keys) {
        const found = Object.keys(raw).find(k => k.trim().toLowerCase() === key.toLowerCase());
        if (found && raw[found] != null) return String(raw[found]).trim();
      }
      return "";
    };
    const images = [];
    for (let i=1; i<=12; i++) {
      const val = get(`image${i}`, `image ${i}`, `photo${i}`, `photo ${i}`);
      if (val) images.push(...splitImages(val));
    }
    const packed = get("images", "image urls", "photo urls");
    if (packed) images.push(...splitImages(packed));
    return {
      id:get("id","product id","product code") || "SR"+Math.random().toString(36).slice(2,7).toUpperCase(),
      name:get("name","product name","title") || "Saree",
      category:get("category","type") || "Saree",
      occasion:get("occasion","collection") || "",
      price:get("price","selling price") || "Price on request",
      fabric:get("fabric","material") || "",
      work:get("work","design") || "",
      color:get("color","colour") || "",
      stock:get("stock","availability","status") || "Please enquire",
      description:get("description","details") || "",
      images:[...new Set(images)]
    };
  };

  function parseCsv(text) {
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i=0; i<text.length; i++) {
      const c = text[i], next = text[i+1];
      if (c === '"' && quoted && next === '"') { field += '"'; i++; }
      else if (c === '"') quoted = !quoted;
      else if (c === ',' && !quoted) { row.push(field); field = ""; }
      else if ((c === '\n' || c === '\r') && !quoted) {
        if (c === '\r' && next === '\n') i++;
        row.push(field); if (row.some(v => v.trim())) rows.push(row);
        row = []; field = "";
      } else field += c;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    if (rows.length < 2) return [];
    const headers = rows.shift().map(h => h.trim());
    return rows.map(values => Object.fromEntries(headers.map((h,i) => [h, values[i] || ""]))).map(normalise);
  }

  async function loadProducts() {
    if (config.sheetCsvUrl) {
      try {
        const response = await fetch(config.sheetCsvUrl, {cache:"no-store"});
        if (!response.ok) throw new Error("Could not load the published sheet.");
        const csv = await response.text();
        const loaded = parseCsv(csv).filter(p => p.id && p.name);
        if (loaded.length) {
          products = loaded;
          status.textContent = `${products.length} sarees in the collection`;
          render();
          return;
        }
        throw new Error("No product rows found in the sheet.");
      } catch (error) {
        console.warn(error);
        products = demoProducts;
        status.textContent = "Showing sample products. Check the Google Sheets CSV link in config.js.";
      }
    } else {
      products = demoProducts;
      status.textContent = "Sample catalog shown — connect your Google Sheet in config.js to publish your products.";
    }
    render();
  }

  function productCard(p) {
    const img = p.images[0] || "https://placehold.co/600x750/f8e7e7/6b2630?text=OM+Textiles";
    const button = document.createElement("button");
    button.className = "product-card";
    button.type = "button";
    button.setAttribute("aria-label", `View ${p.name}`);
    button.innerHTML = `<div class="product-image-wrap"><img class="product-image" loading="lazy" src="${escapeAttr(img)}" alt="${escapeAttr(p.name)}" onerror="this.src='https://placehold.co/600x750/f8e7e7/6b2630?text=OM+Textiles'">${p.images.length>1?`<span class="image-count">▧ ${p.images.length} photos</span>`:""}</div><p class="product-name">${escapeHtml(p.name)}</p><p class="product-price">${money(p.price)}</p><p class="product-meta">${escapeHtml(p.id)}${p.color ? " · "+escapeHtml(p.color) : ""}</p>`;
    button.addEventListener("click", () => openProduct(p));
    return button;
  }
  function escapeHtml(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function escapeAttr(s) { return escapeHtml(s); }

  function render() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    let shown = products.filter(p => {
      const text = [p.id,p.name,p.category,p.occasion,p.fabric,p.work,p.color,p.description].join(" ").toLowerCase();
      const categoryMatch = cat === "All" || [p.category,p.occasion].some(v => String(v).toLowerCase() === cat.toLowerCase());
      return text.includes(q) && categoryMatch;
    });
    if (sortSelect.value === "low") shown.sort((a,b) => Number(a.price)-Number(b.price));
    if (sortSelect.value === "high") shown.sort((a,b) => Number(b.price)-Number(a.price));
    if (sortSelect.value === "new") shown.reverse();
    grid.replaceChildren(...shown.map(productCard));
    emptyState.hidden = shown.length > 0;
    status.textContent = `${shown.length} ${shown.length === 1 ? "saree" : "sarees"} shown`;
  }

  function whatsappUrl(p) {
    const number = String(config.whatsappNumber || "").replace(/\D/g,"");
    const message = `Hello OM Textiles, I am interested in ${p.name} (${p.id}) listed at ${money(p.price)}. Is it available?`;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function openProduct(p) {
    activeProduct = p;
    $("modalCode").textContent = p.id;
    $("modalName").textContent = p.name;
    $("modalPrice").textContent = money(p.price);
    $("modalDescription").textContent = p.description;
    $("modalAvailability").textContent = `Availability: ${p.stock || "Please enquire"}`;
    $("modalWhatsApp").href = whatsappUrl(p);
    const specs = [["Category",p.category],["Fabric",p.fabric],["Work",p.work],["Colour",p.color],["Occasion",p.occasion]].filter(x => x[1]);
    $("modalSpecs").innerHTML = specs.map(([k,v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join("");
    const imgs = p.images.length ? p.images : ["https://placehold.co/600x750/f8e7e7/6b2630?text=OM+Textiles"];
    setMainImage(imgs[0], p.name);
    $("modalThumbnails").replaceChildren(...imgs.map((src,i) => {
      const b = document.createElement("button");
      b.className = i === 0 ? "active" : "";
      b.type = "button";
      b.setAttribute("aria-label", `View photo ${i+1}`);
      b.innerHTML = `<img src="${escapeAttr(src)}" alt="${escapeAttr(p.name)} photo ${i+1}" onerror="this.src='https://placehold.co/120x150/f8e7e7/6b2630?text=Photo'">`;
      b.addEventListener("click", () => {
        $("modalThumbnails").querySelectorAll("button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        setMainImage(src, `${p.name} photo ${i+1}`);
      });
      return b;
    }));
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
  }
  function setMainImage(src, alt) { $("modalMainImage").src = src; $("modalMainImage").alt = alt; }
  function closeModal() { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden","true"); document.body.style.overflow = ""; }
  document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click",closeModal));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
  searchInput.addEventListener("input",render);
  categoryFilter.addEventListener("change",render);
  sortSelect.addEventListener("change",render);
  $("resetFilters").addEventListener("click",() => { searchInput.value=""; categoryFilter.value="All"; sortSelect.value="featured"; render(); });
  $("menuToggle").addEventListener("click",() => $("mainNav").classList.toggle("is-open"));
  document.querySelectorAll(".main-nav a[data-filter]").forEach(a => a.addEventListener("click",() => {
    categoryFilter.value = a.dataset.filter;
    $("mainNav").classList.remove("is-open");
    render();
  }));
  $("year").textContent = new Date().getFullYear();
  $("storeAddress").textContent = config.storeAddress || "Add your shop address in config.js";
  $("mapLink").href = config.mapUrl || "https://maps.google.com/";
  const digits = String(config.whatsappNumber || "").replace(/\D/g,"");
  $("storePhone").textContent = digits && !digits.includes("XXXXXXXX") ? "+"+digits : "Add your WhatsApp number in config.js";
  $("footerWhatsApp").href = digits && !digits.includes("XXXXXXXX") ? `https://wa.me/${digits}` : "#contact";
  loadProducts();
})();
