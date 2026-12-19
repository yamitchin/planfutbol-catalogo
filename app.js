/* Plan Fútbol — catálogo. Todo el contenido viene de products.json. */
(function () {
  "use strict";

  var I18N = {
    es: {
      topnote: "Camisetas retro",
      kicker: "Colección retro",
      title: "Camisetas que hicieron historia",
      count: function (n) { return n === 1 ? "1 camiseta" : n + " camisetas"; },
      all: "Todas",
      cat: { Clubes: "Clubes", Selecciones: "Selecciones", Otros: "Otros" },
      soldout: "Agotada",
      sizes: "Tallas",
      noSizes: "Consúltanos la talla por WhatsApp.",
      chooseSize: "Elige tu talla antes de pedir.",
      order: "Pedir por WhatsApp",
      orderSoldout: "Agotada",
      soldoutHint: "Esta camiseta ya no está disponible.",
      footer: "Pedidos y consultas por WhatsApp.",
      contact: "Escríbenos",
      announceTitle: "¿Regalo para Navidad?",
      announceText: "Escríbenos por WhatsApp y te ayudamos a elegir",
      heroTitle: "Regalos de Navidad",
      heroSub: "Para el fan que lo tiene todo.",
      heroText: "Camisetas retro que hicieron historia, listas para regalar.",
      heroCta: "Ver regalos",
      heroAlt: "Camisetas retro de Plan Fútbol en una caja de regalo navideña",
      welcomeTitle: "Bienvenido a Plan Fútbol",
      welcomeText: "Camisetas de fútbol retro seleccionadas una por una. Football Heritage.",
      welcomeCta: "Ver todo",
      giftsKicker: "Navidad",
      giftsTitle: "Ideas de regalo",
      giftAlt: function (n) { return n + " en caja de regalo navideña"; },
      combo: "Combo regalo",
      single: "Solo camiseta",
      optionsLabel: "Opción",
      generalMsg: "Hola Plan Fútbol, vi su catálogo de camisetas y quiero más información. Por favor contáctame.",
      close: "Cerrar",
      views: ["frente", "espalda", "detalle"],
      photo: "foto",
      loading: "Cargando catálogo…",
      error: "No se pudo cargar el catálogo. Recarga la página.",
      msg: function (p, size, combo) {
        return "Hola Plan Fútbol, me interesa " + (combo ? "el combo regalo de la camiseta " : "la camiseta ") + p +
          (size ? " (talla " + size + ")" : "") + ". Por favor contáctame.";
      }
    },
    en: {
      topnote: "Retro football shirts",
      kicker: "Retro collection",
      title: "Shirts that made history",
      count: function (n) { return n === 1 ? "1 shirt" : n + " shirts"; },
      all: "All",
      cat: { Clubes: "Clubs", Selecciones: "National teams", Otros: "Other" },
      soldout: "Sold out",
      sizes: "Sizes",
      noSizes: "Ask us about sizes on WhatsApp.",
      chooseSize: "Pick your size before ordering.",
      order: "Order on WhatsApp",
      orderSoldout: "Sold out",
      soldoutHint: "This shirt is no longer available.",
      footer: "Orders and enquiries via WhatsApp.",
      contact: "Message us",
      announceTitle: "Christmas gift?",
      announceText: "Message us on WhatsApp and we'll help you choose",
      heroTitle: "Christmas Gifting",
      heroSub: "For the fan who has everything.",
      heroText: "Retro shirts that made history, ready to give.",
      heroCta: "Shop gifts",
      heroAlt: "Plan Fútbol retro shirts in a Christmas gift box",
      welcomeTitle: "Welcome to Plan Fútbol",
      welcomeText: "Retro football shirts, hand-picked one by one. Football Heritage.",
      welcomeCta: "Shop all",
      giftsKicker: "Christmas",
      giftsTitle: "Gift ideas",
      giftAlt: function (n) { return n + " in a Christmas gift box"; },
      combo: "Gift combo",
      single: "Shirt only",
      optionsLabel: "Option",
      generalMsg: "Hi Plan Fútbol, I saw your shirt catalogue and would like more information. Please contact me.",
      close: "Close",
      views: ["front", "back", "detail"],
      photo: "photo",
      loading: "Loading catalogue…",
      error: "The catalogue could not be loaded. Please refresh.",
      msg: function (p, size, combo) {
        return "Hi Plan Fútbol, I'm interested in the " + (combo ? "gift combo of the " : "") + p + " shirt" +
          (size ? " (size " + size + ")" : "") + ". Please contact me.";
      }
    }
  };

  var state = { lang: "es", data: null, filter: "all", current: null, photo: 0, size: null, combo: false };

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid"), filters = $("filters"), statusEl = $("status"), countEl = $("count");
  var dlg = $("detail");

  function t(key) { return I18N[state.lang][key]; }
  function name(p) { return (state.lang === "en" && p.nombre_en) || p.nombre; }
  function money(amount) { return "$" + amount + " " + (state.data.moneda || "AUD"); }
  function price(p) {
    return money(typeof p.precio === "number" ? p.precio : state.data.precio_por_defecto);
  }
  /* Combo regalo: solo camisetas con "foto_regalo"; precio en "precio_regalo" (camiseta o general). */
  function comboPrice(p) {
    if (!p.foto_regalo) return null;
    var v = typeof p.precio_regalo === "number" ? p.precio_regalo : state.data.precio_regalo;
    return typeof v === "number" ? v : null;
  }
  function detailPhotos(p) { return state.combo && p.foto_regalo ? [p.foto_regalo].concat(p.fotos) : p.fotos; }
  function catLabel(c) { return (t("cat")[c]) || c; }
  function altFor(p, i) {
    var v = t("views")[i] || (t("photo") + " " + (i + 1));
    return name(p) + " — " + v;
  }

  /* ---------- Idioma ---------- */
  function initialLang() {
    try {
      var saved = localStorage.getItem("pf-lang");
      if (saved === "es" || saved === "en") return saved;
    } catch (e) {}
    return "es";
  }
  function setLang(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem("pf-lang", lang); } catch (e) {}
    document.querySelectorAll(".lang__btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.dataset.i18n);
      if (typeof v === "string") el.textContent = v;
    });
    $("detail-close").setAttribute("aria-label", t("close"));
    updateGeneralWa();
    var hero = document.querySelector(".hero__img");
    if (hero) hero.alt = t("heroAlt");
    if (state.data) { renderGifts(); renderFilters(); renderGrid(); if (dlg.open) renderDetail(); }
  }

  /* ---------- WhatsApp general (botón flotante y pie de página) ---------- */
  var WA_DEFAULT = "61415564469";
  function waNumber() { return (state.data && state.data.whatsapp) || WA_DEFAULT; }
  function updateGeneralWa() {
    var url = "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(t("generalMsg"));
    document.querySelectorAll(".js-wa-general").forEach(function (a) { a.href = url; });
  }

  /* ---------- Carga diferida (nativa del navegador) ---------- */
  function load(img, eager) {
    var done = function () { img.classList.add("is-loaded"); };
    img.addEventListener("load", done, { once: true });
    img.loading = eager ? "eager" : "lazy";
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
    if (img.complete && img.naturalWidth) done();
  }

  /* ---------- Render ---------- */
  function renderFilters() {
    var cats = [];
    state.data.camisetas.forEach(function (p) { if (cats.indexOf(p["categoría"]) < 0) cats.push(p["categoría"]); });
    var order = ["Selecciones", "Clubes", "Otros"];
    cats.sort(function (a, b) { return (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99; });
    filters.innerHTML = "";
    [["all", t("all")]].concat(cats.map(function (c) { return [c, catLabel(c)]; })).forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = f[1];
      b.setAttribute("aria-pressed", String(state.filter === f[0]));
      b.addEventListener("click", function () { state.filter = f[0]; renderFilters(); renderGrid(); });
      filters.appendChild(b);
    });
  }

  function renderGrid() {
    var list = state.data.camisetas.filter(function (p) {
      return state.filter === "all" || p["categoría"] === state.filter;
    });
    countEl.textContent = t("count")(list.length);
    grid.innerHTML = "";
    list.forEach(function (p, idx) {
      var li = document.createElement("li");
      li.className = "card" + (p.disponible === false ? " is-soldout" : "");
      li.dataset.id = p.id;

      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "card__btn";
      btn.setAttribute("aria-haspopup", "dialog");

      var media = document.createElement("div");
      media.className = "card__media";
      var img = document.createElement("img");
      img.alt = altFor(p, 0); img.width = 800; img.height = 1000; img.decoding = "async";
      img.dataset.src = p.fotos[0];
      media.appendChild(img);
      if (p.fotos[1]) {
        var img2 = document.createElement("img");
        img2.className = "alt-img"; img2.alt = ""; img2.setAttribute("aria-hidden", "true");
        img2.width = 800; img2.height = 1000; img2.decoding = "async";
        img2.dataset.src = p.fotos[1];
        media.appendChild(img2);
      }
      if (p.disponible === false) {
        var badge = document.createElement("span");
        badge.className = "badge badge--soldout"; badge.textContent = t("soldout");
        media.appendChild(badge);
      }

      var body = document.createElement("div");
      body.className = "card__body";
      body.innerHTML = '<p class="card__meta"></p><h3 class="card__title"></h3><p class="card__price"></p>';
      body.querySelector(".card__meta").textContent = p.equipo + " · " + p["año"];
      body.querySelector(".card__title").textContent = name(p);
      body.querySelector(".card__price").textContent = p.disponible === false ? t("soldout") : price(p);

      btn.appendChild(media); btn.appendChild(body);
      btn.addEventListener("click", function () { openDetail(p.id); });
      li.appendChild(btn);
      grid.appendChild(li);

      li.querySelectorAll("img[data-src]").forEach(function (im) { load(im, idx < 4); });
    });
  }

  /* ---------- Ideas de regalo (camisetas con "foto_regalo" en products.json) ---------- */
  function renderGifts() {
    var row = $("gifts-row"), wrap = $("gifts");
    var list = state.data.camisetas.filter(function (p) { return p.foto_regalo && p.disponible !== false; });
    wrap.hidden = list.length === 0;
    row.innerHTML = "";
    list.forEach(function (p) {
      var li = document.createElement("li");
      li.className = "gift";
      var a = document.createElement("a");
      a.href = "#" + encodeURIComponent(p.id);
      a.addEventListener("click", function (e) { e.preventDefault(); openDetail(p.id, false, true); });
      var box = document.createElement("div"); box.className = "gift__img";
      var img = document.createElement("img");
      img.src = p.foto_regalo; img.alt = t("giftAlt")(name(p)); img.loading = "lazy"; img.width = 752; img.height = 940;
      box.appendChild(img);
      var n = document.createElement("p"); n.className = "gift__name"; n.textContent = name(p);
      var pr = document.createElement("p"); pr.className = "gift__price";
      pr.textContent = comboPrice(p) != null ? t("combo") + " · " + money(comboPrice(p)) : price(p);
      a.appendChild(box); a.appendChild(n); a.appendChild(pr);
      li.appendChild(a); row.appendChild(li);
    });
  }

  /* ---------- Detalle ---------- */
  function find(id) {
    for (var i = 0; i < state.data.camisetas.length; i++) if (state.data.camisetas[i].id === id) return state.data.camisetas[i];
    return null;
  }

  function openDetail(id, fromHash, combo) {
    var p = find(id);
    if (!p) return;
    state.current = p; state.photo = 0;
    state.combo = !!combo && comboPrice(p) != null;
    state.size = p.tallas && p.tallas.length === 1 ? p.tallas[0] : null;
    renderDetail();
    if (!dlg.open) dlg.showModal();
    if (!fromHash) history.replaceState(null, "", "#" + encodeURIComponent(p.id));
  }

  function closeDetail() {
    if (dlg.open) dlg.close();
  }

  function renderDetail() {
    var p = state.current, soldout = p.disponible === false;
    var photos = detailPhotos(p), off = photos.length - p.fotos.length;
    var altAt = function (i) { return i < off ? t("giftAlt")(name(p)) : altFor(p, i - off); };
    var img = $("detail-img");
    img.src = photos[state.photo]; img.alt = altAt(state.photo);

    $("detail-soldout").hidden = !soldout;
    $("detail-meta").textContent = p.equipo + " · " + p["año"] + " · " + catLabel(p["categoría"]);
    $("detail-title").textContent = name(p);
    var cp = comboPrice(p);
    $("detail-price").textContent = state.combo ? money(cp) + " · " + t("combo") : price(p);

    var optWrap = $("detail-options"), opts = $("detail-opts");
    opts.innerHTML = "";
    optWrap.hidden = cp == null || soldout;
    if (cp != null && !soldout) [[false, t("single") + " · " + price(p)], [true, t("combo") + " · " + money(cp)]].forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "size size--opt"; b.textContent = o[1];
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state.combo === o[0]));
      b.addEventListener("click", function () { state.combo = o[0]; state.photo = 0; renderDetail(); });
      opts.appendChild(b);
    });

    var thumbs = $("detail-thumbs");
    thumbs.innerHTML = "";
    if (photos.length > 1) photos.forEach(function (src, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "thumb"; b.setAttribute("role", "listitem");
      b.setAttribute("aria-label", altAt(i));
      if (i === state.photo) b.setAttribute("aria-current", "true");
      var ti = document.createElement("img"); ti.src = src; ti.alt = ""; ti.loading = "lazy"; ti.width = 64; ti.height = 64;
      b.appendChild(ti);
      b.addEventListener("click", function () { state.photo = i; renderDetail(); });
      thumbs.appendChild(b);
    });

    var sizes = $("detail-sizes");
    sizes.innerHTML = "";
    if (p.tallas && p.tallas.length) {
      p.tallas.forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "size"; b.textContent = s;
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(state.size === s));
        b.disabled = soldout;
        b.addEventListener("click", function () { state.size = s; renderDetail(); });
        sizes.appendChild(b);
      });
    } else {
      var note = document.createElement("p");
      note.className = "size-note"; note.textContent = t("noSizes");
      sizes.appendChild(note);
    }

    var wa = $("detail-wa"), hint = $("detail-hint");
    $("detail-wa-label").textContent = soldout ? t("orderSoldout") : t("order");
    if (soldout) {
      wa.setAttribute("aria-disabled", "true"); wa.removeAttribute("href"); wa.tabIndex = -1;
      hint.textContent = t("soldoutHint");
    } else {
      var label = name(p);
      wa.removeAttribute("aria-disabled"); wa.tabIndex = 0;
      wa.href = "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(t("msg")(label, state.size, state.combo));
      hint.textContent = p.tallas && p.tallas.length > 1 && !state.size ? t("chooseSize") : "";
    }
  }

  /* ---------- Eventos ---------- */
  document.querySelectorAll(".lang__btn").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });
  $("detail-close").addEventListener("click", closeDetail);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDetail(); });
  dlg.addEventListener("close", function () {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  });
  window.addEventListener("hashchange", function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id) openDetail(id, true); else closeDetail();
  });

  /* ---------- Inicio ---------- */
  setLang(initialLang());
  statusEl.hidden = false; statusEl.textContent = t("loading");
  fetch("products.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      state.data = data;
      statusEl.hidden = true;
      updateGeneralWa();
      renderGifts();
      renderFilters(); renderGrid();
      var id = decodeURIComponent(location.hash.slice(1));
      if (id) openDetail(id, true);
    })
    .catch(function () { statusEl.hidden = false; statusEl.textContent = t("error"); });
})();
