/* ==========================================================================
   macOS Móvil · Plantillas dinámicas: Notas, Calendario, Recordatorios,
   Ajustes del Sistema y Música.
   ========================================================================== */

(() => {
  'use strict';

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  function esc(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function capitalizar(texto) {
    return texto.charAt(0).toLocaleUpperCase('es-AR') + texto.slice(1);
  }

  function isoLocal(fecha) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function fechaDesdeIso(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function fechaLarga(fecha) {
    try {
      const texto = new Intl.DateTimeFormat('es-AR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      }).format(fecha);
      return capitalizar(texto.replace(/\s+/g, ' '));
    } catch (e) {
      return `${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
    }
  }

  function fechaHoraNota(iso) {
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return 'Recién editada';
    try {
      const texto = new Intl.DateTimeFormat('es-AR', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(fecha);
      return texto.replace(/\s+/g, ' ').replace(/\.$/, '');
    } catch (e) {
      return fecha.toLocaleString('es-AR');
    }
  }

  /* ========================================================================
     Notas
     ======================================================================== */
  function renderNotas(estado) {
    const { lista: notas, activaId, vista } = estado;
    const activa = notas.find((n) => n.id === activaId) || null;

    const tarjetas = notas.length
      ? notas.map((n) => {
        const preview = (n.cuerpo || '').replace(/\s+/g, ' ').trim();
        return `
          <button class="nota-card ${n.id === activaId ? 'is-active' : ''}" type="button" data-notas-abrir="${esc(n.id)}">
            <strong>${esc(n.titulo || 'Sin título')}</strong>
            <small>${esc(fechaHoraNota(n.fecha))}</small>
            <span>${preview ? esc(preview.slice(0, 150)) : 'Sin texto adicional'}</span>
          </button>`;
      }).join('')
      : '<p class="notas__vacio">No hay notas todavía. Tocá el + para crear la primera.</p>';

    const editor = activa
      ? `
        <div class="notas__bar">
          <button class="notas__back" type="button" data-notas="volver" aria-label="Volver a la lista de notas">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>
          </button>
          <span class="notas__date" data-notas-fecha>Editada ${esc(fechaHoraNota(activa.fecha))}</span>
          <button class="notas__del" type="button" data-notas="borrar" aria-label="Eliminar nota">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9.5 7V4.8h5V7M7 7l.8 12.2a1.8 1.8 0 0 0 1.8 1.8h4.8a1.8 1.8 0 0 0 1.8-1.8L17 7M10.2 10.8v5.4M13.8 10.8v5.4"/></svg>
          </button>
        </div>
        <input class="notas__title" type="text" data-notas-campo="titulo" value="${esc(activa.titulo)}" placeholder="Título" maxlength="80" aria-label="Título de la nota" autocomplete="off" autocapitalize="sentences">
        <textarea class="notas__body" data-notas-campo="cuerpo" placeholder="Empezá a escribir…" aria-label="Texto de la nota" spellcheck="false">${esc(activa.cuerpo)}</textarea>`
      : `
        <div class="notas__bar"><span class="notas__date">Elegí una nota o creá una nueva</span></div>`;

    return `
      <div class="notas ${vista === 'editor' && activa ? 'is-editor' : ''}">
        <aside class="notas__list" aria-label="Lista de notas">
          <div class="notas__listhead">
            <strong>Notas</strong>
            <button class="notas__nueva" type="button" data-notas="nueva" aria-label="Nueva nota" title="Nueva nota">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            </button>
          </div>
          <div class="notas__items">${tarjetas}</div>
        </aside>
        <section class="notas__editor" aria-label="Editor de nota">${editor}</section>
      </div>`;
  }

  /* ========================================================================
     Calendario
     ======================================================================== */
  function renderCalendario(estado) {
    const { anio, mes, seleccionada } = estado;
    const hoy = new Date();
    const hoyIso = isoLocal(hoy);
    const primerDia = new Date(anio, mes, 1);
    const offset = (primerDia.getDay() + 6) % 7; // lunes = 0
    const diasMes = new Date(anio, mes + 1, 0).getDate();
    const totalCeldas = Math.ceil((offset + diasMes) / 7) * 7;

    let celdas = '';
    for (let i = 0; i < totalCeldas; i += 1) {
      const fecha = new Date(anio, mes, 1 - offset + i);
      const iso = isoLocal(fecha);
      const clases = ['cal__day'];
      if (fecha.getMonth() !== mes) clases.push('is-out');
      if (iso === hoyIso) clases.push('is-today');
      if (iso === seleccionada) clases.push('is-selected');
      const etiqueta = fechaLarga(fecha);
      celdas += `<button class="${clases.join(' ')}" type="button" data-cal-dia="${iso}" aria-label="${esc(etiqueta)}"${iso === seleccionada ? ' aria-pressed="true"' : ''}>${fecha.getDate()}</button>`;
    }

    const semana = DIAS_CORTOS.map((d) => `<span>${d}</span>`).join('');
    const fechaSel = fechaDesdeIso(seleccionada);
    const esHoy = seleccionada === hoyIso;
    const pie = `${esHoy ? 'Hoy · ' : ''}${fechaLarga(fechaSel)}`;
    const sub = `Hoy es ${fechaLarga(hoy).toLocaleLowerCase('es-AR')}`;

    return `
      <div class="cal">
        <div class="cal__inner">
          <div class="cal__head">
            <div>
              <h3>${capitalizar(MESES[mes])} ${anio}</h3>
              <span class="cal__sub">${esc(sub)}</span>
            </div>
            <div class="cal__nav" role="group" aria-label="Navegación del calendario">
              <button class="cal__arrow" type="button" data-cal="prev" aria-label="Mes anterior">‹</button>
              <button type="button" data-cal="hoy">Hoy</button>
              <button class="cal__arrow" type="button" data-cal="next" aria-label="Mes siguiente">›</button>
            </div>
          </div>
          <div class="cal__week" aria-hidden="true">${semana}</div>
          <div class="cal__grid" role="grid" aria-label="${capitalizar(MESES[mes])} ${anio}">${celdas}</div>
          <div class="cal__foot" data-cal-foot aria-live="polite">${esc(pie)}</div>
        </div>
      </div>`;
  }

  /* ========================================================================
     Recordatorios
     ======================================================================== */
  function renderRecordatorios(items) {
    const pendientes = items.filter((i) => !i.hecho).length;
    const conteo = pendientes === 1 ? '1 pendiente' : `${pendientes} pendientes`;

    const filas = items.length
      ? items.map((item) => `
        <li class="rec__item ${item.hecho ? 'is-hecho' : ''}">
          <button class="rec__check" type="button" data-rec-toggle="${esc(item.id)}" role="checkbox" aria-checked="${item.hecho}" aria-label="Marcar como ${item.hecho ? 'pendiente' : 'hecho'}: ${esc(item.texto)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.6 4.6L19 7.4"/></svg>
          </button>
          <span class="rec__texto">${esc(item.texto)}</span>
          <button class="rec__del" type="button" data-rec-del="${esc(item.id)}" aria-label="Eliminar recordatorio: ${esc(item.texto)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </li>`).join('')
      : '<li class="rec__vacio">No hay recordatorios.<br>Agregá el primero acá abajo.</li>';

    return `
      <div class="rec">
        <div class="rec__inner">
          <div class="rec__head">
            <h3>Recordatorios</h3>
            <span>${conteo}</span>
          </div>
          <ul class="rec__list" aria-label="Lista de recordatorios">${filas}</ul>
          <form class="rec__form" data-rec-form autocomplete="off">
            <input class="rec__input" type="text" data-rec-input placeholder="Agregar recordatorio…" aria-label="Nuevo recordatorio" maxlength="120" enterkeyhint="done" autocapitalize="sentences">
            <button class="rec__add" type="submit" aria-label="Agregar recordatorio" title="Agregar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            </button>
          </form>
        </div>
      </div>`;
  }

  /* ========================================================================
     Ajustes del Sistema
     ======================================================================== */
  function renderAjustes(ajustes, usuario) {
    const sesion = window.MacSesion || {};
    const nombreTexto = String(usuario || sesion.usuario || 'Invitado');
    const nombre = esc(nombreTexto);
    const inicial = esc(sesion.inicial || Array.from(nombreTexto)[0]?.toLocaleUpperCase('es-AR') || '?');
    return `
      <div class="ajustes">
        <div class="ajustes__inner">
          <div class="ajustes__account">
            <span class="ajustes__avatar" aria-hidden="true">${inicial}</span>
            <div>
              <strong>${nombre}</strong>
              <span>Cuenta local · Administrador de esta Mac</span>
            </div>
          </div>

          <div class="ajustes__group">
            <h4>Escritorio y barra de menús</h4>
            <label class="ajustes__row">
              <span class="ajustes__txt">
                <strong>Reloj en formato de 24 horas</strong>
                <small>La hora se muestra como 20:52 en lugar de 8:52 p. m.</small>
              </span>
              <input class="switch" type="checkbox" data-ajuste="reloj24" ${ajustes.reloj24 ? 'checked' : ''} aria-label="Reloj en formato de 24 horas">
            </label>
            <label class="ajustes__row">
              <span class="ajustes__txt">
                <strong>Mostrar íconos en el escritorio</strong>
                <small>Macintosh HD, Documentos y Capturas</small>
              </span>
              <input class="switch" type="checkbox" data-ajuste="iconos" ${ajustes.iconos ? 'checked' : ''} aria-label="Mostrar íconos en el escritorio">
            </label>
          </div>

          <div class="ajustes__group">
            <h4>Sesión</h4>
            <button class="ajustes__action" type="button" data-sesion="bloquear">
              <span class="ajustes__ico ajustes__ico--lock">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.4" width="15" height="9.8" rx="2.8"/><path d="M8 10.4V7.8a4 4 0 0 1 8 0v2.6"/><circle cx="12" cy="15.3" r="1.25" fill="currentColor" stroke="none"/></svg>
              </span>
              <span class="ajustes__txt"><strong>Bloquear pantalla</strong><small>Pide tu PIN de nuevo</small></span>
              <span class="ajustes__chev" aria-hidden="true">›</span>
            </button>
            <button class="ajustes__action" type="button" data-sesion="reiniciar">
              <span class="ajustes__ico ajustes__ico--restart">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.8v8"/><path d="M7.6 6.6a7.2 7.2 0 1 0 8.8 0"/></svg>
              </span>
              <span class="ajustes__txt"><strong>Reiniciar…</strong><small>Vuelve a la pantalla de arranque con la manzana</small></span>
              <span class="ajustes__chev" aria-hidden="true">›</span>
            </button>
          </div>

          <p class="ajustes__foot">macOS Móvil 1.0 · Hecho para ${nombre}</p>
        </div>
      </div>`;
  }

  /* ========================================================================
     Música
     ======================================================================== */
  function formatoTiempo(segundos) {
    const s = Math.max(0, Math.floor(segundos));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderMusica(estado) {
    const duracion = estado.duracion || 204;
    const actual = Math.min(duracion, Math.max(0, estado.segundos || 0));
    const porcentaje = Math.round((actual / duracion) * 100);
    const iconoPlay = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
    const iconoPausa = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';

    return `
      <div class="musica ${estado.reproduciendo ? 'is-playing' : ''}">
        <div class="musica__card">
          <div class="musica__cover" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17V6l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" stroke="none"/><circle cx="16.5" cy="15.5" r="2.5" fill="currentColor" stroke="none"/></svg>
          </div>
          <h3 class="musica__titulo">Fondo Azul (Wave Mix)</h3>
          <p class="musica__artista">Benjamin DJ · macOS Sessions</p>
          <div class="musica__progreso">
            <span data-musica-actual>${formatoTiempo(actual)}</span>
            <span class="musica__track"><span class="musica__fill" data-musica-fill style="width:${porcentaje}%"></span></span>
            <span>${formatoTiempo(duracion)}</span>
          </div>
          <div class="musica__controles">
            <button class="musica__btn" type="button" data-musica="prev" aria-label="Canción anterior">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5.5h2.2v13H6zM18.5 6v12L9.5 12z"/></svg>
            </button>
            <button class="musica__btn musica__btn--play" type="button" data-musica="play" aria-label="${estado.reproduciendo ? 'Pausar' : 'Reproducir'}">
              ${estado.reproduciendo ? iconoPausa : iconoPlay}
            </button>
            <button class="musica__btn" type="button" data-musica="next" aria-label="Canción siguiente">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.8 5.5H18v13h-2.2zM5.5 6v12l9-6z"/></svg>
            </button>
          </div>
        </div>
      </div>`;
  }

  window.MacApps = {
    MESES,
    DIAS_CORTOS,
    esc,
    capitalizar,
    isoLocal,
    fechaDesdeIso,
    fechaLarga,
    fechaHoraNota,
    formatoTiempo,
    renderNotas,
    renderCalendario,
    renderRecordatorios,
    renderAjustes,
    renderMusica,
  };
})();
