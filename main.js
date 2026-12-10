/* =========================================================
   VELA CLUB · comportamiento de la web
   Proyecto académico: tienda simulada, no se cobra nada.
   ========================================================= */
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Altura del aviso académico ---------- */
  var aviso = $("#aviso");
  function medirAviso() {
    if (aviso) document.documentElement.style.setProperty("--aviso-h", aviso.offsetHeight + "px");
  }
  medirAviso();
  window.addEventListener("resize", medirAviso);

  /* ---------- Navegación ---------- */
  var nav = $("#nav");
  var hero = $("#inicio");
  var burger = $("#burger");
  var menu = $("#menu");

  function estadoNav() {
    var limite = hero ? hero.offsetHeight - 140 : 200;
    nav.classList.toggle("is-solida", window.scrollY > limite);
  }
  estadoNav();
  window.addEventListener("scroll", estadoNav, { passive: true });

  function cerrarMenu() {
    menu.classList.remove("is-abierto");
    nav.classList.remove("menu-abierto");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir el menú");
  }
  burger.addEventListener("click", function () {
    var abierto = menu.classList.toggle("is-abierto");
    nav.classList.toggle("menu-abierto", abierto);
    burger.setAttribute("aria-expanded", abierto ? "true" : "false");
    burger.setAttribute("aria-label", abierto ? "Cerrar el menú" : "Abrir el menú");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", cerrarMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarMenu(); });

  /* Enlace activo según la sección visible */
  if ("IntersectionObserver" in window) {
    var enlaces = $$(".nav__menu a");
    var ioNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          enlaces.forEach(function (a) { a.classList.toggle("is-actual", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    enlaces.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) ioNav.observe(s); });
  }

  /* ---------- HERO: vídeo por fases con fundido ---------- */
  var CLIPS = [
    { nombre: "El mar", start: 0,
      sd: "https://videos.pexels.com/video-files/28620123/12434930_1280_720_60fps.mp4",
      hd: "https://videos.pexels.com/video-files/28620123/12434931_1920_1080_60fps.mp4",
      poster: "https://images.pexels.com/videos/28620123/pexels-photo-28620123.jpeg?auto=compress&cs=tinysrgb&w=1440" },
    { nombre: "El vino", start: 0.4,
      sd: "https://videos.pexels.com/video-files/19826636/19826636-hd_1280_720_24fps.mp4",
      hd: "https://videos.pexels.com/video-files/19826636/19826636-hd_1920_1080_24fps.mp4",
      poster: "https://images.pexels.com/videos/19826636/alcohol-alcoholic-calyx-drink-19826636.jpeg?auto=compress&cs=tinysrgb&w=1440" },
    { nombre: "Las tapas", start: 1,
      sd: "https://videos.pexels.com/video-files/37326564/15810048_1280_720_30fps.mp4",
      hd: "https://videos.pexels.com/video-files/37326564/15810049_1920_1080_30fps.mp4",
      poster: "https://images.pexels.com/videos/37326564/pexels-photo-37326564.jpeg?auto=compress&cs=tinysrgb&w=1440" },
    { nombre: "El pádel", start: 0,
      sd: "https://videos.pexels.com/video-files/33444758/14232217_1280_720_30fps.mp4",
      hd: "https://videos.pexels.com/video-files/33444758/14232218_1920_1080_30fps.mp4",
      poster: "https://images.pexels.com/videos/33444758/pexels-photo-33444758.jpeg?auto=compress&cs=tinysrgb&w=1440" }
  ];
  var FASE_MS = 5200;

  var vA = $("#vidA"), vB = $("#vidB");
  var faseTexto = $("#faseTexto"), faseNum = $("#faseNum"), faseNombre = $("#faseNombre");
  var fasesLi = $$(".hero__fases li");
  var btnPausa = $("#pausa");
  var conexion = navigator.connection || {};
  var usarHD = !conexion.saveData &&
    Math.max(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1) >= 2400;

  var actual = 0, activo = vA, inactivo = vB;
  var temporizador = null, inicioFase = 0, restante = FASE_MS, pausado = false;
  hero.style.setProperty("--fase-ms", FASE_MS + "ms");

  function fuente(clip) { return usarHD ? clip.hd : clip.sd; }

  function cargar(video, clip) {
    video.poster = clip.poster;
    if (video.getAttribute("src") !== fuente(clip)) {
      video.src = fuente(clip);
      video.load();
    }
  }

  function reproducir(video, clip) {
    try { if (video.readyState >= 1 && clip.start) video.currentTime = clip.start; } catch (e) {}
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* sin autoplay: se queda el póster */ });
  }

  function pintarFase(i) {
    faseTexto.classList.add("is-cambiando");
    setTimeout(function () {
      faseNum.textContent = "0" + (i + 1);
      faseNombre.textContent = CLIPS[i].nombre;
      faseTexto.classList.remove("is-cambiando");
    }, 350);
    fasesLi.forEach(function (li, k) {
      li.classList.remove("is-activa");
      li.classList.toggle("is-hecha", k < i);
      void li.offsetWidth; // reinicia la animación de progreso
    });
    fasesLi[i].classList.add("is-activa");
  }

  function programar(ms) {
    clearTimeout(temporizador);
    inicioFase = Date.now();
    restante = ms;
    temporizador = setTimeout(siguiente, ms);
  }

  function siguiente() {
    var nuevo = (actual + 1) % CLIPS.length;
    var entra = inactivo, sale = activo;
    cargar(entra, CLIPS[nuevo]);
    reproducir(entra, CLIPS[nuevo]);
    entra.classList.add("is-activo");
    sale.classList.remove("is-activo");
    activo = entra; inactivo = sale; actual = nuevo;
    pintarFase(nuevo);
    programar(FASE_MS);
    // Cuando termine el fundido, prepara el siguiente clip en el vídeo que ha salido
    setTimeout(function () {
      sale.pause();
      cargar(sale, CLIPS[(actual + 1) % CLIPS.length]);
    }, 1800);
  }

  function arrancar() {
    pausado = false;
    hero.classList.remove("is-pausado");
    reproducir(activo, CLIPS[actual]);
    programar(restante);
    btnPausa.setAttribute("aria-pressed", "false");
    btnPausa.setAttribute("aria-label", "Pausar el vídeo");
    $(".hero__pausa-txt", btnPausa).textContent = "Pausar";
  }

  function parar() {
    pausado = true;
    hero.classList.add("is-pausado");
    clearTimeout(temporizador);
    restante = Math.max(600, restante - (Date.now() - inicioFase));
    activo.pause();
    btnPausa.setAttribute("aria-pressed", "true");
    btnPausa.setAttribute("aria-label", "Reproducir el vídeo");
    $(".hero__pausa-txt", btnPausa).textContent = "Reproducir";
  }

  if (vA && vB) {
    [vA, vB].forEach(function (v) {
      v.muted = true; v.defaultMuted = true; v.setAttribute("muted", ""); v.playsInline = true; v.loop = true;
    });
    cargar(vA, CLIPS[0]);
    cargar(vB, CLIPS[1]);
    pintarFase(0);

    if (reducido) {
      // Movimiento reducido: sin reproducción automática
      parar();
      restante = FASE_MS;
    } else {
      arrancar();
    }

    btnPausa.addEventListener("click", function () { pausado ? arrancar() : parar(); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !pausado) { activo.pause(); }
      else if (!document.hidden && !pausado) { reproducir(activo, { start: 0 }); }
    });
  }

  /* ---------- Revelado al hacer scroll ---------- */
  var revelables = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reducido) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revelables.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 0.07) + "s";
      io.observe(el);
    });
  } else {
    revelables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Cómo se hace: scroll horizontal ---------- */
  var como = $("#como"), track = $("#comoTrack"), barra = $("#comoBarra");
  var horizontal = false;

  function prepararComo() {
    horizontal = !reducido && window.innerWidth > 900;
    if (!horizontal) { como.style.height = ""; track.style.transform = ""; return; }
    var extra = track.scrollWidth - window.innerWidth;
    como.style.height = (Math.max(0, extra) + window.innerHeight * 1.15) + "px";
    moverComo();
  }
  function moverComo() {
    if (!horizontal) return;
    var r = como.getBoundingClientRect();
    var recorrido = como.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / (recorrido || 1)));
    var extra = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.transform = "translate3d(" + (-p * extra) + "px,0,0)";
    if (barra) barra.style.transform = "scaleX(" + p + ")";
  }
  window.addEventListener("scroll", function () { window.requestAnimationFrame(moverComo); }, { passive: true });
  window.addEventListener("resize", prepararComo);
  window.addEventListener("load", prepararComo);
  prepararComo();

  /* ---------- Interludio: parallax suave ---------- */
  var interImg = $(".interludio img");
  if (interImg && !reducido) {
    window.addEventListener("scroll", function () {
      window.requestAnimationFrame(function () {
        var r = interImg.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height) / (window.innerHeight + r.height);
        interImg.style.transform = "translate3d(0," + (-(1 - p) * 14) + "%,0)";
      });
    }, { passive: true });
  }

  /* ---------- Edición 001: rejilla de números ---------- */
  var RESERVADOS = [1, 7, 10, 12, 23, 31, 33, 44, 50, 58, 66, 77, 88, 99, 100]; // demostración
  var rejilla = $("#rejilla");
  var tres = function (n) { return ("00" + n).slice(-3); };
  if (rejilla) {
    var frag = document.createDocumentFragment();
    for (var n = 1; n <= 100; n++) {
      var b = document.createElement("button");
      var reservado = RESERVADOS.indexOf(n) !== -1;
      b.type = "button";
      b.className = "num" + (reservado ? " is-reservado" : "") + (n === 7 ? " num--007" : "");
      b.textContent = tres(n);
      b.dataset.numero = tres(n);
      b.setAttribute("aria-label", "Número " + tres(n) + (reservado ? ", reservado (demo)" : ", libre"));
      if (reservado) b.dataset.reservado = "1";
      frag.appendChild(b);
    }
    rejilla.appendChild(frag);
    var libres = $("#libres"); if (libres) libres.textContent = 100 - RESERVADOS.length;
    rejilla.addEventListener("click", function (e) {
      var btn = e.target.closest(".num");
      if (!btn) return;
      if (btn.dataset.reservado) abrir(contenidoReservado(btn.dataset.numero));
      else abrir(contenidoSim("reserva", { numero: btn.dataset.numero }));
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
          '<p style="margin-top:1rem">En la tienda real, la preventa empieza con la apertura del 1 de marzo de 2027. La edición no se reedita.</p>' + BOTON_OK;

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
          '<tr><th scope="row">Cliente</th><td>Jose (usuario de demostración)</td></tr>' +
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
          '<li>Cambio de talla gratis en la ropa.</li>' +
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

  /* ---------- Textos legales ---------- */
  var LEGAL = {
    aviso: ['Aviso legal',
      '<p><strong>Titular:</strong> VELA CLUB, S.L. (NIF pendiente). Domicilio: C/ de Alcalá, 586, 28022 Madrid (vivero municipal de empresas de San Blas). Correo: hola@velapadelclub.es.</p>' +
      '<p><strong>Actividad:</strong> venta en línea de palas de pádel y ropa, y organización del Club VELA.</p>' +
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
      '<li>Ropa: polo de lino 89 €, camiseta técnica 75 €, pantalón 99 €. Envío gratis desde 100 €; si no, 5,95 €. Cambio de talla gratis.</li>' +
      '<li>Desistimiento en 14 días naturales y garantía legal de 3 años.</li></ul>' +
      '<p>Recuerda: en esta simulación no se vende ni se cobra nada.</p>'],
    desistimiento: ['Derecho de desistimiento',
      '<p>Tienes <strong>14 días naturales</strong> desde que recibes el pedido para desistir de la compra, sin dar explicaciones.</p>' +
      '<p>Basta con comunicarlo a hola@velapadelclub.es. Te devolveríamos el importe pagado en un plazo máximo de 14 días naturales desde tu aviso, como marca la ley. En la ropa, el cambio de talla es gratis.</p>'],
    garantia: ['Garantía',
      '<p>Todos nuestros productos tienen la <strong>garantía legal de 3 años</strong> desde la entrega. Si la pala o una prenda presentan una falta de conformidad, la reparamos, la sustituimos o te devolvemos el dinero según corresponda.</p>' +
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
