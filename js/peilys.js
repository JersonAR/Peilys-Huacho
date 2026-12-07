/* Peily's Fuente de Soda · carta, "tu vaso" (pedido) y efectos del concepto "Se llena el vaso". */
(function () {
  "use strict";
  var C = window.PEILYS_CONFIG, CARTA = window.PEILYS_CARTA || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var soles = function (n) { return n.toFixed(2); };
  var wa = function (num, txt) { return "https://wa.me/" + num + "?text=" + encodeURIComponent(txt); };
  function el(tag, attrs, hijos) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (hijos || []).forEach(function (h) { if (h) e.appendChild(h); });
    return e;
  }

  /* Colores de sabor: solo para pintar el vaso (no son colores de marca). */
  var SABOR = {
    "Chicle": "#f59ac0", "Limón": "#b5d443", "Naranja": "#f5922a", "Piña": "#f5d24a", "Fresa": "#e5405a",
    "Frutos rojos": "#a8233f", "Maracuyá": "#f3b41b", "Chicha": "#6a2c63", "Hierba luisa": "#cbd98a",
    "Menta": "#7fd3b8", "Maracumango": "#f7a12f", "Piña colada": "#f3e6c0",
    "Mango": "#ffb000", "Cereza": "#d7263d", "Manzana verde": "#8cc63f",
    "Unicornio": "#d9a7f0", "Frutos del bosque": "#8e3b6e", "Café": "#8b5a3c", "Oreo": "#6b6158", "Chocolate": "#5c3622",
    "Arcoíris": "#ff8fb1", "Sandy": "#f4c27a", "Ocaso": "#f07a3a", "Súper Nova": "#8b5cf6"
  };
  var COLOR_CAT = {
    wings: "#e45f0a", nuggets: "#f4a546", broaster: "#c4621f", hamburguesas: "#8a4a24", "mini-burgers": "#a65a2a",
    tequenos: "#f2c14e", salchipapas: "#e8a33d", bandejas: "#d3540a", kids: "#f59ac0", "adicionales-comida": "#f6d5a6",
    "soda-artesanal": "#2d8e8c", sparkling: "#9fd8e6", malteadas: "#f3b6c8", mocktails: "#8b5cf6", bar: "#f4a546", bebidas: "#2d8e8c"
  };

  // Para que el mensaje se entienda solo: "Breakfast" → "Hamburguesa Breakfast"
  var PREFIJO = { hamburguesas: "Hamburguesa ", salchipapas: "Salchipapa " };

  /* ================= Tu vaso (estado del pedido) ================= */
  var CLAVE = "peilys-vaso-v1";
  var vaso = [];
  try { vaso = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { vaso = []; }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(vaso)); } catch (e) {} }
  function agregar(linea, boton) {
    var ya = vaso.filter(function (l) { return l.id === linea.id; })[0];
    if (ya) ya.cant += 1; else { linea.cant = 1; vaso.push(linea); }
    guardar(); pintarVaso();
    var v = $(".vasito"); v.classList.remove("brinca"); void v.offsetWidth; v.classList.add("brinca");
    if (boton) { boton.classList.remove("salpica"); void boton.offsetWidth; boton.classList.add("salpica"); }
    aviso("¡Al vaso! " + linea.nombre + (linea.detalle ? " · " + linea.detalle : ""));
  }
  function total() { return vaso.reduce(function (s, l) { return s + l.precio * l.cant; }, 0); }
  function cuenta() { return vaso.reduce(function (s, l) { return s + l.cant; }, 0); }

  var tAviso;
  function aviso(txt) {
    var t = $("[data-toast]"); t.textContent = txt; t.classList.add("ve");
    clearTimeout(tAviso); tAviso = setTimeout(function () { t.classList.remove("ve"); }, 2200);
  }

  function pintarVaso() {
    var n = cuenta(), tot = total();
    $("[data-cuenta]").textContent = n;
    $(".vasito").setAttribute("aria-label", "Ver tu pedido, " + n + (n === 1 ? " producto" : " productos"));
    // el vasito se llena con el total: crece rápido al principio y nunca rebalsa
    var nivel = tot > 0 ? 100 - Math.round(100 * tot / (tot + 45)) : 100;
    $(".vasito-nivel").style.setProperty("--nivel", nivel + "%");
    $("[data-total]").textContent = soles(tot);
    $("[data-vacio]").hidden = n > 0;
    $("[data-form]").hidden = n === 0;
    var ul = $("[data-lineas]"); ul.innerHTML = "";
    vaso.forEach(function (l, i) {
      var menos = el("button", { type: "button", "aria-label": "Quitar uno de " + l.nombre, text: "−" });
      var mas = el("button", { type: "button", "aria-label": "Agregar otro " + l.nombre, text: "+" });
      menos.onclick = function () { l.cant -= 1; if (l.cant < 1) vaso.splice(i, 1); guardar(); pintarVaso(); };
      mas.onclick = function () { l.cant += 1; guardar(); pintarVaso(); };
      var li = el("li", { "class": "linea" }, [
        el("span", { "class": "linea-color", style: "--c:" + l.color }),
        el("b", { text: l.nombre }),
        el("span", { "class": "linea-precio", text: "S/ " + soles(l.precio * l.cant) }),
        l.detalle ? el("small", { text: l.detalle + " · S/ " + soles(l.precio) + " c/u" }) : el("small", { text: "S/ " + soles(l.precio) + " c/u" }),
        el("span", { "class": "cantidad" }, [menos, el("output", { text: String(l.cant) }), mas])
      ]);
      ul.appendChild(li);
    });
    // capas de colores en el vaso grande del panel: cada producto aporta su color
    var g = $("[data-capas]"); g.innerHTML = "";
    var alto = 134, base = 145, llenado = tot > 0 ? alto * tot / (tot + 45) : 0, y = base;
    vaso.forEach(function (l) {
      var h = llenado * (l.precio * l.cant) / tot;
      y -= h;
      var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", "0"); r.setAttribute("width", "120"); r.setAttribute("y", y.toFixed(1)); r.setAttribute("height", (h + .5).toFixed(1));
      r.setAttribute("fill", l.color); g.appendChild(r);
    });
  }

  /* ================= Panel ================= */
  var panel = $("[data-panel]"), ultimoFoco = null;
  function abrirVaso() {
    ultimoFoco = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add("abierto"); $(".vaso-hoja").focus(); });
    document.body.style.overflow = "hidden";
  }
  function cerrarVaso() {
    panel.classList.remove("abierto");
    document.body.style.overflow = "";
    setTimeout(function () { panel.hidden = true; if (ultimoFoco) ultimoFoco.focus(); }, quieto ? 0 : 420);
  }
  $$("[data-abrir-vaso]").forEach(function (b) { b.addEventListener("click", abrirVaso); });
  $$("[data-cerrar-vaso]").forEach(function (b) { b.addEventListener("click", cerrarVaso); });
  document.addEventListener("keydown", function (e) {
    if (panel.hidden) return;
    if (e.key === "Escape") cerrarVaso();
    if (e.key === "Tab") { // mantener el foco dentro del panel
      var f = $$("button, input, textarea, [href]", $(".vaso-hoja")).filter(function (x) { return !x.closest("[hidden]") && !x.disabled; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ================= Grupos de opciones (botones tipo chip) ================= */
  // tipo "uno": una sola opción; "varios": hasta max opciones.
  function grupo(titulo, opciones, tipo, alCambiar, max) {
    var fs = el("fieldset", { "class": "opciones" }, [el("legend", { text: titulo })]);
    var elegidas = [];
    opciones.forEach(function (o) {
      var nombre = typeof o === "string" ? o : o.n;
      var b = el("button", { type: "button", "class": "op", "aria-pressed": "false" });
      var num = o.p != null && /^(\d+)\s+(.+)$/.exec(nombre);
      if (num) {
        fs.classList.add("opciones-tamano");
        b.appendChild(el("b", { "class": "op-num", text: num[1] }));
        b.appendChild(el("span", { "class": "op-u", text: " " + num[2] + " " }));
      } else b.textContent = nombre;
      if (o.p != null) b.appendChild(el("small", { text: "S/ " + o.p }));
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-disabled") === "true") return;
        if (tipo === "uno") {
          $$(".op", fs).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true"); elegidas = [o];
        } else {
          var i = elegidas.indexOf(o);
          if (i >= 0) { elegidas.splice(i, 1); b.setAttribute("aria-pressed", "false"); }
          else if (elegidas.length < max) { elegidas.push(o); b.setAttribute("aria-pressed", "true"); }
          $$(".op", fs).forEach(function (x) {
            x.setAttribute("aria-disabled", String(elegidas.length >= max && x.getAttribute("aria-pressed") !== "true"));
          });
        }
        alCambiar(elegidas);
      });
      fs.appendChild(b);
    });
    fs.reiniciar = function () {
      elegidas = [];
      $$(".op", fs).forEach(function (x) { x.setAttribute("aria-pressed", "false"); x.setAttribute("aria-disabled", "false"); });
      alCambiar(elegidas);
    };
    return fs;
  }
  var nombreDe = function (o) { return typeof o === "string" ? o : o.n; };

  /* ================= Carta ================= */
  function botonMas(etiqueta) { return el("button", { type: "button", "class": "mas", "aria-label": etiqueta, text: "+" }); }

  // Ficha con elecciones (tamaños, variantes, salsas, sabores, grupos de menú kids)
  function ficha(c) {
    var color = COLOR_CAT[c.id] || "#e45f0a";
    var f = el("article", { "class": "ficha" });
    var sel = {}, requeridos = [];
    var precioEl = el("span", { "class": "ficha-precio" });
    var avisoEl = el("p", { "class": "ficha-aviso", "aria-live": "polite" });
    var mas = botonMas("Agregar " + c.nombre + " al pedido");
    var grupos = [];
    function sumar(clave, titulo2, ops, tipo, max) {
      requeridos.push({ clave: clave, titulo: titulo2, max: max });
      var g = grupo(titulo2, ops, tipo || "uno", function (e) { sel[clave] = e; refrescar(); }, max);
      grupos.push(g); f.appendChild(g);
    }
    if (c.variantes) sumar("variante", "Tipo", c.variantes);
    if (c.tamanos) sumar("tamano", "Tamaño", c.tamanos);
    if (c.salsas) sumar("salsa", "Salsa", c.salsas);
    if (c.sabores) sumar("sabor", "Sabor", c.sabores);
    if (c.grupos) {
      sumar("plato", "Plato", c.grupos.platos);
      sumar("acomp", "Acompañamiento", c.grupos.acompanamientos);
      sumar("bebida", "Bebida", c.grupos.bebidas);
    }
    var extra = null;
    if (c.extra) {
      var lbl = el("label", { "class": "op-extra" });
      extra = el("input", { type: "checkbox" });
      lbl.appendChild(extra);
      lbl.appendChild(document.createTextNode(" " + c.extra.n + " (+S/ " + c.extra.p + ")"));
      var envoltura = el("p", { "class": "ficha-desc" }, [lbl]);
      f.appendChild(envoltura);
      if (c.extra.opciones) {
        var gExtra = grupo("Popping boba", c.extra.opciones, "uno", function (e) { sel.extraOp = e; refrescar(); });
        gExtra.hidden = true; f.appendChild(gExtra); grupos.push(gExtra);
        extra.addEventListener("change", function () { gExtra.hidden = !extra.checked; if (!extra.checked) gExtra.reiniciar(); refrescar(); });
      } else extra.addEventListener("change", refrescar);
    }
    f.appendChild(el("div", { "class": "ficha-fila" }, [precioEl, mas]));
    f.appendChild(avisoEl);

    function precio() {
      var p = c.p || 0;
      if (sel.tamano && sel.tamano[0]) p = sel.tamano[0].p;
      if (extra && extra.checked) p += c.extra.p;
      return p;
    }
    function falta() {
      var f2 = requeridos.filter(function (r) { return !(sel[r.clave] && sel[r.clave].length); }).map(function (r) { return r.titulo.toLowerCase(); });
      if (extra && extra.checked && c.extra.opciones && !(sel.extraOp && sel.extraOp.length)) f2.push("sabor de la boba");
      return f2;
    }
    function refrescar() {
      var desde = c.tamanos ? Math.min.apply(null, c.tamanos.map(function (t) { return t.p; })) : null;
      precioEl.textContent = (c.tamanos && !(sel.tamano && sel.tamano.length) ? "desde S/ " + desde : "S/ " + precio());
      var fl = falta();
      mas.disabled = fl.length > 0;
      avisoEl.textContent = fl.length ? "Falta elegir: " + fl.join(", ") : "";
    }
    mas.addEventListener("click", function () {
      if (falta().length) return;
      var partes = [];
      ["tamano", "salsa", "sabor", "plato", "acomp", "bebida"].forEach(function (k) { if (sel[k] && sel[k][0]) partes.push(nombreDe(sel[k][0])); });
      if (extra && extra.checked) partes.push(c.extra.opciones ? "popping boba " + nombreDe(sel.extraOp[0]) : c.extra.n.replace(/^Agrega una? /i, "+ "));
      var nombre = c.variantes ? nombreDe(sel.variante[0]) : c.nombre.split(" — ")[0];
      nombre = ({ kids: "Menú Kids", malteadas: "Malteada", mocktails: "Mocktail", sparkling: "Sparkling" })[c.id] || nombre;
      if (c.id === "soda-artesanal" && extra && extra.checked) nombre = "Bubble soda";
      var colorL = (sel.sabor && SABOR[nombreDe(sel.sabor[0])]) || color;
      agregar({ id: c.id + "|" + partes.join("|"), nombre: nombre, detalle: partes.join(" · "), precio: precio(), color: colorL }, mas);
      grupos.forEach(function (g) { g.reiniciar(); });
      if (extra) { extra.checked = false; extra.dispatchEvent(new Event("change")); }
    });
    refrescar();
    return f;
  }

  // Lista de platos con precio propio (hamburguesas, salchipapas, bandejas, bar, bebidas…)
  function lista(c) {
    var color = COLOR_CAT[c.id] || "#e45f0a";
    var ul = el("ul", { "class": "lista" });
    c.items.forEach(function (it) {
      var li = el("li", { "class": "fila" });
      var mas = botonMas("Agregar " + it.n + " al pedido");
      li.appendChild(el("h4", { text: it.n }));
      li.appendChild(el("span", { "class": "ficha-precio", text: "S/ " + it.p }));
      li.appendChild(mas);
      if (it.d) li.appendChild(el("p", { text: it.d }));
      var elegidas = [];
      var aviso2 = null;
      if (it.opciones) {
        var max = it.elegir || 1;
        var g = grupo(it.elegir ? "Elige " + it.elegir : "Sabor", it.opciones, it.elegir ? "varios" : "uno", function (e) { elegidas = e; estado(); }, max);
        li.appendChild(g);
        aviso2 = el("p", { "class": "ficha-aviso", "aria-live": "polite" });
        li.appendChild(aviso2);
      }
      function estado() {
        if (!it.opciones) return;
        var need = it.elegir || 1;
        mas.disabled = elegidas.length !== need;
        aviso2.textContent = elegidas.length === need ? "" : (it.elegir ? "Elige " + (need - elegidas.length) + " más" : "Elige un sabor");
      }
      estado();
      mas.addEventListener("click", function () {
        if (mas.disabled) return;
        var detalle = elegidas.map(nombreDe).join(" + ");
        var pre = PREFIJO[c.id] || "", nombre = it.n;
        if (pre && !/salchi|papa|burger/i.test(it.n)) nombre = pre + it.n;
        agregar({ id: c.id + "|" + it.n + "|" + detalle, nombre: nombre, detalle: detalle, precio: it.p, color: color }, mas);
        if (g) g.reiniciar();
      });
      ul.appendChild(li);
    });
    return ul;
  }

  var FOTO_CAT = {
    hamburguesas: ["hamburguesa.webp", 900, 754, "Hamburguesa de Peily's con tocino y queso"],
    malteadas: ["malteadas-2x1.webp", 800, 911, "Dos malteadas de fresa con crema"],
    mocktails: ["super-nova.webp", 800, 1279, "Mocktail Súper Nova morado"]
  };
  function pintarCarta() {
    var cuerpo = $("[data-carta]"), nav = $("[data-carta-nav]");
    if (!cuerpo) return;
    CARTA.forEach(function (c, i) {
      var corto = c.nombre.split(" — ")[0];
      var tono = c.adultos ? "tinta" : (i % 2 ? "naranja" : "turquesa");
      var sec = el("section", { "class": "categoria", "data-tono": tono, id: "cat-" + c.id, "aria-labelledby": "t-" + c.id });
      var cab = el("div", { "class": "cat-cabeza" }, [el("h3", { id: "t-" + c.id, text: corto })]);
      // Precio en círculo, como en la carta impresa
      var sello = c.p ? ["", "S/ " + c.p] : (c.tamanos ? ["desde", "S/ " + Math.min.apply(null, c.tamanos.map(function (t) { return t.p; }))] : null);
      if (sello) {
        var se = el("p", { "class": "cat-sello" });
        if (sello[0]) se.appendChild(el("small", { text: sello[0] }));
        se.appendChild(el("b", { text: sello[1] }));
        cab.appendChild(se);
      }
      var foto = FOTO_CAT[c.id];
      if (foto) {
        sec.classList.add("con-foto");
        cab.appendChild(el("figure", { "class": "cat-foto" }, [el("img", { src: "img/" + foto[0], width: foto[1], height: foto[2], alt: foto[3], loading: "lazy" })]));
      }
      var notas = [];
      if (c.nombre.indexOf(" — ") > 0) notas.push(c.nombre.split(" — ")[1].replace(/^./, function (x) { return x.toUpperCase(); }) + ".");
      if (c.nota) notas.push(c.nota);
      if (c.id === "malteadas") notas.push("Lunes y jueves 2x1. ¡El antojo se comparte!");
      if (c.id === "soda-artesanal") notas.push("12 sabores y bubble soda (+S/ 4). Se arma arriba, en la fuente.");
      if (notas.length) cab.appendChild(el("p", { text: notas.join(" ") }));
      if (c.adultos) cab.appendChild(el("p", { "class": "cat-adultos", text: "Solo para mayores de 18 años." }));
      sec.appendChild(cab);
      if (c.id === "soda-artesanal") {
        // la soda se arma en "la fuente"; aquí no se repiten los 12 sabores
        var ir = el("a", { "class": "btn btn-crema", href: "#fuente" }, [el("span", { text: "Armar mi soda" })]);
        sec.appendChild(el("p", { "class": "cat-ir" }, [ir]));
      }
      else if (c.items) sec.appendChild(lista(c));
      else sec.appendChild(el("div", { "class": "grilla grilla-una" }, [ficha(c)]));
      cuerpo.appendChild(sec);
      nav.appendChild(el("a", { href: "#cat-" + c.id, text: corto }));
    });
    // resalta la categoría que se está viendo
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          $$("a", nav).forEach(function (a) {
            var on = a.getAttribute("href") === "#" + e.target.id;
            a.classList.toggle("activa", on);
            if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: quieto ? "auto" : "smooth" });
          });
        });
      }, { rootMargin: "-40% 0px -55% 0px" });
      $$(".categoria", cuerpo).forEach(function (s) { io.observe(s); });
    }
  }

  /* ================= La fuente: vaso grande de soda ================= */
  function pintarFuente() {
    var soda = CARTA.filter(function (c) { return c.id === "soda-artesanal"; })[0];
    if (!soda || !$("[data-sabores]")) return;
    var sabor = null, boba = null;
    var liquido = $("[data-liquido]"), vasoSvg = $("[data-vaso-grande]"), etiqueta = $("[data-vaso-etiqueta]");
    var conBoba = $("[data-con-boba]"), cajaBobas = $("[data-bobas-opciones]"), btn = $("[data-agregar-soda]");
    $("[data-precio-soda]").textContent = soda.p;
    function chip(nombre, cont, alElegir) {
      var b = el("button", { type: "button", "class": "sabor", "aria-pressed": "false", style: "--c:" + (SABOR[nombre] || "#f4a546"), text: nombre });
      b.addEventListener("click", function () {
        $$(".sabor", cont).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true"); alElegir(nombre);
      });
      cont.appendChild(b);
    }
    soda.sabores.forEach(function (s) { chip(s, $("[data-sabores]"), function (n) { sabor = n; servir(); }); });
    // Cinta del inicio: los 12 sabores; al tocar uno, baja a la fuente y llena el vaso
    var pista = $("[data-cinta]");
    if (pista) {
      var fila = function (oculta) {
        var ul = el("ul", { "class": "cinta-fila" });
        if (oculta) ul.setAttribute("aria-hidden", "true");
        soda.sabores.forEach(function (n) {
          var a = el("a", { href: "#fuente", "class": "cinta-sabor", style: "--c:" + (SABOR[n] || "#f4a546") });
          a.innerHTML = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M4 4h16l-2 24a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" class="cs-liq"/><path d="M4 4h16l-2 24a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" class="cs-borde"/><path d="M15 0l-2 10" class="cs-cana"/></svg>';
          a.appendChild(document.createTextNode(n));
          if (oculta) a.tabIndex = -1;
          a.addEventListener("click", function () {
            var c = $$(".sabor", $("[data-sabores]")).filter(function (x) { return x.textContent === n; })[0];
            if (c) setTimeout(function () { c.click(); }, quieto ? 0 : 450);
          });
          var li = document.createElement("li"); li.appendChild(a); ul.appendChild(li);
        });
        return ul;
      };
      pista.appendChild(fila(false)); pista.appendChild(fila(true));
    }
    soda.extra.opciones.forEach(function (s) { chip(s, cajaBobas, function (n) { boba = n; servir(); }); });
    cajaBobas.dataset.activo = "false";
    conBoba.addEventListener("change", function () {
      cajaBobas.dataset.activo = String(conBoba.checked);
      if (!conBoba.checked) { boba = null; $$(".sabor", cajaBobas).forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); }
      servir();
    });
    // burbujas dentro del vaso
    var gb = $("[data-vaso-burbujas]");
    for (var i = 0; i < 9; i++) {
      var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", 60 + Math.random() * 110); c.setAttribute("cy", 290); c.setAttribute("r", 3 + Math.random() * 5);
      c.style.setProperty("--d", (2.2 + Math.random() * 2.5) + "s"); c.style.setProperty("--r", (-Math.random() * 4) + "s");
      gb.appendChild(c);
    }
    function servir() {
      var precio = soda.p + (conBoba.checked ? soda.extra.p : 0);
      vasoSvg.style.setProperty("--sabor", sabor ? SABOR[sabor] : "#f4a546");
      // el vaso se llena al elegir; queda a 3/4 como en la foto
      vasoSvg.style.setProperty("--nivel-vaso", sabor ? "92px" : "330px");
      etiqueta.textContent = sabor ? (conBoba.checked ? "Bubble soda de " : "Soda de ") + sabor.toLowerCase() : "Elige un sabor";
      pintarBobas(conBoba.checked && boba ? SABOR[boba] : null);
      $("[data-total-soda]").textContent = soles(precio);
      $("[data-resumen-soda]").textContent = conBoba.checked ? "Bubble soda" : "Soda artesanal";
      var falta = !sabor ? "Elige un sabor" : (conBoba.checked && !boba ? "Elige la boba" : null);
      btn.disabled = !!falta;
      btn.firstElementChild.textContent = falta || "Echarla a mi vaso";
    }
    function pintarBobas(color) {
      var g = $("[data-bobas]"); g.innerHTML = "";
      if (!color) return;
      for (var i = 0; i < 16; i++) {
        var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", 55 + (i % 8) * 16 + (i > 7 ? 8 : 0)); c.setAttribute("cy", 285 - (i > 7 ? 14 : 0)); c.setAttribute("r", 8);
        c.setAttribute("fill", color); c.setAttribute("stroke", "rgba(0,0,0,.25)"); c.setAttribute("stroke-width", "1.5");
        c.style.transform = "translateY(-220px)"; c.style.opacity = "0";
        g.appendChild(c);
        (function (cc, k) { setTimeout(function () { cc.style.transform = ""; cc.style.opacity = "1"; }, quieto ? 0 : 30 + k * 35); })(c, i);
      }
    }
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      var b = conBoba.checked;
      agregar({
        id: "soda-artesanal|" + sabor + (b ? "|boba " + boba : ""),
        nombre: b ? "Bubble soda" : "Soda artesanal",
        detalle: sabor + (b ? " · popping boba " + boba : ""),
        precio: soda.p + (b ? soda.extra.p : 0),
        color: SABOR[sabor]
      }, btn);
    });
    servir();
  }

  /* ================= Enviar pedido ================= */
  var form = $("[data-form]");
  $$("input[name=modo]", form).forEach(function (r) {
    r.addEventListener("change", function () {
      var del = form.modo.value === "Delivery";
      $$("[data-solo-delivery]", form).forEach(function (x) { x.hidden = !del; });
      form.direccion.required = del;
    });
  });
  function mensaje(d) {
    var l = ["Hola Peily's 🧡🩵 quiero hacer este pedido:", ""];
    vaso.forEach(function (x) {
      l.push("• " + x.cant + " × " + x.nombre + (x.detalle ? " (" + x.detalle + ")" : "") + " — S/ " + soles(x.precio * x.cant));
    });
    l.push("", "Total de productos: S/ " + soles(total()));
    l.push("Modalidad: " + d.modo);
    l.push("Nombre: " + d.nombre);
    if (d.modo === "Delivery") {
      l.push("Dirección: " + d.direccion);
      if (d.referencia) l.push("Referencia: " + d.referencia);
    }
    if (d.nota) l.push("Nota: " + d.nota);
    l.push("", d.modo === "Delivery" ? "Quedo atento a la confirmación y al costo del delivery." : "Quedo atento a la confirmación.");
    return l.join("\n");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("[data-error]"); err.textContent = "";
    $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var d = {
      modo: form.modo.value, nombre: form.nombre.value.trim(), direccion: form.direccion.value.trim(),
      referencia: form.referencia.value.trim(), nota: form.nota.value.trim()
    };
    var problema = null, campo = null;
    if (!vaso.length) problema = "Tu vaso está vacío.";
    else if (!d.modo) { problema = "Elige si es recojo, delivery o en el local."; campo = form.querySelector("input[name=modo]"); }
    else if (!d.nombre) { problema = "Escribe tu nombre."; campo = form.nombre; }
    else if (d.modo === "Delivery" && !d.direccion) { problema = "Escribe la dirección de entrega."; campo = form.direccion; }
    if (problema) {
      err.textContent = problema;
      if (campo) { if (campo.type !== "radio") campo.setAttribute("aria-invalid", "true"); campo.focus(); }
      return;
    }
    var txt = mensaje(d);
    window.__peilysUltimoMensaje = txt; // para pruebas
    if (C.demo) { aviso("Modo prueba: mensaje armado, no se abrió WhatsApp."); return; }
    window.open(wa(C.whatsapp, txt), "_blank", "noopener");
  });

  /* ================= Preguntas rápidas por WhatsApp ================= */
  var preguntas = {
    hola: "Hola Peily's 🧡🩵 tengo una consulta:",
    navidad: "Hola Peily's 🧡🩵 ¿cuánto cuestan las malteadas navideñas (Hombre de Nieve, Grinch y Chocolate Crackle)?",
    crackle: "Hola Peily's 🧡🩵 ¿todavía tienen el Chocolate Crackle? ¿Cuánto cuesta?"
  };
  $$("[data-preguntar]").forEach(function (a) {
    a.href = wa(C.whatsapp, preguntas[a.dataset.preguntar]); a.target = "_blank"; a.rel = "noopener";
  });

  /* ================= Datos del local ================= */
  function horaLima() {
    var d = new Date(), utc = d.getTime() + d.getTimezoneOffset() * 60000;
    var l = new Date(utc - 5 * 3600000);
    return l.getHours() + l.getMinutes() / 60;
  }
  function estado() {
    var h = horaLima(), abierto = h >= C.abre && h < C.cierra;
    var corto = $("[data-estado]"), largo = $("[data-estado-largo]");
    var txt = abierto ? "Abierto ahora · hasta las 11 p. m." : (h < C.abre ? "Hoy abrimos a las 4 p. m." : "Ya cerramos · mañana desde las 4 p. m.");
    if (corto) { corto.textContent = txt; corto.classList.toggle("abierto", abierto); }
    if (largo) largo.textContent = txt;
  }
  estado(); setInterval(estado, 60000);
  if (C.telefono) {
    var fila = $("[data-fila-telefono]"), a = $("[data-telefono]");
    fila.hidden = false; a.textContent = C.telefono; a.href = "tel:+51" + C.telefono.replace(/\D/g, "");
  }
  var cajaMapa = $("[data-mapa-caja]");
  $("[data-cargar-mapa]").addEventListener("click", function () {
    cajaMapa.innerHTML = "";
    cajaMapa.appendChild(el("iframe", { src: C.mapaEmbed, title: "Mapa: Peily's en Av. 2 de Mayo 127, Huacho", loading: "lazy", referrerpolicy: "no-referrer-when-downgrade" }));
  });

  /* ================= Vendedor (Jerson) ================= */
  var V = C.vendedor;
  if (V && V.mostrar) {
    var msgV = "Hola " + V.nombre + ", vi la web de Peily's (" + V.webUrl + ") y me interesa tenerla para mi negocio.";
    $$("[data-dueno], [data-dueno-flotante]").forEach(function (a) { a.href = wa(V.whatsapp, msgV); });
    var flot = $("[data-dueno-flotante]");
    flot.hidden = false; $("[data-credito]").hidden = false;
    // aparece al pasar el inicio, para no tapar los botones principales
    window.addEventListener("scroll", function () { flot.classList.toggle("ve", window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 700); }, { passive: true });
  }

  /* ================= Movimiento: logo que se arma, olas que suben, burbujas ================= */
  var caja = $("[data-logo-hero]");
  if (caja && !quieto) {
    caja.classList.add("armando");
    setTimeout(function () { caja.classList.remove("armando"); caja.classList.add("listo"); }, 1800);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add(e.target.classList.contains("foto") ? "ve" : "sube"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    $$(".seccion-ola, .foto").forEach(function (x) { io.observe(x); });
  } else $$(".seccion-ola, .foto").forEach(function (x) { x.classList.add("sube", "ve"); });

  pintarCarta();
  pintarFuente();
  pintarVaso();
})();
