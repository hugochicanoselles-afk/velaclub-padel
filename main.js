/* =========================================================
   VELA CLUB · comportamiento de la web (landing)
   Proyecto académico: tienda simulada, no se cobra nada.
   ========================================================= */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Altura del aviso académico */
  var aviso = $("#aviso");
  function medirAviso() { if (aviso) document.documentElement.style.setProperty("--aviso-h", aviso.offsetHeight + "px"); }
  medirAviso(); window.addEventListener("resize", medirAviso);

  /* Navegación y barra fija */
  var nav = $("#nav"), hero = $("#inicio"), barra = $("#barra"), cierre = $(".cierre");
  function alScroll() {
    var y = window.scrollY, lim = hero ? hero.offsetHeight - 120 : 200;
    nav.classList.toggle("is-solida", y > lim);
    if (barra) {
      var finCerca = cierre && cierre.getBoundingClientRect().top < window.innerHeight;
      barra.classList.toggle("is-visible", y > lim && !finCerca);
    }
  }
  alScroll(); window.addEventListener("scroll", alScroll, { passive: true });

  /* HERO: vídeo por fases con fundido. Siempre en silencio y con botón de pausa. */
  var CLIPS = [
    { nombre: "El mar", frase: "De aquí venimos.", start: 0,
      src: "https://videos.pexels.com/video-files/28620123/12434930_1280_720_60fps.mp4",
      poster: "https://images.pexels.com/videos/28620123/pexels-photo-28620123.jpeg?auto=compress&cs=tinysrgb&w=1280" },
    { nombre: "El vino", frase: "El partido no acaba en la pista.", start: 0.4,
      src: "https://videos.pexels.com/video-files/19826636/19826636-hd_1280_720_24fps.mp4",
      poster: "https://images.pexels.com/videos/19826636/alcohol-alcoholic-calyx-drink-19826636.jpeg?auto=compress&cs=tinysrgb&w=1280" },
    { nombre: "Las tapas", frase: "Ni la sobremesa.", start: 1,
      src: "https://videos.pexels.com/video-files/37326564/15810048_1280_720_30fps.mp4",
      poster: "https://images.pexels.com/videos/37326564/pexels-photo-37326564.jpeg?auto=compress&cs=tinysrgb&w=1280" },
    { nombre: "El pádel", frase: "Y se juega con la cabeza.", start: 0,
      src: "https://videos.pexels.com/video-files/33444758/14232217_1280_720_30fps.mp4",
      poster: "https://images.pexels.com/videos/33444758/pexels-photo-33444758.jpeg?auto=compress&cs=tinysrgb&w=1280" }
  ];
  var FASE_MS = 5200;
  var vA = $("#vidA"), vB = $("#vidB"), btnPausa = $("#pausa");
  var faseBox = $(".hero__fase"), faseNum = $("#faseNum"), faseNombre = $("#faseNombre"), faseFrase = $("#faseFrase");
  var barras = $$(".hero__barras i");
  var actual = 0, activo = vA, inactivo = vB, temporizador = null, inicioFase = 0, restante = FASE_MS, pausado = false;
  hero.style.setProperty("--fase-ms", FASE_MS + "ms");

  function cargar(v, c) { v.poster = c.poster; if (v.getAttribute("src") !== c.src) { v.src = c.src; v.load(); } }
  function reproducir(v, c) {
    try { if (v.readyState >= 1 && c.start) v.currentTime = c.start; } catch (e) {}
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function pintar(i) {
    faseBox.classList.add("is-cambiando");
    setTimeout(function () {
      faseNum.textContent = "0" + (i + 1); faseNombre.textContent = CLIPS[i].nombre; faseFrase.textContent = CLIPS[i].frase;
      faseBox.classList.remove("is-cambiando");
    }, 300);
    barras.forEach(function (b, k) { b.classList.remove("is-activa"); b.classList.toggle("is-hecha", k < i); void b.offsetWidth; });
    barras[i].classList.add("is-activa");
  }
  function programar(ms) { clearTimeout(temporizador); inicioFase = Date.now(); restante = ms; temporizador = setTimeout(siguiente, ms); }
  function siguiente() {
    var n = (actual + 1) % CLIPS.length, entra = inactivo, sale = activo;
    cargar(entra, CLIPS[n]); reproducir(entra, CLIPS[n]);
    entra.classList.add("is-activo"); sale.classList.remove("is-activo");
    activo = entra; inactivo = sale; actual = n; pintar(n); programar(FASE_MS);
    setTimeout(function () { sale.pause(); cargar(sale, CLIPS[(actual + 1) % CLIPS.length]); }, 1600);
  }
  function arrancar() { pausado = false; hero.classList.remove("is-pausado"); reproducir(activo, CLIPS[actual]); programar(restante);
    btnPausa.setAttribute("aria-pressed", "false"); btnPausa.setAttribute("aria-label", "Pausar el vídeo"); }
  function parar() { pausado = true; hero.classList.add("is-pausado"); clearTimeout(temporizador);
    restante = Math.max(600, restante - (Date.now() - inicioFase)); activo.pause();
    btnPausa.setAttribute("aria-pressed", "true"); btnPausa.setAttribute("aria-label", "Reproducir el vídeo"); }
  if (vA && vB) {
    [vA, vB].forEach(function (v) { v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true; });
    cargar(vA, CLIPS[0]); cargar(vB, CLIPS[1]); pintar(0); arrancar();
    btnPausa.addEventListener("click", function () { pausado ? arrancar() : parar(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !pausado) activo.pause(); else if (!document.hidden && !pausado) reproducir(activo, { start: 0 });
    });
  }

  /* Aparición suave al hacer scroll */
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".historia__capitulos li, .pala__texto, .incluye__lista li, .pasos li, .bote__texto, .riesgo__grid>div, .club__texto").forEach(function (el) { el.setAttribute("data-reveal", ""); });
  var rev = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reducido) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (el, i) { el.style.transitionDelay = ((i % 3) * 0.08) + "s"; io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("is-visible"); });

  /* Edición 001: rejilla de números */
  var RESERVADOS = [1, 7, 10, 12, 23, 31, 33, 44, 50, 58, 66, 77, 88, 99, 100]; // demostración
  var rejilla = $("#rejilla"), tres = function (n) { return ("00" + n).slice(-3); };
  if (rejilla) {
    var frag = document.createDocumentFragment();
    for (var n = 1; n <= 100; n++) {
      var b = document.createElement("button"), res = RESERVADOS.indexOf(n) !== -1;
      b.type = "button"; b.className = "num" + (res ? " is-reservado" : ""); b.textContent = tres(n); b.dataset.numero = tres(n);
      b.setAttribute("aria-label", "Número " + tres(n) + (res ? ", reservado (demo)" : ", libre"));
      if (res) b.dataset.reservado = "1";
      frag.appendChild(b);
    }
    rejilla.appendChild(frag);
    $("#libres").textContent = 100 - RESERVADOS.length;
    rejilla.addEventListener("click", function (e) {
      var btn = e.target.closest(".num"); if (!btn) return;
      if (btn.dataset.reservado) abrir(contenidoReservado(btn.dataset.numero)); else abrir(contenidoSim("reserva", { numero: btn.dataset.numero }));
    });
  }

  /* ---------- Modal ---------- */
  var modal = $("#modal"), cuerpo = $("#modalCuerpo");
  var soportaDialog = modal && typeof modal.showModal === "function";

  function abrir(html) {
    cuerpo.innerHTML = html;
    if (soportaDialog) { if (!modal.open) modal.showModal(); }
    else { modal.setAttribute("open", ""); }
    var ok = $("[data-cerrar]", cuerpo);
    if (ok) ok.addEventListener("click", cerrar);
  }
  function cerrar() {
    if (soportaDialog) modal.close(); else modal.removeAttribute("open");
  }
  $("#modalCerrar").addEventListener("click", cerrar);
  modal.addEventListener("click", function (e) { if (e.target === modal) cerrar(); });

  var AVISO_SIM =
    '<div class="modal__sim"><p><strong>Simulación.</strong> VELA CLUB es un proyecto académico de Simulación Empresarial. ' +
    'Esta tienda no vende ni cobra nada y no te pedimos ningún dato.</p></div>';

  var BOTON_OK = '<button class="boton boton--verde" type="button" data-cerrar>Entendido</button>';

  function filasLegalesPala() {
    return '<tr><th scope="row">Envío</th><td>Incluido</td></tr>' +
      '<tr><th scope="row">Desistimiento</th><td>14 días naturales desde la entrega, sin explicaciones</td></tr>' +
      '<tr><th scope="row">Garantía</th><td>3 años (garantía legal)</td></tr>' +
      '<tr><th scope="row">Club VELA</th><td>Incluido gratis</td></tr>';
  }

  function contenidoSim(tipo, datos) {
    datos = datos || {};
    switch (tipo) {
      case "pala":
        return '<h2 id="modalTitulo">Así sería <em>tu compra</em></h2>' + AVISO_SIM +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Producto</th><td>Pala VELA Control · edición 001 · número a elegir</td></tr>' +
          '<tr><th scope="row">Precio</th><td>350 € (IVA incluido)</td></tr>' +
          filasLegalesPala() +
          '<tr class="total"><th scope="row">Total</th><td>350 €</td></tr>' +
          '</tbody></table>' +
          '<h3>El proceso real</h3><ol>' +
          '<li>Eliges tu número libre en la rejilla de la edición.</li>' +
          '<li>Pagas en una pasarela de pago segura (aquí no existe).</li>' +
          '<li>Recibes la pala en su caja verde con tu número, el grip de recambio, la muñequera y la nota escrita a mano.</li>' +
          '<li>Si no te convence, tienes 14 días para devolverla.</li></ol>' + BOTON_OK;

      case "reserva":
        var num = datos.numero ? "n.º " + datos.numero + "/100" : "el número que elijas";
        return '<h2 id="modalTitulo">Reserva ' + (datos.numero ? 'del <em>' + datos.numero + '</em>' : '<em>con señal</em>') + '</h2>' + AVISO_SIM +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Producto</th><td>Pala VELA Control · ' + num + '</td></tr>' +
          '<tr><th scope="row">Precio</th><td>350 € (IVA incluido)</td></tr>' +
          '<tr><th scope="row">Señal de preventa</th><td>50 € a cuenta del precio, para reservar tu número</td></tr>' +
          filasLegalesPala() +
          '<tr class="total"><th scope="row">Hoy pagarías</th><td>50 € de señal</td></tr>' +
          '</tbody></table>' +
          '<p style="margin-top:1rem">En la tienda real, la preventa empieza en febrero de 2027, antes de la apertura del 1 de marzo. La edición no se reedita.</p>' +
          (datos.numero ? '<div class="modal__botones"><button class="boton boton--oro" type="button" data-add="pala" data-numero="' + datos.numero + '">Añadir el ' + datos.numero + ' a la cesta</button> ' + BOTON_OK + '</div>' : BOTON_OK);

      case "ropa":
        var precio = parseFloat(datos.precio || "0");
        var envio = precio >= 100 ? 0 : 5.95;
        var eur = function (x) { return x.toFixed(2).replace(".", ",").replace(",00", "") + " €"; };
        return '<h2 id="modalTitulo">' + (datos.prenda || "Prenda") + ' <em>a la cesta</em></h2>' + AVISO_SIM +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Prenda</th><td>' + (datos.prenda || "") + ' · colección de primavera · tallas S a XL, hombre y mujer</td></tr>' +
          '<tr><th scope="row">Precio</th><td>' + eur(precio) + ' (IVA incluido)</td></tr>' +
          '<tr><th scope="row">Envío</th><td>' + (envio ? "5,95 € (gratis desde 100 €)" : "Gratis") + '</td></tr>' +
          '<tr><th scope="row">Cambio de talla</th><td>Gratis</td></tr>' +
          '<tr><th scope="row">Desistimiento</th><td>14 días naturales desde la entrega, sin explicaciones</td></tr>' +
          '<tr class="total"><th scope="row">Total</th><td>' + eur(precio + envio) + '</td></tr>' +
          '</tbody></table>' +
          '<p style="margin-top:1rem">Con otra prenda superarías los 100 € y el envío sería gratis.</p>' + BOTON_OK;

      case "bote":
        return '<h2 id="modalTitulo">Bote <em>VELA</em></h2>' + AVISO_SIM +
          '<p>El bote de tres pelotas con nuestra marca y tu nombre está en preparación. En la tienda real te avisaríamos por correo cuando salga, solo si nos das permiso.</p>' +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Contenido</th><td>3 pelotas de pádel</td></tr>' +
          '<tr><th scope="row">Personalización</th><td>Tu nombre y tu número de socio en la etiqueta</td></tr>' +
          '<tr><th scope="row">Precio</th><td>Pendiente del presupuesto del fabricante</td></tr>' +
          '</tbody></table>' + BOTON_OK;

      case "prueba":
        return '<h2 id="modalTitulo">Pala de <em>prueba</em></h2>' + AVISO_SIM +
          '<p>En el proyecto real tenemos palas de prueba en tres clubes de Madrid. Pedirías una por WhatsApp, teléfono o correo y la probarías en un partido antes de decidir.</p>' +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Dónde</th><td>Tres clubes de Madrid</td></tr>' +
          '<tr><th scope="row">Contacto</th><td>hola@velapadelclub.es · WhatsApp y teléfono [pendiente], de lunes a viernes de 10:00 a 14:00</td></tr>' +
          '</tbody></table>' + BOTON_OK;

      case "factura":
        return '<h2 id="modalTitulo">Factura del pedido <em>1027</em></h2>' + AVISO_SIM +
          '<table class="resumen"><tbody>' +
          '<tr><th scope="row">Cliente</th><td>José (usuario de demostración)</td></tr>' +
          '<tr><th scope="row">Producto</th><td>Pala VELA Control n.º 007/100</td></tr>' +
          '<tr><th scope="row">Envío</th><td>Incluido</td></tr>' +
          '<tr><th scope="row">Garantía</th><td>Hasta el 15/03/2030</td></tr>' +
          '<tr class="total"><th scope="row">Total (IVA incluido)</th><td>350 €</td></tr>' +
          '</tbody></table><p style="margin-top:1rem">Es una factura de ejemplo: no corresponde a ninguna venta.</p>' + BOTON_OK;

      case "evento":
        return '<h2 id="modalTitulo">Clase con <em>entrenador</em></h2>' + AVISO_SIM +
          '<p>Abril de 2027 (previsto). En el área real, los socios se apuntarían desde aquí y recibirían la confirmación por correo.</p>' + BOTON_OK;

      case "devolucion":
        return '<h2 id="modalTitulo">Devolver <em>o cambiar</em></h2>' + AVISO_SIM +
          '<ul><li>Devolución en 14 días naturales desde la entrega, sin explicaciones.</li>' +
          '<li>Se pediría en hola@velapadelclub.es; respondemos en menos de 24 horas laborables.</li></ul>' + BOTON_OK;
    }
    return AVISO_SIM + BOTON_OK;
  }

  function contenidoReservado(numero) {
    return '<h2 id="modalTitulo">El <em>' + numero + '</em> está reservado</h2>' + AVISO_SIM +
      '<p>Este número aparece reservado solo como demostración. En la tienda real, cada número lo puede tener una sola persona: elige otro número libre de la rejilla.</p>' + BOTON_OK;
  }

  $$("[data-sim]").forEach(function (b) {
    b.addEventListener("click", function () {
      abrir(contenidoSim(b.dataset.sim, { prenda: b.dataset.prenda, precio: b.dataset.precio }));
    });
  });

  /* ---------- Cesta (simulada: se guarda solo en este navegador) ---------- */
  var PRECIO = 350, SENAL = 50, MAX = 4, CLAVE = "velaCesta";
  var cesta = [];
  try { cesta = JSON.parse(localStorage.getItem(CLAVE) || "[]"); } catch (e) { cesta = []; }
  if (!Array.isArray(cesta)) cesta = [];
  var dlgCesta = $("#cesta"), lista = $("#cestaLista"), cuenta = $("#cuenta");
  var eur2 = function (x) { return x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; };
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(cesta)); } catch (e) {} }
  function enCesta(t) { return cesta.some(function (i) { return i.numero === t; }); }
  function libres(propio) {
    var r = [];
    for (var n = 1; n <= 100; n++) {
      var t = tres(n);
      if (RESERVADOS.indexOf(n) !== -1) continue;
      if (t !== propio && enCesta(t)) continue;
      r.push(t);
    }
    return r;
  }
  function pintarCesta() {
    var n = cesta.length;
    cuenta.textContent = n; cuenta.hidden = !n;
    $("#abrirCesta").setAttribute("aria-label", "Abrir la cesta (" + n + (n === 1 ? " producto)" : " productos)"));
    $("#cestaVacia").hidden = !!n; $("#cestaPie").hidden = !n;
    lista.innerHTML = cesta.map(function (it, i) {
      var opts = '<option value="">Elige tu número</option>' + libres(it.numero).map(function (t) {
        return '<option' + (t === it.numero ? ' selected' : '') + '>' + t + '</option>';
      }).join("");
      return '<li class="item"><img src="img/pala-3d-frente.png?v=1" alt="">' +
        '<div><p class="item__tit">Pala VELA Control</p><p class="item__sub">Edición 001 · ' + (it.numero ? 'n.º ' + it.numero + '/100' : 'sin número todavía') + '</p>' +
        '<label><span class="sr">Número de la pala</span><select data-i="' + i + '">' + opts + '</select></label></div>' +
        '<div><p class="item__precio">350 €</p><button class="item__quitar" type="button" data-quitar="' + i + '">Quitar</button></div></li>';
    }).join("");
    var total = n * PRECIO, base = total / 1.21;
    $("#cestaTotales").innerHTML =
      '<dt>Subtotal (' + n + (n === 1 ? ' pala' : ' palas') + ')</dt><dd>' + eur2(total) + '</dd>' +
      '<dt>Envío a la península</dt><dd>Gratis</dd>' +
      '<dt>IVA incluido (21 %)</dt><dd>' + eur2(total - base) + '</dd>' +
      '<dt class="t-total">Total</dt><dd class="t-total">' + eur2(total) + '</dd>' +
      '<dt class="t-hoy">Hoy, señal de preventa</dt><dd class="t-hoy">' + eur2(n * SENAL) + '</dd>' +
      '<dt>Al enviarte ' + (n === 1 ? 'la pala' : 'las palas') + '</dt><dd>' + eur2(n * (PRECIO - SENAL)) + '</dd>';
    var falta = cesta.some(function (i) { return !i.numero; }), pagar = $("#cestaPagar");
    pagar.disabled = falta; pagar.textContent = falta ? "Elige el número de cada pala" : "Reservar con señal";
    $$(".num").forEach(function (b) {
      var en = enCesta(b.dataset.numero);
      b.classList.toggle("is-cesta", en);
      if (!b.dataset.reservado) b.setAttribute("aria-label", "Número " + b.dataset.numero + (en ? ", en tu cesta" : ", libre"));
    });
  }
  function abrirCesta() {
    pintarCesta();
    if (typeof dlgCesta.showModal === "function") { if (!dlgCesta.open) dlgCesta.showModal(); }
    else dlgCesta.setAttribute("open", "");
  }
  function cerrarCesta() {
    if (dlgCesta.open && typeof dlgCesta.close === "function") dlgCesta.close(); else dlgCesta.removeAttribute("open");
  }
  function anadir(numero) {
    if (modal.open || modal.hasAttribute("open")) cerrar();
    if (numero && enCesta(numero)) { abrirCesta(); return; }
    if (cesta.length >= MAX) { abrirCesta(); return; }
    cesta.push({ numero: numero || null }); guardar(); pintarCesta();
    cuenta.classList.remove("is-salto"); void cuenta.offsetWidth; cuenta.classList.add("is-salto");
    abrirCesta();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-add]");
    if (a) { anadir(a.dataset.numero || null); return; }
    if (e.target.closest("[data-cerrar-cesta]")) { cerrarCesta(); return; }
    var q = e.target.closest("[data-quitar]");
    if (q) { cesta.splice(+q.dataset.quitar, 1); guardar(); pintarCesta(); }
  });
  dlgCesta.addEventListener("click", function (e) { if (e.target === dlgCesta) cerrarCesta(); });
  lista.addEventListener("change", function (e) {
    var s = e.target.closest("select"); if (!s) return;
    cesta[+s.dataset.i].numero = s.value || null; guardar(); pintarCesta();
  });
  $("#abrirCesta").addEventListener("click", abrirCesta);
  $("#cestaPagar").addEventListener("click", function () {
    var n = cesta.length, nums = cesta.map(function (i) { return "n.º " + i.numero; }).join(", ");
    cerrarCesta();
    abrir('<h2 id="modalTitulo">Reserva <em>simulada</em></h2>' + AVISO_SIM +
      '<table class="resumen"><tbody>' +
      '<tr><th scope="row">' + (n === 1 ? 'Pala' : 'Palas') + '</th><td>Pala VELA Control · edición 001 · ' + nums + '</td></tr>' +
      '<tr><th scope="row">Total</th><td>' + eur2(n * PRECIO) + ' (IVA incluido, envío gratis)</td></tr>' +
      '<tr><th scope="row">Hoy pagarías</th><td>' + eur2(n * SENAL) + ' de señal</td></tr>' +
      '<tr class="total"><th scope="row">Al enviarte ' + (n === 1 ? 'la pala' : 'las palas') + '</th><td>' + eur2(n * (PRECIO - SENAL)) + '</td></tr>' +
      '</tbody></table>' +
      '<h3>Lo que pasaría en la tienda real</h3><ol>' +
      '<li>Pagarías la señal en la pasarela segura de la tienda (aquí no existe).</li>' +
      '<li>Te llegaría la confirmación con tu número reservado.</li>' +
      '<li>La preventa empieza en febrero de 2027 y las palas salen desde el 1 de marzo.</li>' +
      '<li>Desde que la recibes, tienes 14 días para devolverla sin explicaciones.</li></ol>' + BOTON_OK);
  });
  pintarCesta();

  /* ---------- Vídeo-reseñas: solo se cargan y suenan cuando se ven ---------- */
  var vres = $$(".vres video");
  if ("IntersectionObserver" in window && vres.length) {
    var ioV = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.5 });
    vres.forEach(function (v) { ioV.observe(v); });
  }

  /* ---------- Textos legales ---------- */
  var LEGAL = {
    aviso: ['Aviso legal',
      '<p><strong>Titular:</strong> VELA CLUB, S.L. (NIF pendiente). Domicilio: C/ de Alcalá, 586, 28022 Madrid (vivero municipal de empresas de San Blas). Correo: hola@velapadelclub.es.</p>' +
      '<p><strong>Actividad:</strong> venta en línea de palas y accesorios de pádel, y organización del Club VELA.</p>' +
      '<p><strong>Naturaleza de esta web:</strong> es una simulación creada para la asignatura de Simulación Empresarial (2.º de Administración y Finanzas, IES San Isidro, grupo 11). No se ofrece ningún producto a la venta ni se realizan cobros.</p>' +
      '<p><strong>Propiedad intelectual:</strong> los textos, el logotipo y el diseño son del proyecto. Las fotos y vídeos de Pexels se usan con su licencia y se citan en «Créditos».</p>'],
    privacidad: ['Privacidad',
      '<p><strong>Esta web no recoge datos personales:</strong> no hay formularios, registro, inicio de sesión ni pagos. El área de cliente es una demostración con datos inventados.</p>' +
      '<p><strong>En la tienda real:</strong> el responsable sería VELA CLUB, S.L.; los datos se usarían para gestionar pedidos, envíos, garantías y el Club VELA, con base en el contrato de compra y, para las comunicaciones del Club, en tu consentimiento. Podrías ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a hola@velapadelclub.es, y reclamar ante la Agencia Española de Protección de Datos.</p>'],
    cookies: ['Cookies',
      '<p>Esta web no instala cookies propias, ni de analítica, ni de publicidad.</p>' +
      '<p>Para mostrarse, carga tipografías de Google Fonts y fotos y vídeos de Pexels. Al servirlos, esos proveedores reciben datos técnicos de la conexión (como la dirección IP), igual que ocurre al visitar cualquier página.</p>'],
    condiciones: ['Condiciones de venta',
      '<ul><li>Precios con IVA incluido.</li>' +
      '<li>Pala VELA Control: 350 €, envío incluido. Sin descuentos.</li>' +
      '<li>Ediciones numeradas de 100 unidades (001 a 100). La edición no se reedita.</li>' +
      '<li>Preventa: señal de 50 € a cuenta del precio para reservar tu número.</li>' +
      '<li>Desistimiento en 14 días naturales y garantía legal de 3 años.</li></ul>' +
      '<p>Recuerda: en esta simulación no se vende ni se cobra nada.</p>'],
    desistimiento: ['Derecho de desistimiento',
      '<p>Tienes <strong>14 días naturales</strong> desde que recibes el pedido para desistir de la compra, sin dar explicaciones.</p>' +
      '<p>Basta con comunicarlo a hola@velapadelclub.es. Te devolveríamos el importe pagado en un plazo máximo de 14 días naturales desde tu aviso, como marca la ley.</p>'],
    garantia: ['Garantía',
      '<p>Todos nuestros productos tienen la <strong>garantía legal de 3 años</strong> desde la entrega. Si la pala o un accesorio presentan una falta de conformidad, la reparamos, la sustituimos o te devolvemos el dinero según corresponda.</p>' +
      '<p>Para usarla, escríbenos a hola@velapadelclub.es con tu número de pedido.</p>']
  };

  $$("[data-legal]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = LEGAL[b.dataset.legal];
      if (!t) return;
      abrir('<h2 id="modalTitulo">' + t[0] + '</h2>' + t[1] + BOTON_OK);
    });
  });
})();
