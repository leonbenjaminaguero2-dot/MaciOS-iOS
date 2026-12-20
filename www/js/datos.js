/* ==========================================================================
   macOS Móvil · Datos y plantillas de las apps (iconos, menús, Safari, Finder,
   Launchpad, Contactos, Acerca de y apps "Próximamente").
   ========================================================================== */

(() => {
  'use strict';

  function esc(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     Apps instaladas
     ------------------------------------------------------------------------ */
  const APPS = {
    finder:        { nombre: 'Finder', tipo: 'img', icono: 'iconos/finder.png' },
    launchpad:     { nombre: 'Launchpad', tipo: 'img', icono: 'iconos/launchpad.png' },
    safari:        { nombre: 'Safari', tipo: 'img', icono: 'iconos/safari.png' },
    mensajes:      { nombre: 'Mensajes', tipo: 'img', icono: 'iconos/messages.png', desc: 'Chateá con tus contactos desde la Mac. La mensajería llega en una próxima actualización.' },
    mail:          { nombre: 'Mail', tipo: 'img', icono: 'iconos/mail.png', desc: 'Tu correo ordenado y al día. Próximamente vas a poder conectar tu cuenta.' },
    mapas:         { nombre: 'Mapas', tipo: 'img', icono: 'iconos/maps.png', desc: 'Explorá el mapa, encontrá lugares y armá rutas. Muy pronto.' },
    fotos:         { nombre: 'Fotos', tipo: 'img', icono: 'iconos/photos.png', desc: 'Tus recuerdos van a vivir acá, con álbumes y recuerdos inteligentes.' },
    facetime:      { nombre: 'FaceTime', tipo: 'img', icono: 'iconos/facetime.png', desc: 'Videollamadas con quien quieras, desde donde estés. Próximamente.' },
    calendario:    { nombre: 'Calendario', tipo: 'replica', replica: 'cal' },
    contactos:     { nombre: 'Contactos', tipo: 'replica', replica: 'contactos' },
    recordatorios: { nombre: 'Recordatorios', tipo: 'img', icono: 'iconos/reminders.png' },
    notas:         { nombre: 'Notas', tipo: 'img', icono: 'iconos/notes.png' },
    musica:        { nombre: 'Música', tipo: 'img', icono: 'iconos/music.png' },
    podcasts:      { nombre: 'Podcasts', tipo: 'img', icono: 'iconos/podcasts.png', desc: 'Tus programas favoritos, siempre a mano. Próximamente.' },
    tv:            { nombre: 'TV', tipo: 'img', icono: 'iconos/tv.png', desc: 'Series y películas en un solo lugar. Próximamente.' },
    appstore:      { nombre: 'App Store', tipo: 'img', icono: 'iconos/appstore.png', desc: 'Descubrí apps para tu Mac. La tienda llega en la próxima versión.' },
    ajustes:       { nombre: 'Ajustes del Sistema', tipo: 'img', icono: 'iconos/system-preferences.png' },
    descargas:     { nombre: 'Descargas', tipo: 'aux', icono: 'iconos/ws-folder.svg' },
    papelera:      { nombre: 'Papelera', tipo: 'aux', icono: 'iconos/ws-trash-full.svg' },
    acerca:        { nombre: 'Acerca de este Mac', tipo: 'img', icono: 'iconos/finder.png', oculta: true },
  };

  const ORDEN_LAUNCHPAD = [
    'finder', 'safari', 'mensajes', 'mail', 'mapas', 'fotos', 'facetime',
    'calendario', 'contactos', 'recordatorios', 'notas', 'musica', 'podcasts',
    'tv', 'appstore', 'ajustes',
  ];

  /* ------------------------------------------------------------------------
     Réplicas vectoriales de Calendario y Contactos (con IDs únicos)
     ------------------------------------------------------------------------ */
  function svgCalendario(id) {
    const p = `cal-${id}`;
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <clipPath id="${p}-clip"><rect x=".5" y=".5" width="63" height="63" rx="15"/></clipPath>
          <linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffffff"/><stop offset=".68" stop-color="#f6f7f9"/><stop offset="1" stop-color="#e5e8ee"/>
          </linearGradient>
          <linearGradient id="${p}-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff6c60"/><stop offset=".55" stop-color="#fa4a3f"/><stop offset="1" stop-color="#ef3329"/>
          </linearGradient>
        </defs>
        <g clip-path="url(#${p}-clip)">
          <rect x=".5" y=".5" width="63" height="63" fill="url(#${p}-bg)"/>
          <path d="M.5 15.5A15 15 0 0 1 15.5.5h33a15 15 0 0 1 15 15V21H.5z" fill="url(#${p}-red)"/>
          <path d="M.5 15.5A15 15 0 0 1 15.5.5h33a15 15 0 0 1 15 15" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>
          <text x="32" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff" letter-spacing=".7">DIC</text>
          <text x="32" y="52.5" text-anchor="middle" font-size="33.5" font-weight="500" fill="#1d1d1f" letter-spacing="-1.2">19</text>
        </g>
        <rect x=".75" y=".75" width="62.5" height="62.5" rx="14.8" fill="none" stroke="rgba(0,0,0,.1)" stroke-width=".7"/>
      </svg>`;
  }

  function svgContactos(id) {
    const p = `ct-${id}`;
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <clipPath id="${p}-clip"><rect x=".5" y=".5" width="63" height="63" rx="15"/></clipPath>
          <clipPath id="${p}-circle"><circle cx="31.5" cy="33" r="18"/></clipPath>
          <linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#dcb992"/><stop offset=".55" stop-color="#c89b6c"/><stop offset="1" stop-color="#aa7949"/>
          </linearGradient>
          <radialGradient id="${p}-light" cx="32%" cy="16%" r="85%">
            <stop offset="0" stop-color="#f8e3c9" stop-opacity=".62"/><stop offset=".55" stop-color="#f8e3c9" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g clip-path="url(#${p}-clip)">
          <rect x=".5" y=".5" width="63" height="63" fill="url(#${p}-bg)"/>
          <rect x=".5" y=".5" width="63" height="63" fill="url(#${p}-light)"/>
          <rect x="59" y="8.5" width="6.5" height="9" rx="1.8" fill="#3aa0ff"/>
          <rect x="59" y="19.5" width="6.5" height="9" rx="1.8" fill="#ff9f0a"/>
          <rect x="59" y="30.5" width="6.5" height="9" rx="1.8" fill="#34c759"/>
          <rect x="59" y="41.5" width="6.5" height="9" rx="1.8" fill="#ff453a"/>
          <circle cx="31.5" cy="33" r="18" fill="rgba(92,58,26,.16)"/>
          <g clip-path="url(#${p}-circle)" fill="#7a5330">
            <circle cx="31.5" cy="28.3" r="6.3"/>
            <path d="M15.5 54.5c0-9.8 7-15.4 16-15.4s16 5.6 16 15.4z"/>
          </g>
          <circle cx="31.5" cy="33" r="18" fill="none" stroke="#6c4724" stroke-width="2" opacity=".8"/>
        </g>
        <rect x=".75" y=".75" width="62.5" height="62.5" rx="14.8" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".8"/>
      </svg>`;
  }

  function iconoApp(id, contexto = 'lp') {
    const app = APPS[id];
    if (!app) return '';
    if (app.tipo === 'img') {
      return `<span class="app-icon app-icon--img"><img src="${app.icono}" alt="" draggable="false"></span>`;
    }
    if (app.tipo === 'aux') {
      return `<span class="app-icon app-icon--aux"><img src="${app.icono}" alt="" draggable="false"></span>`;
    }
    if (app.replica === 'cal') {
      return `<span class="app-icon app-icon--replica">${svgCalendario(`${contexto}-${id}`)}</span>`;
    }
    return `<span class="app-icon app-icon--replica">${svgContactos(`${contexto}-${id}`)}</span>`;
  }

  /* ------------------------------------------------------------------------
     Launchpad
     ------------------------------------------------------------------------ */
  function renderLaunchpad() {
    return ORDEN_LAUNCHPAD.map((id) => `
      <button class="lp-app" type="button" data-app="${id}" aria-label="${APPS[id].nombre}">
        ${iconoApp(id, 'lp')}
        <span class="lp-app__name">${APPS[id].nombre}</span>
      </button>`).join('');
  }

  /* ------------------------------------------------------------------------
     Safari · página de inicio
     ------------------------------------------------------------------------ */
  const SVG_APPLE = '<svg viewBox="0 0 384 512" aria-hidden="true"><use href="#apple-logo"/></svg>';
  const SVG_ICLOUD = (color) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M21 47h24a9.2 9.2 0 0 0 1.6-18.2A13.2 13.2 0 0 0 21.4 25 11 11 0 0 0 21 47z" fill="${color}"/></svg>`;
  const SVG_YOUTUBE_MINI = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="15" width="48" height="34" rx="10" fill="#ff0033"/><path d="M27 24.5v15l13-7.5z" fill="#fff"/></svg>';
  const SVG_YOUTUBE_BIG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="15" width="46" height="34" rx="10" fill="#ff0033"/><path d="M27 24v16l14-8z" fill="#fff"/></svg>';
  const SVG_GITHUB_MINI = '<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 22 14 32l10 10M40 22l10 10-10 10"/></svg>';
  const SVG_GITHUB_BIG = '<svg class="g46" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 21 12 32l11 11M41 21l11 11-11 11"/></svg>';
  const SVG_MAPAS_BIG = `<svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill="#9bdc7c"/>
      <path d="M0 0h23L11 30 0 38z" fill="#7fd0a0" opacity=".8"/>
      <path d="M40 64h24V30L44 46z" fill="#c3e690" opacity=".85"/>
      <path d="M-4 46C12 44 22 26 68 22" fill="none" stroke="#46a7ff" stroke-width="9" opacity=".92"/>
      <path d="M6 68C20 50 42 44 68 40" fill="none" stroke="#ffe27a" stroke-width="4"/>
      <path d="M44-2C40 14 34 22 26 28" fill="none" stroke="#f7f3e8" stroke-width="3" opacity=".85"/>
      <circle cx="43" cy="22" r="7.2" fill="#ff3b30" stroke="#fff" stroke-width="2.6"/>
      <circle cx="43" cy="22" r="2.2" fill="#fff"/>
    </svg>`;
  const SVG_MUSICA_BIG = '<svg class="g46" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M26 42V20l18-4v22"/><circle cx="21.5" cy="43.5" r="5" fill="#fff" stroke="none"/><circle cx="39.5" cy="39.5" r="5" fill="#fff" stroke="none"/></svg>';
  const SVG_CLIMA_BIG = '<svg class="g46" viewBox="0 0 64 64" aria-hidden="true"><circle cx="23" cy="24" r="8.5" fill="#ffd60a"/><path d="M27 46h20a8.5 8.5 0 0 0 1.3-16.9A11.6 11.6 0 0 0 25.6 27 9.6 9.6 0 0 0 27 46z" fill="#fff"/></svg>';
  const SVG_APPSTORE_BIG = '<svg class="g46" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 47 32 20l14 27M22.5 38.5h19"/></svg>';
  const SVG_DOC_MINI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 4h9l4 4v12H6z" stroke-linejoin="round"/><path d="M9 12h7M9 16h5"/></svg>';
  const SVG_ESCUDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 19 6v5.5c0 4.2-2.8 7.3-7 9.1-4.2-1.8-7-4.9-7-9.1V6z"/><path d="m8.8 12.1 2.2 2.2 4.2-4.5" stroke-linecap="round"/></svg>';

  const FAVORITOS = [
    { nombre: 'Apple', url: 'https://www.apple.com/es/', icono: `<span class="fav-tile__icon fa-apple">${SVG_APPLE}</span>` },
    { nombre: 'iCloud', url: 'https://www.icloud.com/', icono: `<span class="fav-tile__icon fa-icloud">${SVG_ICLOUD('#2e9bff')}</span>` },
    { nombre: 'Google', url: 'https://www.google.com/', icono: '<span class="fav-tile__icon fa-google"><span class="glyph glyph--google-big">G</span></span>' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/', icono: `<span class="fav-tile__icon fa-youtube">${SVG_YOUTUBE_BIG}</span>` },
    { nombre: 'Wikipedia', url: 'https://es.wikipedia.org/', icono: '<span class="fav-tile__icon fa-wiki">W</span>' },
    { nombre: 'GitHub', url: 'https://github.com/', icono: `<span class="fav-tile__icon fa-github">${SVG_GITHUB_BIG}</span>` },
    { nombre: 'X', url: 'https://x.com/', icono: '<span class="fav-tile__icon fa-x"><span class="glyph">X</span></span>' },
    { nombre: 'Mapas', url: 'https://maps.google.com/', icono: `<span class="fav-tile__icon icon-mapas">${SVG_MAPAS_BIG}</span>` },
    { nombre: 'Música', url: 'https://music.apple.com/', icono: `<span class="fav-tile__icon" style="background:linear-gradient(180deg,#fc5c7d 0%,#e8284f 100%)">${SVG_MUSICA_BIG}</span>` },
    { nombre: 'Noticias', url: 'https://www.apple.com/es/newsroom/', icono: '<span class="fav-tile__icon fa-noticias"><span class="glyph">N</span></span>' },
    { nombre: 'Clima', url: 'https://weather.com/es-AR/', icono: `<span class="fav-tile__icon" style="background:linear-gradient(180deg,#3aa8ff 0%,#0a66e8 100%)">${SVG_CLIMA_BIG}</span>` },
    { nombre: 'App Store', url: 'https://www.apple.com/es/app-store/', icono: `<span class="fav-tile__icon" style="background:linear-gradient(180deg,#2ea7ff 0%,#0a6cff 100%)">${SVG_APPSTORE_BIG}</span>` },
  ];

  const SIDEBAR_FAVORITOS = [
    { nombre: 'Apple', url: 'https://www.apple.com/es/', mini: `<span class="mini mini--apple">${SVG_APPLE}</span>` },
    { nombre: 'iCloud', url: 'https://www.icloud.com/', mini: `<span class="mini mini--icloud">${SVG_ICLOUD('#fff')}</span>` },
    { nombre: 'Google', url: 'https://www.google.com/', mini: '<span class="mini mini--google"><span class="glyph glyph--google">G</span></span>' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/', mini: `<span class="mini mini--youtube">${SVG_YOUTUBE_MINI}</span>` },
    { nombre: 'Wikipedia', url: 'https://es.wikipedia.org/', mini: '<span class="mini mini--wiki">W</span>' },
    { nombre: 'GitHub', url: 'https://github.com/', mini: `<span class="mini mini--github">${SVG_GITHUB_MINI}</span>` },
    { nombre: 'X', url: 'https://x.com/', mini: '<span class="mini mini--x">X</span>' },
  ];

  const SIDEBAR_LECTURA = [
    { nombre: 'Novedades de Apple', url: 'https://www.apple.com/es/newsroom/' },
    { nombre: 'Guía rápida de Safari', url: 'https://support.apple.com/es-es/guide/safari/welcome/mac' },
    { nombre: 'Fondos de pantalla para Mac', url: 'https://www.apple.com/es/mac/' },
  ];

  const SUGERIDOS = [
    { nombre: 'Apple', detalle: 'Novedades de Apple', url: 'https://www.apple.com/es/', thumb: `<span class="sug-thumb sug-thumb--apple">${SVG_APPLE}</span>` },
    { nombre: 'Noticias', detalle: 'Resumen del día', url: 'https://www.apple.com/es/newsroom/', thumb: '<span class="sug-thumb sug-thumb--news"><span class="glyph">N</span></span>' },
    { nombre: 'Clima', detalle: 'Sábado soleado', url: 'https://weather.com/es-AR/', thumb: `<span class="sug-thumb sug-thumb--clima">${SVG_CLIMA_BIG}</span>` },
  ];

  function renderSafari() {
    const favs = FAVORITOS.map((f) => `
      <a class="fav-tile" href="${f.url}" target="_blank" rel="noopener noreferrer">
        ${f.icono}
        <span>${f.nombre}</span>
      </a>`).join('');

    const sideFavs = SIDEBAR_FAVORITOS.map((f, i) => `
      <li class="${i === 0 ? 'is-selected' : ''}"><a href="${f.url}" target="_blank" rel="noopener noreferrer">${f.mini}${f.nombre}</a></li>`).join('');

    const sideLectura = SIDEBAR_LECTURA.map((f) => `
      <li><a href="${f.url}" target="_blank" rel="noopener noreferrer"><span class="mini mini--doc">${SVG_DOC_MINI}</span>${f.nombre}</a></li>`).join('');

    const sugeridos = SUGERIDOS.map((s) => `
      <a class="sug-card" href="${s.url}" target="_blank" rel="noopener noreferrer">
        ${s.thumb}
        <span class="sug-meta"><strong>${s.nombre}</strong><span>${s.detalle}</span></span>
      </a>`).join('');

    return `
      <section class="safari" id="safariRoot" aria-label="Safari">
        <button class="safari__scrim" type="button" data-safari="closeSidebar" aria-label="Cerrar barra lateral" tabindex="-1"></button>

        <aside class="safari__sidebar" aria-label="Barra lateral de Safari">
          <div class="sidebar__top">
            <div class="traffic" aria-hidden="true"><span class="tl tl--close"></span><span class="tl tl--min"></span><span class="tl tl--max"></span></div>
          </div>
          <div class="sidebar__tabs" aria-hidden="true">
            <span class="side-tab is-active"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.2 3h11.6A2.2 2.2 0 0 1 20 5.2v13.6A2.2 2.2 0 0 1 17.8 21H6.2A2.2 2.2 0 0 1 4 18.8V5.2A2.2 2.2 0 0 1 6.2 3zm3 2.6a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM9 10.6a1.2 1.2 0 0 0 0 2.4h6.2a1.2 1.2 0 0 0 0-2.4zm0 3.9a1.2 1.2 0 0 0 0 2.4h4.2a1.2 1.2 0 0 0 0-2.4z"/></svg></span>
            <span class="side-tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="7.5" y="3.5" width="13" height="13" rx="2.8"/><path d="M16.8 20H6.3a2.8 2.8 0 0 1-2.8-2.8V7.2" stroke-linecap="round"/></svg></span>
            <span class="side-tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5c2.8-1.4 5.6-1.4 8.5 0 2.9-1.4 5.7-1.4 8.5 0v11c-2.8-1.4-5.6-1.4-8.5 0-2.9-1.4-5.7-1.4-8.5 0z"/><path d="M12 6.5v11"/></svg></span>
            <span class="side-tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.2 19 6v5.5c0 4.2-2.8 7.3-7 9.1-4.2-1.8-7-4.9-7-9.1V6z"/></svg></span>
          </div>

          <div class="sidebar__title">Favoritos</div>
          <ul class="side-list">${sideFavs}</ul>

          <div class="sidebar__title">Lectura</div>
          <ul class="side-list side-list--reading">${sideLectura}</ul>

          <div class="side-privacy">
            <span class="side-privacy__icon">${SVG_ESCUDO}</span>
            <div>
              <strong>Informe de privacidad</strong>
              <span>27 rastreadores bloqueados</span>
            </div>
          </div>
        </aside>

        <div class="main-col">
          <div class="toolbar" role="toolbar" aria-label="Barra de herramientas de Safari">
            <div class="toolbar__left">
              <button class="tb-btn tb-btn--sidebar" type="button" data-safari="toggleSidebar" aria-label="Mostrar barra lateral">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="3.2"/><path d="M9.2 4.8v14.4"/><rect x="4.6" y="6.1" width="3.2" height="11.8" rx="1.6" fill="currentColor" stroke="none" opacity=".85"/></svg>
              </button>
              <button class="tb-btn is-dim" type="button" data-safari="back" aria-label="Atrás">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>
              </button>
              <button class="tb-btn is-dim tb-btn--hide-sm" type="button" data-safari="forward" aria-label="Adelante">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>
              </button>
            </div>

            <div class="addressbar" title="apple.com/es">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 19 6v5.5c0 4.2-2.8 7.3-7 9.1-4.2-1.8-7-4.9-7-9.1V6z"/></svg>
              <span class="addressbar__url"><strong>apple.com</strong><span>/es</span></span>
              <button class="tb-btn tb-btn--reload" type="button" data-safari="reload" aria-label="Recargar página">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.3"/><path d="M19.5 4.4v4.3h-4.3"/></svg>
              </button>
            </div>

            <div class="toolbar__right">
              <button class="tb-btn" type="button" data-safari="share" aria-label="Compartir">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6v10.8M8 7.1l4-3.7 4 3.7"/><path d="M7 11.4H5.8A1.8 1.8 0 0 0 4 13.2v4.9A1.8 1.8 0 0 0 5.8 20h12.4a1.8 1.8 0 0 0 1.8-1.9v-4.9a1.8 1.8 0 0 0-1.8-1.8H17"/></svg>
              </button>
              <button class="tb-btn" type="button" data-safari="newtab" aria-label="Nueva pestaña">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              </button>
              <button class="tb-btn tb-btn--hide-sm" type="button" data-safari="tabs" aria-label="Ver pestañas">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="7.5" y="4" width="12.5" height="12.5" rx="2.8"/><path d="M16.5 20H6.3a2.3 2.3 0 0 1-2.3-2.3V8.2" stroke-linecap="round"/></svg>
              </button>
            </div>
          </div>

          <main class="startpage" aria-label="Página de inicio de Safari">
            <div class="startpage__inner">
              <h2>Favoritos</h2>
              <div class="fav-grid">${favs}</div>

              <div class="section">
                <h2>Informe de privacidad</h2>
                <div class="privacy-card">
                  <span class="privacy-card__icon">${SVG_ESCUDO}</span>
                  <div class="privacy-card__text">
                    <strong>27 rastreadores bloqueados</strong>
                    <span>En los últimos 7 días · Safari protegió tu navegación</span>
                  </div>
                  <div class="bars" aria-hidden="true"><i style="height:11px"></i><i style="height:19px"></i><i style="height:15px"></i><i style="height:26px"></i><i style="height:20px"></i><i style="height:32px"></i><i style="height:24px"></i></div>
                </div>
              </div>

              <div class="section">
                <h2>Sugeridos</h2>
                <div class="sug-grid">${sugeridos}</div>
              </div>
            </div>
          </main>
        </div>
      </section>`;
  }

  /* ------------------------------------------------------------------------
     Finder · sistema de archivos de la demo
     ------------------------------------------------------------------------ */
  const ARCHIVOS = {
    'Macintosh HD': [
      { tipo: 'carpeta', nombre: 'Documentos', meta: '4 documentos', ir: 'Documentos' },
      { tipo: 'carpeta', nombre: 'Capturas', meta: '3 imágenes', ir: 'Capturas' },
      { tipo: 'carpeta', nombre: 'Descargas', meta: '3 elementos', ir: 'Descargas' },
      { tipo: 'carpeta', nombre: 'Escritorio', meta: 'Macintosh HD, Documentos, Capturas', ir: 'Escritorio' },
      { tipo: 'carpeta', nombre: 'Papelera', meta: 'Vacía', ir: 'Papelera' },
    ],
    'Escritorio': [
      { tipo: 'equipo', nombre: 'Macintosh HD', meta: 'Disco de inicio', ir: 'Macintosh HD' },
      { tipo: 'carpeta', nombre: 'Documentos', meta: '4 documentos', ir: 'Documentos' },
      { tipo: 'carpeta', nombre: 'Capturas', meta: '3 imágenes', ir: 'Capturas' },
    ],
    'Documentos': [
      { tipo: 'txt', nombre: 'Bienvenido a macOS.txt', meta: 'Documento de texto', nota: 'bienvenido' },
      { tipo: 'txt', nombre: 'Atajos de macOS.txt', meta: 'Documento de texto', nota: 'atajos' },
      { tipo: 'txt', nombre: 'Ideas para la app.txt', meta: 'Documento de texto', nota: 'ideas' },
      { tipo: 'txt', nombre: 'Receta de milanesa.txt', meta: 'Documento de texto', nota: 'milanesa' },
    ],
    'Capturas': [
      { tipo: 'img', nombre: 'Escritorio macOS.png', meta: 'PNG · 1,0 MB', aviso: 'Las capturas se guardan en la app Fotos.' },
      { tipo: 'img', nombre: 'Inicio de sesión.png', meta: 'PNG · 820 KB', aviso: 'Las capturas se guardan en la app Fotos.' },
      { tipo: 'img', nombre: 'Fondo azul.png', meta: 'PNG · 2,4 MB', aviso: 'Las capturas se guardan en la app Fotos.' },
    ],
    'Descargas': [
      { tipo: 'apk', nombre: 'macOS-Movil.apk', meta: 'APK · 18,4 MB', aviso: 'Compilalo con GitHub Actions y descargalo en tu Android.' },
      { tipo: 'img', nombre: 'fondo-azul.png', meta: 'PNG · 2,4 MB', aviso: 'Vista previa no disponible en esta demo.' },
      { tipo: 'txt', nombre: 'notas-del-proyecto.txt', meta: 'Documento de texto', nota: 'ideas' },
    ],
    'Papelera': [],
  };

  const COLOR_ARCHIVO = { txt: '#3b9cff', img: '#30d158', apk: '#a678ff', doc: '#5aa9ff' };

  function iconoArchivo(tipo) {
    if (tipo === 'carpeta') return '<img src="iconos/ws-folder.svg" alt="" draggable="false">';
    if (tipo === 'equipo') return '<img src="iconos/ws-harddisk.svg" alt="" draggable="false">';
    const color = COLOR_ARCHIVO[tipo] || '#3b9cff';
    const marca = tipo === 'img'
      ? `<circle cx="19" cy="29" r="3" fill="#fff" opacity=".9"/><path d="M13 39l7-7 5 5 4-4 6 6z" fill="#fff" opacity=".85"/>`
      : `<path d="M16 28h16M16 33h16M16 38h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>`;
    return `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M12 5h16l10 10v25a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#f4f6fb"/>
        <path d="M28 5l10 10H31a3 3 0 0 1-3-3z" fill="#c9d0e0"/>
        <rect x="9" y="23" width="30" height="20" rx="3" fill="${color}" opacity=".16"/>
        ${marca}
      </svg>`;
  }

  function renderFinder(carpeta) {
    const archivos = ARCHIVOS[carpeta] || [];
    const secciones = ['Macintosh HD', 'Documentos', 'Capturas', 'Descargas', 'Escritorio', 'Papelera'];
    const iconos = {
      'Macintosh HD': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="5" width="16" height="6" rx="2"/><rect x="4" y="13" width="16" height="6" rx="2"/><circle cx="8" cy="8" r=".8" fill="currentColor"/><circle cx="8" cy="16" r=".8" fill="currentColor"/></svg>',
      'Documentos': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 7.2a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v8.2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>',
      'Capturas': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="6" width="17" height="13" rx="2.5"/><circle cx="12" cy="12.5" r="3.2"/><path d="M8 6l1.4-2h5.2L16 6" stroke-linecap="round"/></svg>',
      'Descargas': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11 12 15.5 16.5 11"/><path d="M5 19.5h14"/></svg>',
      'Escritorio': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16.5V20" stroke-linecap="round"/></svg>',
      'Papelera': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9.5 7V4.8h5V7M7 7l.8 12.2a1.8 1.8 0 0 0 1.8 1.8h4.8a1.8 1.8 0 0 0 1.8-1.8L17 7"/></svg>',
    };

    const chips = secciones.map((s) => {
      const activo = s === carpeta || (carpeta === 'Escritorio' && s === 'Escritorio');
      return `<button type="button" class="${activo ? 'is-active' : ''}" data-finder="${s}" aria-current="${activo ? 'page' : 'false'}">${iconos[s]}<span>${s === 'Macintosh HD' ? 'Inicio' : s}</span></button>`;
    }).join('');

    let contenido;
    if (archivos.length === 0) {
      contenido = `
        <div class="finder-empty">
          <img src="iconos/ws-trash-full.svg" alt="" draggable="false">
          <strong>La papelera está vacía</strong>
          <span>Cuando borres algo, va a aparecer acá.</span>
        </div>`;
    } else {
      const filas = archivos.map((a, i) => `
        <button class="finder-item" type="button" data-finder-item="${carpeta}|${i}">
          <span class="finder-item__icon">${iconoArchivo(a.tipo)}</span>
          <span class="finder-item__name">${a.nombre}</span>
          <span class="finder-item__meta">${a.meta}</span>
        </button>`).join('');
      contenido = `<div class="finder__grid">${filas}</div>`;
    }

    const cantidad = archivos.length === 1 ? '1 elemento' : `${archivos.length} elementos`;
    return `
      <div class="finder">
        <aside class="finder__side" aria-label="Lugares">${chips}</aside>
        <div class="finder__main">
          <div class="finder__head"><h3>${carpeta}</h3><span>${cantidad}</span></div>
          ${contenido}
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Contactos · Acerca de · Apps "Próximamente"
     ------------------------------------------------------------------------ */
  function renderContacto() {
    const sesion = window.MacSesion || {};
    const nombreTexto = String(sesion.usuario || 'Invitado');
    const nombre = esc(nombreTexto);
    const inicial = esc(sesion.inicial || Array.from(nombreTexto)[0]?.toLocaleUpperCase('es-AR') || '?');
    const usuarioCorreo = nombreTexto
      .toLocaleLowerCase('es-AR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '') || 'yo';
    const correo = esc(`${usuarioCorreo}@icloud.com`);
    return `
      <div class="contacto">
        <article class="contacto__card">
          <span class="contacto__avatar" aria-hidden="true">${inicial}</span>
          <h3>${nombre}</h3>
          <span class="contacto__rol">Mi tarjeta · macOS Móvil</span>
          <div class="contacto__datos">
            <div class="contacto__dato">
              <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.6 3.8h3l1.5 4-2 1.4a12 12 0 0 0 5.7 5.7l1.4-2 4 1.5v3a1.8 1.8 0 0 1-2 1.8A16 16 0 0 1 4.8 5.8a1.8 1.8 0 0 1 1.8-2z"/></svg></span>
              <div><small>Teléfono</small><strong>+54 9 11 5555-2026</strong></div>
            </div>
            <div class="contacto__dato">
              <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2.6"/><path d="m4.5 7.5 7.5 6 7.5-6" stroke-linecap="round"/></svg></span>
              <div><small>Correo</small><strong>${correo}</strong></div>
            </div>
            <div class="contacto__dato">
              <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2" stroke-linecap="round"/></svg></span>
              <div><small>Notas</small><strong>Dueño de esta Mac desde 2026</strong></div>
            </div>
          </div>
          <div class="contacto__acciones">
            <button type="button" data-ir="mensajes">Mensaje</button>
            <button type="button" data-ir="mail">Correo</button>
          </div>
        </article>
      </div>`;
  }

  function renderAcerca() {
    const sesion = window.MacSesion || {};
    const nombre = esc(String(sesion.usuario || 'tu Mac'));
    return `
      <div class="acerca">
        <svg class="acerca__logo" viewBox="0 0 384 512" aria-hidden="true"><use href="#apple-logo"/></svg>
        <h3>macOS Móvil</h3>
        <span class="acerca__ver">Versión 1.0 · Hecho para ${nombre}</span>
        <div class="acerca__specs">
          <div class="acerca__spec"><span>Modelo</span><strong>MacBook de Bolsillo (2026)</strong></div>
          <div class="acerca__spec"><span>Chip</span><strong>Apple A-Serie · 8 GB</strong></div>
          <div class="acerca__spec"><span>Almacenamiento</span><strong>Macintosh HD · 256 GB</strong></div>
          <div class="acerca__spec"><span>Sistema</span><strong>macOS Móvil 1.0</strong></div>
        </div>
        <p class="acerca__nota">Hecho con HTML, CSS y JavaScript. Se puede compilar como app de Android con Capacitor desde GitHub Actions e instalarse como app en el celular.</p>
      </div>`;
  }

  function renderGenerico(id) {
    const app = APPS[id];
    return `
      <div class="generico">
        ${iconoApp(id, 'gen')}
        <h3>${app.nombre}</h3>
        <p>${app.desc || 'Esta app todavía no está disponible.'}</p>
        <span class="generico__badge">Próximamente</span>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Menús de la barra (se muestran en tablet / compu)
     ------------------------------------------------------------------------ */
  const MENUS = {
    archivo: {
      titulo: 'Archivo',
      items: [
        { etiqueta: 'Nueva ventana de Safari', atajo: '⌘N', accion: 'nueva-ventana' },
        { etiqueta: 'Nueva nota', atajo: '⌘⇧N', accion: 'nueva-nota' },
        { separador: true },
        { etiqueta: 'Cerrar ventana', atajo: '⌘W', accion: 'cerrar-ventana' },
      ],
    },
    edicion: {
      titulo: 'Edición',
      items: [
        { etiqueta: 'Copiar dirección de Safari', atajo: '⌘C', accion: 'copiar-url' },
        { etiqueta: 'Seleccionar todo', atajo: '⌘A', accion: 'seleccionar-todo' },
      ],
    },
    visualizacion: {
      titulo: 'Visualización',
      items: [
        { etiqueta: 'Mostrar / ocultar barra lateral', accion: 'toggle-sidebar' },
        { etiqueta: 'Pantalla completa', atajo: '⌃⌘F', accion: 'pantalla-completa' },
      ],
    },
    historial: {
      titulo: 'Historial',
      items: [
        { etiqueta: 'Vista de inicio', accion: 'inicio' },
        { etiqueta: 'Recargar página', atajo: '⌘R', accion: 'recargar' },
      ],
    },
    marcadores: {
      titulo: 'Marcadores',
      items: [
        { etiqueta: 'Apple', accion: 'abrir-url', url: 'https://www.apple.com/es/' },
        { etiqueta: 'GitHub', accion: 'abrir-url', url: 'https://github.com/' },
        { etiqueta: 'Wikipedia', accion: 'abrir-url', url: 'https://es.wikipedia.org/' },
      ],
    },
    ventana: {
      titulo: 'Ventana',
      items: [
        { etiqueta: 'Minimizar', atajo: '⌘M', accion: 'minimizar' },
        { etiqueta: 'Zoom', accion: 'zoom' },
      ],
    },
    ayuda: {
      titulo: 'Ayuda',
      items: [
        { etiqueta: 'Ayuda de macOS', accion: 'ayuda' },
        { etiqueta: 'Acerca de este Mac', accion: 'acerca' },
      ],
    },
  };

  /* ------------------------------------------------------------------------
     Datos iniciales de las apps
     ------------------------------------------------------------------------ */
  const NOTAS_PREDETERMINADAS = [
    {
      id: 'bienvenido',
      titulo: 'Bienvenido a macOS Móvil',
      cuerpo: '¡Hola!\n\nEsta es tu Mac de bolsillo. Arrancá con la manzana, creá tu cuenta con nombre y PIN, y disfrutá del escritorio con Safari, Notas, Calendario y Recordatorios.\n\nTodo lo que escribas acá se guarda en tu celular.',
      fecha: '2026-12-19T20:52:00',
    },
    {
      id: 'atajos',
      titulo: 'Atajos de macOS',
      cuerpo: 'En la compu:\n• Enter avanza al siguiente campo y luego inicia sesión.\n• Tab cambia entre Nombre y Contraseña.\n• Esc borra el campo activo.\n\nEn el escritorio:\n• Tocá un ícono del Dock para abrir una app.\n• Los tres botones de la ventana sirven para cerrar, minimizar y maximizar.\n• Mantené apretada la barra de la ventana para moverla.',
      fecha: '2026-12-19T20:40:00',
    },
    {
      id: 'ideas',
      titulo: 'Ideas para la app',
      cuerpo: '1. Compilar el APK de Android con GitHub Actions.\n2. Instalarla como app en el celular (PWA) desde GitHub Pages.\n3. Cambiar el nombre y la contraseña de ingreso en www/js/app.js.\n4. Sumar más apps al escritorio cuando quieras.',
      fecha: '2026-12-19T19:15:00',
    },
    {
      id: 'milanesa',
      titulo: 'Receta de milanesa',
      cuerpo: 'Ingredientes:\n• 4 bifes de nalga finitos\n• 2 huevos, ajo y perejil\n• Pan rallado c/n\n• Sal y pimienta\n\nPaso a paso:\n1. Batir los huevos con el ajo, el perejil, sal y pimienta.\n2. Pasar los bifes por huevo y después por pan rallado.\n3. Freír en aceite bien caliente hasta que estén dorados.\n4. Servir con puré o papas fritas. ¡Y limón!',
      fecha: '2026-12-18T21:10:00',
    },
  ];

  const RECORDATORIOS_PREDETERMINADOS = [
    { id: 'r1', texto: 'Probar la app en el celular', hecho: false },
    { id: 'r2', texto: 'Compilar el APK en GitHub Actions', hecho: false },
    { id: 'r3', texto: 'Ponerle mi fondo de pantalla favorito', hecho: true },
  ];

  window.MacDatos = {
    APPS,
    ORDEN_LAUNCHPAD,
    MENUS,
    ARCHIVOS,
    NOTAS_PREDETERMINADAS,
    RECORDATORIOS_PREDETERMINADOS,
    iconoApp,
    svgCalendario,
    svgContactos,
    renderLaunchpad,
    renderSafari,
    renderFinder,
    renderContacto,
    renderAcerca,
    renderGenerico,
  };
})();
