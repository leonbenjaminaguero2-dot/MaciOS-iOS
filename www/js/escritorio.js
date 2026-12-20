/* ==========================================================================
   macOS Móvil · Controlador del escritorio
   Barra de menús, reloj, ventana (mover / maximizar / cerrar), Dock con
   magnificación, Launchpad, Finder, Safari, Notas, Calendario, Recordatorios,
   Ajustes, Contactos, Música y persistencia local.
   ========================================================================== */

(() => {
  'use strict';

  const D = window.MacDatos;
  const A = window.MacApps;

  /* ------------------------------------------------------------------------
     Referencias del DOM
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const pantalla = $('pantalla');
  const desktop = $('desktopScreen');
  const menubar = $('menubar');
  const menubarApp = $('menubarApp');
  const menubarClock = $('menubarClock');
  const appleMenuBtn = $('appleMenuBtn');
  const appleMenu = $('appleMenu');
  const desktopIcons = $('desktopIcons');
  const win = $('window');
  const winBar = win.querySelector('.window__bar');
  const winSlot = $('windowSlot');
  const winContent = $('windowContent');
  const launchpad = $('launchpad');
  const launchpadGrid = $('launchpadGrid');
  const toastEl = $('toast');
  const dock = $('dock');
  const dockItems = Array.from(dock.querySelectorAll('.dock__item'));
  const srAnnouncer = $('srAnnouncer');

  const CLAVES = {
    notas: 'macos.notas.v1',
    recordatorios: 'macos.recordatorios.v1',
    ajustes: 'macos.ajustes.v1',
  };
  const DURACION_MUSICA = 204;

  /* ------------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------------ */
  const hoy = new Date();
  const estado = {
    activo: false,
    sesionIniciada: false,
    usuario: '',
    app: null,
    ventanaAbierta: false,
    carpeta: 'Macintosh HD',
    maximizada: false,
    launchpadAbierto: false,
    menuAbierto: null,
    popover: null,
    arrastre: null,
    notas: { lista: [], activaId: null, vista: 'lista' },
    cal: { anio: hoy.getFullYear(), mes: hoy.getMonth(), seleccionada: A.isoLocal(hoy) },
    recordatorios: [],
    ajustes: { reloj24: true, iconos: true },
    musica: { reproduciendo: false, segundos: 0, duracion: DURACION_MUSICA, timer: null },
    toastTimer: null,
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Persistencia
     ------------------------------------------------------------------------ */
  function leer(clave, defecto) {
    try {
      const crudo = window.localStorage.getItem(clave);
      if (!crudo) return defecto;
      const valor = JSON.parse(crudo);
      return valor == null ? defecto : valor;
    } catch (error) {
      return defecto;
    }
  }

  function guardar(clave, valor) {
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      /* Sin almacenamiento disponible: la app sigue funcionando en memoria. */
    }
  }

  function nuevoId(prefijo) {
    return `${prefijo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  }

  function cargarDatos() {
    const notasGuardadas = leer(CLAVES.notas, null);
    const notasValidas = Array.isArray(notasGuardadas)
      && notasGuardadas.every((n) => n && typeof n.id === 'string' && typeof n.titulo === 'string' && typeof n.cuerpo === 'string');
    estado.notas.lista = notasValidas && notasGuardadas.length
      ? notasGuardadas
      : D.NOTAS_PREDETERMINADAS.map((n) => ({ ...n }));

    const recGuardados = leer(CLAVES.recordatorios, null);
    const recValidos = Array.isArray(recGuardados)
      && recGuardados.every((r) => r && typeof r.id === 'string' && typeof r.texto === 'string');
    estado.recordatorios = recValidos
      ? recGuardados
      : D.RECORDATORIOS_PREDETERMINADOS.map((r) => ({ ...r }));

    const ajGuardados = leer(CLAVES.ajustes, null);
    estado.ajustes = {
      reloj24: ajGuardados && typeof ajGuardados.reloj24 === 'boolean' ? ajGuardados.reloj24 : true,
      iconos: ajGuardados && typeof ajGuardados.iconos === 'boolean' ? ajGuardados.iconos : true,
    };
    aplicarAjustes();
  }

  function aplicarAjustes() {
    desktop.classList.toggle('ocultar-iconos', !estado.ajustes.iconos);
  }

  /* ------------------------------------------------------------------------
     Avisos breves y accesibilidad
     ------------------------------------------------------------------------ */
  function toast(texto, ms = 2200) {
    toastEl.textContent = texto;
    toastEl.classList.add('is-visible');
    window.clearTimeout(estado.toastTimer);
    estado.toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, ms);
  }

  function anunciar(texto) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    window.setTimeout(() => { srAnnouncer.textContent = texto; }, 40);
  }

  /* ------------------------------------------------------------------------
     Reloj de la barra de menús e ícono de Calendario del Dock
     ------------------------------------------------------------------------ */
  function esAncho() {
    return pantalla.clientWidth >= 760 && pantalla.clientHeight >= 560;
  }

  function textoHora(fecha) {
    const minutos = String(fecha.getMinutes()).padStart(2, '0');
    if (estado.ajustes.reloj24) {
      return `${fecha.getHours()}:${minutos}`;
    }
    try {
      const texto = new Intl.DateTimeFormat('es-AR', { hour: 'numeric', minute: '2-digit', hour12: true })
        .format(fecha)
        .replace(/\s+/g, ' ')
        .replace(/^0/, '');
      return texto;
    } catch (error) {
      const h = fecha.getHours() % 12 || 12;
      return `${h}:${minutos} ${fecha.getHours() >= 12 ? 'p. m.' : 'a. m.'}`;
    }
  }

  function textoReloj(fecha) {
    const hora = textoHora(fecha);
    if (!esAncho()) return hora;
    try {
      const partes = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(fecha);
      const valor = (tipo) => (partes.find((p) => p.type === tipo) || {}).value || '';
      const diaSemana = A.capitalizar(valor('weekday').replace(/\./g, '').replace(/,/g, ''));
      const mes = valor('month').replace(/\./g, '').replace(/,/g, '');
      return `${diaSemana} ${valor('day')} ${mes} ${hora}`;
    } catch (error) {
      return hora;
    }
  }

  function actualizarIconoCalendario(fecha) {
    const mesEl = $('dockCalMes');
    const diaEl = $('dockCalDia');
    if (!mesEl || !diaEl) return;
    const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    mesEl.textContent = meses[fecha.getMonth()];
    diaEl.textContent = String(fecha.getDate());
  }

  function actualizarReloj() {
    const ahora = new Date();
    if (menubarClock) {
      menubarClock.textContent = textoReloj(ahora);
      try {
        menubarClock.setAttribute('aria-label', A.fechaLarga(ahora) + ', ' + textoHora(ahora));
      } catch (error) { /* sin aria */ }
    }
    actualizarIconoCalendario(ahora);
  }

  /* ------------------------------------------------------------------------
     Menús de la barra
     ------------------------------------------------------------------------ */
  function cerrarMenu() {
    if (estado.popover) {
      estado.popover.remove();
      estado.popover = null;
    }
    appleMenu.hidden = true;
    appleMenuBtn.classList.remove('is-open');
    appleMenuBtn.setAttribute('aria-expanded', 'false');
    if (estado.menuAbierto) {
      estado.menuAbierto.classList.remove('is-open');
      estado.menuAbierto.setAttribute('aria-expanded', 'false');
      estado.menuAbierto = null;
    }
  }

  function alternarMenuApple() {
    const estabaAbierto = !appleMenu.hidden;
    cerrarMenu();
    if (estabaAbierto) return;
    appleMenu.hidden = false;
    appleMenuBtn.classList.add('is-open');
    appleMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function alternarMenuPrincipal(boton) {
    const clave = boton.dataset.menu;
    const menu = D.MENUS[clave];
    if (!menu) return;
    const estabaAbierto = estado.menuAbierto === boton;
    cerrarMenu();
    if (estabaAbierto) return;

    const pop = document.createElement('div');
    pop.className = 'menu-popover';
    pop.setAttribute('role', 'menu');
    pop.setAttribute('aria-label', menu.titulo);
    pop.innerHTML = menu.items.map((item) => {
      if (item.separador) return '<div class="apple-menu__sep" role="separator"></div>';
      return `<button class="menu-popover__item" type="button" role="menuitem" data-menu-accion="${item.accion}"${item.url ? ` data-url="${item.url}"` : ''}>
        <span>${item.etiqueta}</span>${item.atajo ? `<kbd>${item.atajo}</kbd>` : ''}
      </button>`;
    }).join('');
    desktop.appendChild(pop);

    const rectBoton = boton.getBoundingClientRect();
    const rectPantalla = pantalla.getBoundingClientRect();
    const ancho = Math.min(280, pop.offsetWidth || 240);
    const izquierda = Math.max(8, Math.min((rectBoton.left - rectPantalla.left) / ESCALA_SISTEMA, (rectPantalla.width / ESCALA_SISTEMA) - ancho - 8));
    pop.style.left = `${izquierda}px`;

    estado.popover = pop;
    estado.menuAbierto = boton;
    boton.classList.add('is-open');
    boton.setAttribute('aria-expanded', 'true');
  }

  function abrirExterno(url, aviso = true) {
    let host = url;
    try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (error) { /* url rara */ }
    if (aviso) toast(`Abriendo ${host}…`);
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      window.location.href = url;
    }
  }

  function ejecutarAccionMenu(accion, url) {
    const app = estado.app;
    const abierta = estado.ventanaAbierta && app;
    cerrarMenu();

    switch (accion) {
      case 'nueva-ventana':
        openApp('safari');
        break;
      case 'nueva-nota':
        openApp('notas', { nueva: true });
        break;
      case 'cerrar-ventana':
        if (abierta) cerrarVentana(); else toast('No hay ninguna ventana abierta.');
        break;
      case 'copiar-url': {
        const direccion = 'https://www.apple.com/es/';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(direccion).then(
            () => toast('Dirección copiada: apple.com/es'),
            () => toast('No se pudo copiar al portapapeles.')
          );
        } else {
          toast('Dirección de Safari: apple.com/es');
        }
        break;
      }
      case 'seleccionar-todo': {
        const campo = document.activeElement;
        if (campo && (campo.tagName === 'TEXTAREA' || campo.tagName === 'INPUT') && desktop.contains(campo)) {
          campo.select();
        } else if (abierta && app === 'notas') {
          const cuerpo = winContent.querySelector('.notas__body');
          if (cuerpo) { cuerpo.focus(); cuerpo.select(); }
        } else {
          toast('Abrí una nota para seleccionar su texto.');
        }
        break;
      }
      case 'toggle-sidebar':
        if (abierta && app === 'safari') {
          const raiz = winContent.querySelector('.safari');
          if (raiz) raiz.classList.toggle('is-sidebar-open');
        } else {
          toast('Abrí Safari para usar esta opción.');
        }
        break;
      case 'pantalla-completa':
        if (abierta) alternarMaximizar(); else toast('Abrí una app para ponerla en pantalla completa.');
        break;
      case 'inicio':
        if (abierta && app === 'safari') {
          const raiz = winContent.querySelector('.safari');
          const pagina = winContent.querySelector('.startpage');
          if (raiz) raiz.classList.remove('is-sidebar-open');
          if (pagina) pagina.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
          toast('Volviste a la página de inicio.');
        } else {
          toast('Abrí Safari para volver al inicio.');
        }
        break;
      case 'recargar':
        if (abierta && app === 'safari') recargarSafari(); else toast('Abrí Safari para recargar la página.');
        break;
      case 'abrir-url':
        if (url) abrirExterno(url);
        break;
      case 'minimizar':
        if (abierta) minimizarVentana(); else toast('No hay ninguna ventana abierta.');
        break;
      case 'zoom':
        if (abierta) alternarMaximizar(); else toast('No hay ninguna ventana abierta.');
        break;
      case 'ayuda':
        openApp('notas', { notaId: 'atajos' });
        break;
      case 'acerca':
        openApp('acerca');
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Ventana
     ------------------------------------------------------------------------ */
  const TITULO_FINDER = new Set(['finder', 'descargas', 'papelera']);

  function tituloYContenido() {
    const app = estado.app;
    let titulo = D.APPS[app] ? D.APPS[app].nombre : '';
    let html = '';

    switch (app) {
      case 'safari': html = D.renderSafari(); break;
      case 'finder': titulo = estado.carpeta; html = D.renderFinder(estado.carpeta); break;
      case 'descargas': html = D.renderFinder('Descargas'); break;
      case 'papelera': html = D.renderFinder('Papelera'); break;
      case 'notas': html = A.renderNotas(estado.notas); break;
      case 'calendario': html = A.renderCalendario(estado.cal); break;
      case 'recordatorios': html = A.renderRecordatorios(estado.recordatorios); break;
      case 'ajustes': html = A.renderAjustes(estado.ajustes, estado.usuario); break;
      case 'contactos': html = D.renderContacto(); break;
      case 'musica': html = A.renderMusica(estado.musica); break;
      case 'acerca': html = D.renderAcerca(); break;
      default: html = D.renderGenerico(app);
    }
    return { titulo, html };
  }

  function pintarVentana() {
    if (!estado.app) return;
    const { titulo, html } = tituloYContenido();
    winSlot.innerHTML = `<span class="window__title">${A.esc(titulo)}</span>`;
    winContent.innerHTML = `<div class="app app--${estado.app}">${html}</div>`;
    menubarApp.textContent = TITULO_FINDER.has(estado.app) ? 'Finder' : (D.APPS[estado.app] ? D.APPS[estado.app].nombre : 'Finder');
  }

  function limpiarArrastre() {
    win.classList.remove('is-dragged');
    win.style.left = '';
    win.style.top = '';
    win.style.width = '';
    win.style.height = '';
    win.style.right = '';
    win.style.bottom = '';
    win.style.translate = '';
    estado.arrastre = null;
  }

  function refrescarVentana() {
    pintarVentana();
  }

  function openApp(id, opciones = {}) {
    if (!estado.activo || !D.APPS[id]) return;
    cerrarMenu();

    if (id === 'launchpad') {
      alternarLaunchpad();
      return;
    }

    ocultarLaunchpad();

    if (estado.app === 'musica' && id !== 'musica') pausarMusica();

    if (id === 'notas') {
      if (opciones.notaId) {
        const existe = estado.notas.lista.find((n) => n.id === opciones.notaId);
        if (!existe) {
          const pred = D.NOTAS_PREDETERMINADAS.find((n) => n.id === opciones.notaId);
          if (pred) {
            estado.notas.lista.unshift({ ...pred });
            guardar(CLAVES.notas, estado.notas.lista);
          }
        }
        if (estado.notas.lista.some((n) => n.id === opciones.notaId)) estado.notas.activaId = opciones.notaId;
        estado.notas.vista = 'editor';
      } else if (opciones.nueva) {
        crearNota(true);
      } else {
        if (!estado.notas.activaId || !estado.notas.lista.some((n) => n.id === estado.notas.activaId)) {
          estado.notas.activaId = estado.notas.lista[0] ? estado.notas.lista[0].id : null;
        }
        estado.notas.vista = estado.notas.lista.length ? 'editor' : 'lista';
        if (!estado.notas.lista.length) {
          crearNota(false);
          estado.notas.vista = 'lista';
        }
      }
    }

    estado.app = id;
    estado.maximizada = false;
    win.classList.remove('is-max');
    limpiarArrastre();

    if (!win.hidden) {
      win.hidden = true;
      void win.offsetWidth;
    }
    pintarVentana();
    win.hidden = false;
    estado.ventanaAbierta = true;

    if (id !== 'launchpad') marcarDock(id);
    desplazarDock(id);

    if (id === 'notas' && opciones.nueva) {
      const campo = winContent.querySelector('.notas__title');
      if (campo && !reduceMotion.matches) campo.focus({ preventScroll: true });
    }

    anunciar(`Se abrió ${estado.app === 'finder' ? 'Finder' : D.APPS[id].nombre}.`);
  }

  function abrirFinder(carpeta) {
    estado.carpeta = carpeta || 'Macintosh HD';
    if (estado.app === 'finder' && estado.ventanaAbierta && !win.hidden) {
      refrescarVentana();
      marcarDock('finder');
      return;
    }
    openApp('finder');
  }

  function cerrarVentana() {
    if (estado.app === 'musica') pausarMusica();
    win.hidden = true;
    win.classList.remove('is-max');
    limpiarArrastre();
    estado.ventanaAbierta = false;
    estado.maximizada = false;
    estado.app = null;
    menubarApp.textContent = estado.launchpadAbierto ? 'Launchpad' : 'Finder';
  }

  function minimizarVentana() {
    const nombre = TITULO_FINDER.has(estado.app) ? 'Finder' : (D.APPS[estado.app] ? D.APPS[estado.app].nombre : 'La ventana');
    cerrarVentana();
    toast(`${nombre} se minimizó al Dock.`);
  }

  function alternarMaximizar() {
    if (!estado.ventanaAbierta) return;
    if (win.classList.contains('is-dragged')) limpiarArrastre();
    estado.maximizada = !estado.maximizada;
    win.classList.toggle('is-max', estado.maximizada);
    // Reinicia la animación de entrada para que el cambio se sienta fluido.
    win.hidden = true;
    void win.offsetWidth;
    win.hidden = false;
  }

  /* ---------- Arrastrar la ventana desde su barra superior ---------- */
  // Coordenadas locales de la pantalla (tiene en cuenta el giro de 90° en iPhone parado).
  // Escala del sistema en iPhone acostado (ver bloque de container queries en escritorio.css).
  const ESCALA_SISTEMA = 0.8;

  function puntoLocal(evento) {
    const r = pantalla.getBoundingClientRect();
    if (!pantalla.classList.contains('es-girada')) {
      return { x: (evento.clientX - r.left) / ESCALA_SISTEMA, y: (evento.clientY - r.top) / ESCALA_SISTEMA };
    }
    const ancho = pantalla.offsetWidth;
    const alto = pantalla.offsetHeight;
    return {
      x: (ancho / 2 + (evento.clientY - (r.top + r.height / 2))) / ESCALA_SISTEMA,
      y: (alto / 2 - (evento.clientX - (r.left + r.width / 2))) / ESCALA_SISTEMA,
    };
  }

  function rectLocal(elemento) {
    const r = elemento.getBoundingClientRect();
    const pr = pantalla.getBoundingClientRect();
    if (!pantalla.classList.contains('es-girada')) {
      return { left: (r.left - pr.left) / ESCALA_SISTEMA, top: (r.top - pr.top) / ESCALA_SISTEMA, width: r.width / ESCALA_SISTEMA, height: r.height / ESCALA_SISTEMA };
    }
    const ancho = pantalla.offsetWidth;
    const alto = pantalla.offsetHeight;
    const cx = pr.left + pr.width / 2;
    const cy = pr.top + pr.height / 2;
    return {
      left: (ancho / 2 + (r.top - cy)) / ESCALA_SISTEMA,
      top: (alto / 2 - (r.right - cx)) / ESCALA_SISTEMA,
      width: r.height / ESCALA_SISTEMA,
      height: r.width / ESCALA_SISTEMA,
    };
  }

  winBar.addEventListener('pointerdown', (evento) => {
    if (evento.button !== undefined && evento.button !== 0) return;
    if (evento.target instanceof Element && evento.target.closest('button')) return;
    if (!estado.ventanaAbierta || win.hidden || win.classList.contains('is-max')) return;

    const p = puntoLocal(evento);
    const rectVentana = rectLocal(win);
    estado.arrastre = {
      id: evento.pointerId,
      dx: p.x - rectVentana.left,
      dy: p.y - rectVentana.top,
      ancho: rectVentana.width,
      alto: rectVentana.height,
    };

    win.classList.add('is-dragged');
    win.style.left = `${rectVentana.left}px`;
    win.style.top = `${rectVentana.top}px`;
    win.style.width = `${rectVentana.width}px`;
    win.style.height = `${rectVentana.height}px`;
    win.style.right = 'auto';
    win.style.bottom = 'auto';
    win.style.translate = 'none';

    try { winBar.setPointerCapture(evento.pointerId); } catch (error) { /* sin captura */ }
    evento.preventDefault();
  });

  winBar.addEventListener('pointermove', (evento) => {
    const arr = estado.arrastre;
    if (!arr || evento.pointerId !== arr.id) return;
    const p = puntoLocal(evento);
    let x = p.x - arr.dx;
    let y = p.y - arr.dy;
    const minX = -(arr.ancho - 72);
    const maxX = (pantalla.clientWidth / ESCALA_SISTEMA) - 72;
    const minY = 30;
    const maxY = (pantalla.clientHeight / ESCALA_SISTEMA) - 64;
    x = Math.max(minX, Math.min(maxX, x));
    y = Math.max(minY, Math.min(maxY, y));
    win.style.left = `${x}px`;
    win.style.top = `${y}px`;
  });

  function soltarArrastre(evento) {
    if (!estado.arrastre) return;
    if (evento && evento.pointerId !== undefined && evento.pointerId !== estado.arrastre.id) return;
    estado.arrastre = null;
  }

  winBar.addEventListener('pointerup', soltarArrastre);
  winBar.addEventListener('pointercancel', soltarArrastre);
  winBar.addEventListener('lostpointercapture', soltarArrastre);

  /* ------------------------------------------------------------------------
     Dock: apps corriendo, desplazamiento y magnificación con mouse
     ------------------------------------------------------------------------ */
  function itemDock(id) {
    return dockItems.find((item) => item.dataset.app === id) || null;
  }

  function marcarDock(id) {
    if (id === 'launchpad' || id === 'acerca') return;
    const item = itemDock(id);
    if (!item) return;
    const yaEstaba = item.classList.contains('is-running');
    item.classList.add('is-running');
    if (!yaEstaba) {
      item.classList.add('is-pulse');
      window.setTimeout(() => item.classList.remove('is-pulse'), 420);
    }
  }

  function desplazarDock(id) {
    const item = itemDock(id);
    if (!item) return;
    if (dock.scrollWidth <= dock.clientWidth + 2) return;
    const destino = item.offsetLeft + item.offsetWidth / 2 - (dock.clientWidth / ESCALA_SISTEMA) / 2;
    try {
      dock.scrollTo({ left: Math.max(0, destino), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    } catch (error) {
      dock.scrollLeft = Math.max(0, destino);
    }
  }

  function limpiarMagnificacion() {
    dockItems.forEach((item) => item.classList.remove('is-near2', 'is-near', 'is-hover'));
  }

  function puedeMagnificar() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches
      && estado.activo
      && dock.scrollWidth <= dock.clientWidth + 2;
  }

  function actualizarMagnificacion() {
    const puede = puedeMagnificar();
    dock.classList.toggle('is-magnify', puede);
    if (!puede) limpiarMagnificacion();
  }

  dock.addEventListener('pointermove', (evento) => {
    if (!dock.classList.contains('is-magnify') || evento.pointerType === 'touch') return;
    const ancho = 54;
    dockItems.forEach((item) => {
      const r = item.getBoundingClientRect();
      const distancia = Math.abs(evento.clientX - (r.left + r.width / 2));
      item.classList.toggle('is-hover', distancia <= r.width * 0.55);
      item.classList.toggle('is-near', distancia > r.width * 0.55 && distancia <= ancho * 1.5);
      item.classList.toggle('is-near2', distancia > ancho * 1.5 && distancia <= ancho * 2.35);
    });
  });

  dock.addEventListener('pointerleave', limpiarMagnificacion);
  dock.addEventListener('pointercancel', limpiarMagnificacion);

  /* ------------------------------------------------------------------------
     Launchpad
     ------------------------------------------------------------------------ */
  function abrirLaunchpad() {
    cerrarMenu();
    launchpadGrid.innerHTML = D.renderLaunchpad();
    launchpad.hidden = false;
    estado.launchpadAbierto = true;
    menubarApp.textContent = 'Launchpad';
    const boton = itemDock('launchpad');
    if (boton) {
      boton.classList.add('is-pulse');
      window.setTimeout(() => boton.classList.remove('is-pulse'), 420);
    }
  }

  function ocultarLaunchpad() {
    if (!estado.launchpadAbierto) return;
    launchpad.hidden = true;
    estado.launchpadAbierto = false;
    if (!estado.ventanaAbierta) menubarApp.textContent = 'Finder';
  }

  function alternarLaunchpad() {
    if (estado.launchpadAbierto) ocultarLaunchpad();
    else abrirLaunchpad();
  }

  /* ------------------------------------------------------------------------
     Safari
     ------------------------------------------------------------------------ */
  function recargarSafari() {
    const boton = winContent.querySelector('[data-safari="reload"]');
    if (boton) {
      boton.classList.add('is-spinning');
      window.setTimeout(() => boton.classList.remove('is-spinning'), 700);
    }
    toast('Página recargada.');
  }

  function accionSafari(accion, boton) {
    const raiz = winContent.querySelector('.safari');
    if (!raiz) return;
    switch (accion) {
      case 'toggleSidebar':
        raiz.classList.toggle('is-sidebar-open');
        break;
      case 'closeSidebar':
        raiz.classList.remove('is-sidebar-open');
        break;
      case 'reload':
        recargarSafari();
        break;
      case 'share': {
        const datos = { title: 'Safari · macOS Móvil', text: 'Mirá apple.com/es', url: 'https://www.apple.com/es/' };
        if (navigator.share) {
          navigator.share(datos).catch(() => {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(datos.url).then(
            () => toast('Enlace copiado: apple.com/es'),
            () => toast('No se pudo compartir en este navegador.')
          );
        } else {
          toast('Enlace de Safari: apple.com/es');
        }
        break;
      }
      case 'newtab':
        toast('Pestaña nueva lista. Tocá un favorito para abrirlo.');
        break;
      case 'tabs':
        toast('Tenés 1 pestaña abierta: Inicio de Safari.');
        break;
      case 'back':
        toast('No hay páginas anteriores en el historial.');
        break;
      case 'forward':
        toast('No hay páginas siguientes en el historial.');
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Notas
     ------------------------------------------------------------------------ */
  function guardarNotas() {
    guardar(CLAVES.notas, estado.notas.lista);
  }

  function crearNota(activar) {
    const nueva = { id: nuevoId('n'), titulo: '', cuerpo: '', fecha: new Date().toISOString() };
    estado.notas.lista.unshift(nueva);
    guardarNotas();
    if (activar) {
      estado.notas.activaId = nueva.id;
      estado.notas.vista = 'editor';
    }
    return nueva;
  }

  function notaActiva() {
    return estado.notas.lista.find((n) => n.id === estado.notas.activaId) || null;
  }

  function accionNotas(accion) {
    switch (accion) {
      case 'nueva': {
        crearNota(true);
        refrescarVentana();
        const campo = winContent.querySelector('.notas__title');
        if (campo) campo.focus({ preventScroll: true });
        anunciar('Nota nueva creada.');
        break;
      }
      case 'volver':
        estado.notas.vista = 'lista';
        refrescarVentana();
        break;
      case 'borrar': {
        const lista = estado.notas.lista;
        const indice = lista.findIndex((n) => n.id === estado.notas.activaId);
        if (indice < 0) break;
        lista.splice(indice, 1);
        if (!lista.length) {
          const nueva = { id: nuevoId('n'), titulo: '', cuerpo: '', fecha: new Date().toISOString() };
          lista.unshift(nueva);
        }
        estado.notas.activaId = lista[Math.min(indice, lista.length - 1)].id;
        estado.notas.vista = esAncho() ? 'editor' : 'lista';
        guardarNotas();
        refrescarVentana();
        toast('Nota eliminada.');
        break;
      }
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Calendario
     ------------------------------------------------------------------------ */
  function accionCalendario(accion) {
    const cal = estado.cal;
    if (accion === 'prev') {
      cal.mes -= 1;
      if (cal.mes < 0) { cal.mes = 11; cal.anio -= 1; }
    } else if (accion === 'next') {
      cal.mes += 1;
      if (cal.mes > 11) { cal.mes = 0; cal.anio += 1; }
    } else if (accion === 'hoy') {
      const ahora = new Date();
      cal.anio = ahora.getFullYear();
      cal.mes = ahora.getMonth();
      cal.seleccionada = A.isoLocal(ahora);
    }
    refrescarVentana();
  }

  function seleccionarDia(iso) {
    const fecha = A.fechaDesdeIso(iso);
    if (Number.isNaN(fecha.getTime())) return;
    estado.cal.seleccionada = iso;
    estado.cal.anio = fecha.getFullYear();
    estado.cal.mes = fecha.getMonth();
    refrescarVentana();
    const pie = winContent.querySelector('[data-cal-foot]');
    if (pie) anunciar(pie.textContent);
  }

  /* ------------------------------------------------------------------------
     Recordatorios
     ------------------------------------------------------------------------ */
  function guardarRecordatorios() {
    guardar(CLAVES.recordatorios, estado.recordatorios);
  }

  function alternarRecordatorio(id) {
    const item = estado.recordatorios.find((r) => r.id === id);
    if (!item) return;
    item.hecho = !item.hecho;
    guardarRecordatorios();
    refrescarVentana();
  }

  function eliminarRecordatorio(id) {
    estado.recordatorios = estado.recordatorios.filter((r) => r.id !== id);
    guardarRecordatorios();
    refrescarVentana();
    toast('Recordatorio eliminado.');
  }

  function agregarRecordatorio(texto) {
    const limpio = texto.replace(/\s+/g, ' ').trim();
    if (!limpio) {
      toast('Escribí algo para agregar.');
      const campo = winContent.querySelector('[data-rec-input]');
      if (campo) campo.focus({ preventScroll: true });
      return;
    }
    estado.recordatorios.push({ id: nuevoId('r'), texto: limpio, hecho: false });
    guardarRecordatorios();
    refrescarVentana();
    const campo = winContent.querySelector('[data-rec-input]');
    if (campo) campo.focus({ preventScroll: true });
    const lista = winContent.querySelector('.rec__list');
    if (lista) lista.scrollTop = lista.scrollHeight;
    anunciar('Recordatorio agregado.');
  }

  /* ------------------------------------------------------------------------
     Música (reproducción simulada)
     ------------------------------------------------------------------------ */
  function detenerTimerMusica() {
    if (estado.musica.timer) {
      window.clearInterval(estado.musica.timer);
      estado.musica.timer = null;
    }
  }

  function pausarMusica() {
    estado.musica.reproduciendo = false;
    detenerTimerMusica();
  }

  function iniciarTimerMusica() {
    detenerTimerMusica();
    estado.musica.timer = window.setInterval(() => {
      if (!estado.musica.reproduciendo) return;
      estado.musica.segundos += 0.25;
      if (estado.musica.segundos >= estado.musica.duracion) {
        estado.musica.segundos = 0;
        estado.musica.reproduciendo = false;
        detenerTimerMusica();
        if (estado.app === 'musica' && estado.ventanaAbierta) refrescarVentana();
        return;
      }
      if (estado.app === 'musica') {
        const relleno = winContent.querySelector('[data-musica-fill]');
        const actual = winContent.querySelector('[data-musica-actual]');
        const pct = (estado.musica.segundos / estado.musica.duracion) * 100;
        if (relleno) relleno.style.width = `${pct}%`;
        if (actual) actual.textContent = A.formatoTiempo(estado.musica.segundos);
      }
    }, 250);
  }

  function accionMusica(accion) {
    const musica = estado.musica;
    switch (accion) {
      case 'play':
        musica.reproduciendo = !musica.reproduciendo;
        if (musica.reproduciendo) iniciarTimerMusica(); else detenerTimerMusica();
        refrescarVentana();
        anunciar(musica.reproduciendo ? 'Reproduciendo Fondo Azul (Wave Mix).' : 'Música en pausa.');
        break;
      case 'prev':
        musica.segundos = 0;
        refrescarVentana();
        toast('Canción anterior: Fondo Azul (Wave Mix).');
        break;
      case 'next':
        musica.segundos = 0;
        refrescarVentana();
        toast('Siguiente: Fondo Azul (Wave Mix) · Benjamin DJ.');
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Click delegado dentro del escritorio
     ------------------------------------------------------------------------ */
  desktop.addEventListener('click', (evento) => {
    const objetivo = evento.target instanceof Element ? evento.target : null;
    if (!objetivo) return;

    // 1) Menú Apple
    if (objetivo.closest('#appleMenuBtn')) {
      alternarMenuApple();
      return;
    }

    // 2) Menús de la barra (Archivo, Edición, …)
    const botonMenu = objetivo.closest('.menubar__menu');
    if (botonMenu) {
      alternarMenuPrincipal(botonMenu);
      return;
    }

    // 3) Ítems de menús desplegables
    const itemApple = objetivo.closest('#appleMenu [data-action]');
    if (itemApple) {
      cerrarMenu();
      switch (itemApple.dataset.action) {
        case 'acerca': openApp('acerca'); break;
        case 'ajustes': openApp('ajustes'); break;
        case 'bloquear': if (window.MacSesion) window.MacSesion.bloquear(); break;
        case 'reiniciar': if (window.MacSesion) window.MacSesion.reiniciar(); break;
        default: break;
      }
      return;
    }

    const itemPopover = objetivo.closest('.menu-popover [data-menu-accion]');
    if (itemPopover) {
      ejecutarAccionMenu(itemPopover.dataset.menuAccion, itemPopover.dataset.url);
      return;
    }

    // 4) Botones de apps (Dock y Launchpad)
    const botonApp = objetivo.closest('[data-app]');
    if (botonApp) {
      openApp(botonApp.dataset.app);
      return;
    }

    // 5) Íconos del escritorio
    const botonCarpeta = objetivo.closest('[data-folder]');
    if (botonCarpeta) {
      abrirFinder(botonCarpeta.dataset.folder);
      return;
    }

    // 6) Fondo del Launchpad
    if (estado.launchpadAbierto && objetivo.closest('#launchpad') && !objetivo.closest('.lp-app')) {
      ocultarLaunchpad();
      return;
    }

    // 7) Botones de la ventana
    const botonVentana = objetivo.closest('[data-win]');
    if (botonVentana) {
      const accion = botonVentana.dataset.win;
      if (accion === 'close') cerrarVentana();
      else if (accion === 'min') minimizarVentana();
      else if (accion === 'max') alternarMaximizar();
      return;
    }

    // 8) Enlaces externos (Safari): abrir en pestaña / navegador del sistema
    const enlace = objetivo.closest('a[href]');
    if (enlace && winContent.contains(enlace)) {
      const href = enlace.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) {
        evento.preventDefault();
        abrirExterno(href);
        return;
      }
    }

    // 9) Acciones de Safari
    const accionSafariBtn = objetivo.closest('[data-safari]');
    if (accionSafariBtn) {
      accionSafari(accionSafariBtn.dataset.safari, accionSafariBtn);
      return;
    }

    // 10) Finder
    const irCarpeta = objetivo.closest('[data-finder]');
    if (irCarpeta) {
      estado.carpeta = irCarpeta.dataset.finder;
      if (estado.app !== 'finder') estado.app = 'finder';
      refrescarVentana();
      return;
    }

    const itemFinder = objetivo.closest('[data-finder-item]');
    if (itemFinder) {
      const [carpeta, indice] = itemFinder.dataset.finderItem.split('|');
      const archivo = (D.ARCHIVOS[carpeta] || [])[Number(indice)];
      if (!archivo) return;
      if (archivo.ir) {
        estado.carpeta = archivo.ir;
        if (estado.app !== 'finder') estado.app = 'finder';
        refrescarVentana();
      } else if (archivo.nota) {
        openApp('notas', { notaId: archivo.nota });
      } else if (archivo.aviso) {
        toast(archivo.aviso, 2800);
      }
      return;
    }

    // 11) Notas
    const accionNotaBtn = objetivo.closest('[data-notas]');
    if (accionNotaBtn) {
      accionNotas(accionNotaBtn.dataset.notas);
      return;
    }

    const abrirNota = objetivo.closest('[data-notas-abrir]');
    if (abrirNota) {
      estado.notas.activaId = abrirNota.dataset.notasAbrir;
      estado.notas.vista = 'editor';
      refrescarVentana();
      return;
    }

    // 12) Calendario
    const accionCal = objetivo.closest('[data-cal]');
    if (accionCal) {
      accionCalendario(accionCal.dataset.cal);
      return;
    }

    const diaCal = objetivo.closest('[data-cal-dia]');
    if (diaCal) {
      seleccionarDia(diaCal.dataset.calDia);
      return;
    }

    // 13) Recordatorios
    const recToggle = objetivo.closest('[data-rec-toggle]');
    if (recToggle) {
      alternarRecordatorio(recToggle.dataset.recToggle);
      return;
    }

    const recDel = objetivo.closest('[data-rec-del]');
    if (recDel) {
      eliminarRecordatorio(recDel.dataset.recDel);
      return;
    }

    // 14) Contactos: atajos a Mensajes / Mail
    const irA = objetivo.closest('[data-ir]');
    if (irA) {
      openApp(irA.dataset.ir);
      return;
    }

    // 15) Música
    const accionMusicaBtn = objetivo.closest('[data-musica]');
    if (accionMusicaBtn) {
      accionMusica(accionMusicaBtn.dataset.musica);
      return;
    }

    // 16) Ajustes: bloquear / reiniciar
    const accionSesion = objetivo.closest('[data-sesion]');
    if (accionSesion) {
      if (!window.MacSesion) return;
      if (accionSesion.dataset.sesion === 'bloquear') window.MacSesion.bloquear();
      else if (accionSesion.dataset.sesion === 'reiniciar') window.MacSesion.reiniciar();
      return;
    }

    // 17) Cerrar menús al tocar afuera
    if (!objetivo.closest('.apple-menu, .menu-popover')) {
      if (estado.menuAbierto || estado.popover || !appleMenu.hidden) cerrarMenu();
    }
  });

  /* ------------------------------------------------------------------------
     Cambios (inputs), envíos (formularios) y teclado
     ------------------------------------------------------------------------ */
  desktop.addEventListener('input', (evento) => {
    const objetivo = evento.target;
    if (!(objetivo instanceof HTMLElement) || !winContent.contains(objetivo)) return;

    if (objetivo.matches('[data-notas-campo]')) {
      const nota = notaActiva();
      if (!nota) return;
      const campo = objetivo.dataset.notasCampo;
      nota[campo] = objetivo.value;
      nota.fecha = new Date().toISOString();
      guardarNotas();
      const fecha = winContent.querySelector('[data-notas-fecha]');
      if (fecha) fecha.textContent = `Editada ${A.fechaHoraNota(nota.fecha)}`;
    }
  });

  desktop.addEventListener('change', (evento) => {
    const objetivo = evento.target;
    if (!(objetivo instanceof HTMLInputElement) || !objetivo.matches('[data-ajuste]')) return;
    const clave = objetivo.dataset.ajuste;
    if (clave !== 'reloj24' && clave !== 'iconos') return;
    estado.ajustes[clave] = objetivo.checked;
    guardar(CLAVES.ajustes, estado.ajustes);
    aplicarAjustes();
    actualizarReloj();
    if (clave === 'reloj24') toast(objetivo.checked ? 'Reloj en formato de 24 horas.' : 'Reloj en formato de 12 horas.');
    else toast(objetivo.checked ? 'Íconos del escritorio visibles.' : 'Íconos del escritorio ocultos.');
  });

  desktop.addEventListener('submit', (evento) => {
    const form = evento.target;
    if (!(form instanceof HTMLFormElement) || !form.matches('[data-rec-form]')) return;
    evento.preventDefault();
    const campo = form.querySelector('[data-rec-input]');
    agregarRecordatorio(campo ? campo.value : '');
  });

  document.addEventListener('keydown', (evento) => {
    if (!estado.activo) return;
    if (evento.key === 'Escape') {
      if (estado.menuAbierto || estado.popover || !appleMenu.hidden) {
        cerrarMenu();
        appleMenuBtn.focus({ preventScroll: true });
      } else if (estado.launchpadAbierto) {
        ocultarLaunchpad();
      }
    }
  });

  /* Cierra menús si se toca afuera (incluye la barra de menús y el escritorio) */
  document.addEventListener('pointerdown', (evento) => {
    const objetivo = evento.target instanceof Element ? evento.target : null;
    if (!objetivo) return;
    if (objetivo.closest('.apple-menu, .menu-popover, #appleMenuBtn, .menubar__menu')) return;
    if (estado.menuAbierto || estado.popover || !appleMenu.hidden) cerrarMenu();
  });

  /* ------------------------------------------------------------------------
     Adaptación al cambiar tamaño / orientación
     ------------------------------------------------------------------------ */
  function alRedimensionar() {
    actualizarReloj();
    actualizarMagnificacion();
    if (win.classList.contains('is-dragged')) limpiarArrastre();
    cerrarMenu();
  }

  let temporizadorResize = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(temporizadorResize);
    temporizadorResize = window.setTimeout(alRedimensionar, 80);
  });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(alRedimensionar, 220);
  });

  /* ------------------------------------------------------------------------
     API para la sesión (app.js)
     ------------------------------------------------------------------------ */
  function iniciar({ usuario } = {}) {
    if (usuario) estado.usuario = usuario;
    estado.activo = true;
    aplicarAjustes();
    actualizarReloj();
    actualizarMagnificacion();

    if (!estado.sesionIniciada) {
      estado.sesionIniciada = true;
      openApp('safari');
    } else {
      if (estado.ventanaAbierta && estado.app) {
        win.hidden = true;
        void win.offsetWidth;
        pintarVentana();
        win.hidden = false;
      } else if (!estado.launchpadAbierto) {
        menubarApp.textContent = 'Finder';
      }
    }
  }

  function pausar() {
    estado.activo = false;
    cerrarMenu();
    limpiarMagnificacion();
    dock.classList.remove('is-magnify');
    pausarMusica();
  }

  function reiniciar() {
    estado.activo = false;
    cerrarMenu();
    pausarMusica();
    ocultarLaunchpad();
    if (!win.hidden) {
      win.hidden = true;
    }
    win.classList.remove('is-max');
    limpiarArrastre();
    estado.ventanaAbierta = false;
    estado.app = null;
    estado.maximizada = false;
    estado.sesionIniciada = false;
    estado.carpeta = 'Macintosh HD';

    estado.notas.activaId = null;
    estado.notas.vista = 'lista';
    estado.cal = { anio: hoy.getFullYear(), mes: hoy.getMonth(), seleccionada: A.isoLocal(hoy) };
    estado.musica = { reproduciendo: false, segundos: 0, duracion: DURACION_MUSICA, timer: null };

    dockItems.forEach((item) => {
      const id = item.dataset.app;
      item.classList.toggle('is-running', id === 'finder' || id === 'safari');
    });
    dock.scrollLeft = 0;
    menubarApp.textContent = 'Finder';
  }

  window.MacDesktop = { iniciar, pausar, reiniciar };

  /* ------------------------------------------------------------------------
     Arranque del módulo
     ------------------------------------------------------------------------ */
  cargarDatos();
  actualizarReloj();
  window.setInterval(actualizarReloj, 1000);
})();
