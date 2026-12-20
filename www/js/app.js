/* ==========================================================================
   macOS Móvil · Arranque (manzana + barra de progreso), creación de cuenta
   (color de foto deslizando + nombre → PIN) e ingreso con PIN.
   Teclado en pantalla en español y teclado físico.
   En iPhone el ingreso se fuerza a horizontal (girado si el celular está
   parado). La creación de cuenta se ve en vertical, con fondo negro.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuración
     ------------------------------------------------------------------------ */
  const CONFIG = Object.freeze({
    maxIntentos: 5,
    bloqueoSegundos: 15,
    demoraVerificacionMs: 450,
    duracionArranqueMs: 3200,
    maxNombre: 32,
    maxPin: 12,
    minPin: 4,
    claveCuenta: 'macos.cuenta.v1',
  });

  /* Colores disponibles para la foto de perfil (se cambian deslizando) */
  const PALETA_AVATAR = Object.freeze([
    { nombre: 'azul', a: '#3b9dff', b: '#0a4fd6' },
    { nombre: 'violeta', a: '#a879ff', b: '#5a2bd9' },
    { nombre: 'rosa', a: '#ff7aa2', b: '#d92d68' },
    { nombre: 'naranja', a: '#ffb340', b: '#e0660a' },
    { nombre: 'dorado', a: '#f2c14e', b: '#c98a1b' },
    { nombre: 'verde', a: '#4be07a', b: '#179a45' },
    { nombre: 'turquesa', a: '#4fd8e8', b: '#0d86ad' },
    { nombre: 'rojo', a: '#ff6b5f', b: '#c4261c' },
    { nombre: 'grafito', a: '#8b97b8', b: '#3f4a68' },
    { nombre: 'gris', a: '#b9c2cc', b: '#5f6b7a' },
  ]);

  /* ------------------------------------------------------------------------
     Disposición del teclado (español)
     ------------------------------------------------------------------------ */
  const SHIFT_KEY = { action: 'shift', icon: 'shift', ariaLabel: 'Mayúsculas' };
  const BACKSPACE_KEY = { action: 'backspace', icon: 'backspace', ariaLabel: 'Borrar' };
  const TO_SYMBOLS_KEY = { action: 'showSymbols', label: '#+=', ariaLabel: 'Más símbolos' };
  const TO_NUMBERS_KEY = { action: 'showNumbers', label: '123', ariaLabel: 'Mostrar números' };

  const LAYOUTS = {
    letters: {
      rows: [
        ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
        [SHIFT_KEY, 'z', 'x', 'c', 'v', 'b', 'n', 'm', BACKSPACE_KEY],
      ],
      rowTypes: ['full', 'full', 'shift'],
      layerLabel: '123',
      layerAction: 'toNumbers',
      layerAriaLabel: 'Mostrar números y símbolos',
    },
    numbers: {
      rows: [
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
        ['-', '/', ':', ';', '(', ')', '€', '&', '@', '"'],
        [TO_SYMBOLS_KEY, '¿', '¡', '?', '!', "'", '"', '°', 'ª', BACKSPACE_KEY],
      ],
      rowTypes: ['full', 'full', 'shift'],
      layerLabel: 'ABC',
      layerAction: 'toLetters',
      layerAriaLabel: 'Mostrar letras',
    },
    symbols: {
      rows: [
        ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='],
        ['_', '\\', '|', '~', '<', '>', '$', '£', '¥', '§'],
        [TO_NUMBERS_KEY, '@', '&', '€', '(', ')', 'º', '·', '¬', BACKSPACE_KEY],
      ],
      rowTypes: ['full', 'full', 'shift'],
      layerLabel: 'ABC',
      layerAction: 'toLetters',
      layerAriaLabel: 'Mostrar letras',
    },
  };

  const KEY_ICONS = {
    shift: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 4.6 4.9 12.3h4V19h6.2v-6.7h4L12 4.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    backspace: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M9.3 5.6h10.2A1.5 1.5 0 0 1 21 7.1v9.8a1.5 1.5 0 0 1-1.5 1.5H9.3L3.4 12l5.9-6.4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="m12.4 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
  };

  /* ------------------------------------------------------------------------
     Referencias del DOM
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const bootScreen = $('bootScreen');
  const bootBar = $('bootBar');
  const bootFill = $('bootFill');
  const pantalla = $('pantalla');
  const lockScreen = $('lockScreen');
  const profile = $('profile');
  const profileName = $('profileName');
  const avatarButton = $('avatarButton');
  const avatarLetter = $('avatarLetter');
  const avatarHint = $('avatarHint');
  const avatarCarrusel = $('avatarCarrusel');
  const stepDots = $('stepDots');
  const stepDotList = stepDots ? Array.from(stepDots.querySelectorAll('.pasos__dot')) : [];
  const loginForm = $('loginForm');
  const nameField = $('nameField');
  const nameInput = $('nameInput');
  const passwordField = $('passwordField');
  const passwordInput = $('passwordInput');
  const submitButton = $('submitButton');
  const formMessage = $('formMessage');
  const keyboardPanel = $('keyboardPanel');
  const keyboard = $('keyboard');
  const desktopScreen = $('desktopScreen');
  const srAnnouncer = $('srAnnouncer');

  /* ------------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------------ */
  const estado = {
    fase: 'boot',          // boot | transicion | login | escritorio | saliendo
    modo: 'ingreso',       // ingreso | creacion
    paso: 'nombre',        // nombre | pin (solo durante la creación)
    cuenta: null,          // { nombre, pin, color }
    nombre: '',
    pin: '',
    color: 0,
    layer: 'letters',
    shift: false,
    capsLock: false,
    verificando: false,
    intentos: 0,
    bloqueadoHasta: 0,
    rafBoot: null,
    inicioBoot: 0,
    temporizadorBloqueo: null,
    temporizadorTransicion: null,
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const transitionDelay = (ms) => (reduceMotion.matches ? 0 : ms);
  const upper = (texto) => texto.toLocaleUpperCase('es-AR');

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */
  function anunciar(texto) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    window.setTimeout(() => { srAnnouncer.textContent = texto; }, 40);
  }

  const espera = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  function compararSeguro(a, b) {
    let diff = a.length ^ b.length;
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i += 1) {
      diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    }
    return diff === 0;
  }

  function normalizarColor(valor) {
    const total = PALETA_AVATAR.length;
    const numero = Number.isFinite(valor) ? Math.trunc(valor) : 0;
    return ((numero % total) + total) % total;
  }

  /* ------------------------------------------------------------------------
     Cuenta local (nombre + PIN + color de la foto)
     ------------------------------------------------------------------------ */
  function cargarCuenta() {
    try {
      const crudo = window.localStorage.getItem(CONFIG.claveCuenta);
      if (!crudo) return null;
      const datos = JSON.parse(crudo);
      if (!datos || typeof datos.nombre !== 'string' || typeof datos.pin !== 'string') return null;
      const nombre = datos.nombre.trim().slice(0, CONFIG.maxNombre);
      if (!nombre) return null;
      if (datos.pin.length < CONFIG.minPin || datos.pin.length > CONFIG.maxPin) return null;
      return { nombre, pin: datos.pin, color: normalizarColor(datos.color) };
    } catch (error) {
      return null;
    }
  }

  function guardarCuenta(cuenta) {
    try {
      window.localStorage.setItem(CONFIG.claveCuenta, JSON.stringify(cuenta));
    } catch (error) {
      /* Sin localStorage, la cuenta queda en memoria para esta sesión. */
    }
  }

  /* ------------------------------------------------------------------------
     Foto de perfil: inicial del nombre sobre un color
     ------------------------------------------------------------------------ */
  function inicialDe(nombre) {
    const texto = (nombre || '').trim();
    if (!texto) return '?';
    return upper(Array.from(texto)[0]);
  }

  function aplicarAvatar({ nombre, color, editable }) {
    const paleta = PALETA_AVATAR[normalizarColor(color)];
    avatarButton.style.setProperty('--avatar-a', paleta.a);
    avatarButton.style.setProperty('--avatar-b', paleta.b);
    avatarLetter.textContent = inicialDe(nombre);
    avatarButton.classList.toggle('is-editable', Boolean(editable));
    avatarButton.disabled = !editable;
    avatarButton.setAttribute(
      'aria-label',
      editable ? 'Foto de perfil: deslizá para cambiar el color' : `Foto de perfil de ${nombre || 'usuario'}`
    );
    avatarButton.title = editable ? 'Deslizá para cambiar el color' : '';

    document.documentElement.style.setProperty('--cuenta-a', paleta.a);
    document.documentElement.style.setProperty('--cuenta-b', paleta.b);
  }

  function actualizarPerfil() {
    if (estado.modo === 'creacion') {
      const nombre = estado.nombre.trim();
      profileName.textContent = nombre || 'Tu nombre';
      profileName.classList.toggle('is-placeholder', !nombre);
      aplicarAvatar({ nombre, color: estado.color, editable: true });
      renderCarrousel();
      document.title = 'Crear cuenta · macOS';
      return;
    }

    const cuenta = estado.cuenta;
    const nombre = cuenta ? cuenta.nombre : '';
    profileName.textContent = nombre;
    profileName.classList.remove('is-placeholder');
    aplicarAvatar({ nombre, color: cuenta ? cuenta.color : 0, editable: false });
    document.title = `${nombre || 'macOS'} · macOS`;
  }

  /* ========================================================================
     1 · Arranque: manzana + barra de progreso
     ======================================================================== */
  function pintarProgreso(porcentaje) {
    const valor = Math.max(0, Math.min(100, Math.round(porcentaje)));
    if (bootFill) bootFill.style.width = `${valor}%`;
    if (bootBar) bootBar.setAttribute('aria-valuenow', String(valor));
  }

  function animarArranque() {
    window.cancelAnimationFrame(estado.rafBoot);
    window.clearTimeout(estado.temporizadorTransicion);
    estado.fase = 'boot';
    estado.inicioBoot = performance.now();

    if (lockScreen) lockScreen.hidden = true;
    if (desktopScreen) desktopScreen.hidden = true;

    bootScreen.hidden = false;
    bootScreen.classList.remove('is-leaving');
    pintarProgreso(0);
    void bootFill.offsetWidth; // fuerza el reinicio de la barra

    const duracion = reduceMotion.matches ? 600 : CONFIG.duracionArranqueMs;

    const paso = (ahora) => {
      if (estado.fase !== 'boot') return;
      const t = Math.min(1, Math.max(0, (ahora - estado.inicioBoot) / duracion));
      const suavizado = 1 - Math.pow(1 - t, 2.1);
      pintarProgreso(suavizado * 100);
      if (t < 1) estado.rafBoot = window.requestAnimationFrame(paso);
      else terminarArranque();
    };
    estado.rafBoot = window.requestAnimationFrame(paso);
  }

  function saltarArranque() {
    if (estado.fase !== 'boot') return;
    if (performance.now() - estado.inicioBoot < 380) return;
    terminarArranque();
  }

  function terminarArranque() {
    if (estado.fase !== 'boot') return;
    estado.fase = 'transicion';
    window.cancelAnimationFrame(estado.rafBoot);
    pintarProgreso(100);
    bootScreen.classList.add('is-leaving');
    estado.temporizadorTransicion = window.setTimeout(() => {
      if (estado.fase !== 'transicion') return;
      bootScreen.hidden = true;
      bootScreen.classList.remove('is-leaving');
      mostrarLogin();
    }, transitionDelay(450));
  }

  /* ========================================================================
     2 · Creación de cuenta e ingreso con PIN
     ======================================================================== */
  function bloqueado() {
    return Date.now() < estado.bloqueadoHasta;
  }

  function puedeEscribir() {
    return estado.fase === 'login' && !estado.verificando && !bloqueado();
  }

  function esMayuscula() {
    return estado.shift || estado.capsLock;
  }

  function enPasoNombre() {
    return estado.modo === 'creacion' && estado.paso === 'nombre';
  }

  function campoActivo() {
    return enPasoNombre()
      ? { field: nameField, input: nameInput }
      : { field: passwordField, input: passwordInput };
  }

  /* ---------- Sincronización de la interfaz ---------- */
  function syncInputs() {
    nameInput.value = estado.nombre;
    nameInput.classList.toggle('has-value', estado.nombre.length > 0);
    passwordInput.value = estado.pin;
    passwordInput.classList.toggle('has-value', estado.pin.length > 0);
  }

  function etiquetaAceptar() {
    if (estado.modo === 'creacion') return estado.paso === 'nombre' ? 'Siguiente' : 'Terminar';
    return 'Aceptar';
  }

  function actualizarBotonAceptar() {
    const boton = keyboard.querySelector('[data-action="submit"]');
    if (!boton) return;
    boton.textContent = etiquetaAceptar();
    boton.setAttribute(
      'aria-label',
      estado.modo === 'creacion'
        ? (estado.paso === 'nombre' ? 'Siguiente: elegir el PIN' : 'Terminar: crear cuenta')
        : 'Aceptar PIN'
    );
  }

  function actualizarCampo() {
    const enNombre = enPasoNombre();
    nameField.classList.toggle('is-active', enNombre);
    passwordField.classList.toggle('is-active', !enNombre);

    const etiqueta = estado.verificando
      ? 'Verificando…'
      : (estado.modo === 'creacion'
          ? (enNombre ? 'Siguiente' : 'Terminar')
          : 'Iniciar sesión');
    submitButton.setAttribute('aria-label', etiqueta);
    submitButton.title = etiqueta;

    actualizarBotonAceptar();
  }

  function actualizarPaso() {
    const creando = estado.modo === 'creacion';
    const enNombre = enPasoNombre();

    lockScreen.classList.toggle('es-creacion', creando);
    nameField.hidden = !enNombre;
    passwordField.hidden = enNombre;
    avatarHint.hidden = !(creando && enNombre);
    avatarCarrusel.classList.toggle('sin-nadie', !(creando && enNombre));
    if (stepDots) {
      stepDots.hidden = !creando;
      const activo = enNombre ? 0 : 1;
      stepDotList.forEach((dot, indice) => {
        dot.classList.toggle('is-active', indice === activo);
      });
    }
    actualizarPerfil();
  }

  function mostrarError(texto, { shake = false } = {}) {
    formMessage.textContent = texto;
    formMessage.dataset.type = 'error';
    formMessage.classList.add('has-text');

    const { field, input } = campoActivo();
    input.setAttribute('aria-invalid', 'true');

    if (shake) {
      field.classList.remove('is-error');
      void field.offsetWidth; // reinicia la sacudida
    }
    field.classList.add('is-error');
  }

  function mostrarInfo(texto) {
    formMessage.textContent = texto;
    formMessage.dataset.type = 'info';
    formMessage.classList.add('has-text');
  }

  function clearFeedback() {
    [nameField, passwordField].forEach((field) => field.classList.remove('is-error'));
    nameInput.removeAttribute('aria-invalid');
    passwordInput.removeAttribute('aria-invalid');
    formMessage.textContent = '';
    formMessage.classList.remove('has-text');
    delete formMessage.dataset.type;
  }

  /* ---------- Teclado en pantalla ---------- */
  function buildKey(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'key';

    if (typeof item === 'string') {
      button.dataset.key = item;
      if (/^[a-zñ]$/i.test(item)) {
        button.dataset.letter = item;
        const label = estado.layer === 'letters' && esMayuscula() ? upper(item) : item;
        button.textContent = label;
        button.setAttribute('aria-label', label);
      } else {
        button.textContent = item;
        button.setAttribute('aria-label', item);
      }
      return button;
    }

    if (item.action === 'shift') {
      button.classList.add('key--modifier', 'key--shift');
      button.dataset.action = 'shift';
      button.dataset.focus = 'shift';
      button.innerHTML = KEY_ICONS.shift;
      button.setAttribute('aria-label', item.ariaLabel);
      button.setAttribute('aria-pressed', String(estado.shift));
      if (esMayuscula()) button.classList.add('is-active');
      return button;
    }

    if (item.action === 'backspace') {
      button.classList.add('key--modifier', 'key--backspace');
      button.dataset.action = 'backspace';
      button.innerHTML = KEY_ICONS.backspace;
      button.setAttribute('aria-label', item.ariaLabel);
      return button;
    }

    button.classList.add('key--modifier', 'key--toggle');
    button.dataset.action = item.action;
    button.dataset.focus = 'row3-toggle';
    button.textContent = item.label;
    button.setAttribute('aria-label', item.ariaLabel);
    return button;
  }

  function buildRow(items, rowType) {
    const row = document.createElement('div');
    row.className = `keyboard__row keyboard__row--${rowType}`;
    items.forEach((item) => row.appendChild(buildKey(item)));
    return row;
  }

  function buildBottomRow(layout) {
    const row = document.createElement('div');
    row.className = 'keyboard__row keyboard__row--space';

    const layerButton = document.createElement('button');
    layerButton.type = 'button';
    layerButton.className = 'key key--layer';
    layerButton.dataset.action = layout.layerAction;
    layerButton.dataset.focus = 'layer-toggle';
    layerButton.textContent = layout.layerLabel;
    layerButton.setAttribute('aria-label', layout.layerAriaLabel);

    const spaceButton = document.createElement('button');
    spaceButton.type = 'button';
    spaceButton.className = 'key key--space';
    spaceButton.dataset.key = ' ';
    spaceButton.textContent = 'espacio';
    spaceButton.setAttribute('aria-label', 'Espacio');

    const acceptButton = document.createElement('button');
    acceptButton.type = 'button';
    acceptButton.className = 'key key--accept';
    acceptButton.dataset.action = 'submit';
    acceptButton.textContent = 'Aceptar';
    acceptButton.setAttribute('aria-label', 'Aceptar');

    row.append(layerButton, spaceButton, acceptButton);
    return row;
  }

  function renderKeyboard(focusSelector = null) {
    const layout = LAYOUTS[estado.layer];
    const fragment = document.createDocumentFragment();

    layout.rows.forEach((items, index) => {
      fragment.appendChild(buildRow(items, layout.rowTypes[index]));
    });
    fragment.appendChild(buildBottomRow(layout));

    keyboard.replaceChildren(fragment);
    updateLetterLabels();
    syncKeypadState();
    actualizarCampo();

    if (focusSelector) {
      const target = keyboard.querySelector(focusSelector);
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
    }
  }

  function updateLetterLabels() {
    const mayuscula = esMayuscula();

    keyboard.querySelectorAll('.key[data-letter]').forEach((button) => {
      const base = button.dataset.letter;
      const label = estado.layer === 'letters' && mayuscula ? upper(base) : base;
      button.textContent = label;
      button.setAttribute('aria-label', label);
    });

    const shiftButton = keyboard.querySelector('[data-focus="shift"]');
    if (shiftButton instanceof HTMLElement) {
      shiftButton.classList.toggle('is-active', mayuscula);
      shiftButton.setAttribute('aria-pressed', String(estado.shift));
    }
  }

  function syncKeypadState() {
    const locked = bloqueado();
    const disabled = estado.verificando || estado.fase !== 'login' || locked;

    keyboard.querySelectorAll('.key').forEach((button) => {
      button.disabled = disabled;
    });

    keyboardPanel.classList.toggle('is-busy', estado.verificando);
    keyboardPanel.classList.toggle('is-locked', locked);
    keyboardPanel.setAttribute('aria-busy', String(estado.verificando));

    submitButton.disabled = disabled;
    submitButton.classList.toggle('is-loading', estado.verificando);
    actualizarCampo();
  }

  function setVerificando(valor) {
    estado.verificando = valor;
    syncKeypadState();
  }

  /* ---------- Escritura ---------- */
  function insertarChar(char) {
    if (!puedeEscribir() || typeof char !== 'string' || char.length === 0) return;

    const enNombre = enPasoNombre();

    if (enNombre) {
      if (estado.nombre.length >= CONFIG.maxNombre) {
        mostrarError(`El nombre no puede superar los ${CONFIG.maxNombre} caracteres.`, { shake: true });
        return;
      }
      estado.nombre += char;
    } else {
      if (estado.pin.length >= CONFIG.maxPin) {
        mostrarError(`El PIN no puede superar los ${CONFIG.maxPin} caracteres.`, { shake: true });
        return;
      }
      estado.pin += char;
    }

    estado.shift = false;
    clearFeedback();
    syncInputs();
    if (enNombre) actualizarPerfil();
    if (estado.layer === 'letters') updateLetterLabels();
  }

  function borrarChar() {
    if (!puedeEscribir()) return;

    const enNombre = enPasoNombre();
    if (enNombre) {
      if (estado.nombre.length > 0) estado.nombre = estado.nombre.slice(0, -1);
    } else if (estado.pin.length > 0) {
      estado.pin = estado.pin.slice(0, -1);
    }

    syncInputs();
    if (enNombre) actualizarPerfil();
    clearFeedback();
  }

  function borrarTodo() {
    if (!puedeEscribir()) return;

    const enNombre = enPasoNombre();
    const teniaShift = estado.shift;

    if (enNombre) estado.nombre = '';
    else estado.pin = '';
    estado.shift = false;

    syncInputs();
    if (enNombre) actualizarPerfil();
    clearFeedback();
    if (teniaShift && estado.layer === 'letters') updateLetterLabels();
  }

  function cambiarCapa(layer) {
    if (!puedeEscribir() || !LAYOUTS[layer]) return;
    estado.layer = layer;
    estado.shift = false;
    renderKeyboard();
  }

  function manejarAccion(action) {
    if (!puedeEscribir()) return;

    switch (action) {
      case 'shift':
        if (estado.layer !== 'letters') return;
        estado.shift = !estado.shift;
        updateLetterLabels();
        break;
      case 'backspace':
        borrarChar();
        break;
      case 'toNumbers':
        cambiarCapa('numbers');
        break;
      case 'toLetters':
        cambiarCapa('letters');
        break;
      case 'showSymbols':
        cambiarCapa('symbols');
        break;
      case 'showNumbers':
        cambiarCapa('numbers');
        break;
      case 'submit':
        aceptar();
        break;
      default:
        break;
    }
  }

  /* ---------- Avanzar / crear / ingresar ---------- */
  function aceptar() {
    if (!puedeEscribir()) return;

    if (estado.modo === 'creacion') {
      if (estado.paso === 'nombre') avanzarAPin();
      else crearCuenta();
      return;
    }

    enviar();
  }

  function avanzarAPin() {
    if (!estado.nombre.trim()) {
      mostrarError('Escribí tu nombre para continuar.', { shake: true });
      return;
    }

    clearFeedback();
    estado.paso = 'pin';
    estado.pin = '';
    estado.layer = 'numbers';
    estado.shift = false;
    estado.capsLock = false;
    syncInputs();
    actualizarPaso();
    renderKeyboard();
    anunciar('Elegí un PIN de al menos cuatro dígitos y tocá Terminar.');
  }

  async function crearCuenta() {
    if (!puedeEscribir()) return;

    if (!estado.pin) {
      mostrarError('Escribí un PIN para crear tu cuenta.', { shake: true });
      return;
    }

    if (estado.pin.length < CONFIG.minPin) {
      mostrarError(`El PIN tiene que tener al menos ${CONFIG.minPin} caracteres.`, { shake: true });
      return;
    }

    clearFeedback();
    setVerificando(true);

    await espera(CONFIG.demoraVerificacionMs);
    if (estado.fase !== 'login' || estado.modo !== 'creacion') return;

    setVerificando(false);

    estado.cuenta = {
      nombre: estado.nombre.trim(),
      pin: estado.pin,
      color: normalizarColor(estado.color),
    };
    guardarCuenta(estado.cuenta);

    // Cuenta creada: se repite el arranque de Apple y después se ingresa con el PIN.
    estado.modo = 'ingreso';
    estado.paso = 'nombre';
    reiniciarFormulario();
    ajustarIngreso();
    anunciar('Cuenta creada. Iniciando macOS…');

    window.clearTimeout(estado.temporizadorTransicion);
    lockScreen.hidden = true;
    animarArranque();
  }

  async function enviar() {
    if (!puedeEscribir() || !estado.cuenta) return;

    if (!estado.pin) {
      mostrarError('Escribí tu PIN para continuar.', { shake: true });
      return;
    }

    const esCorrecto = compararSeguro(estado.pin, estado.cuenta.pin);
    clearFeedback();
    setVerificando(true);

    await espera(CONFIG.demoraVerificacionMs);
    if (estado.fase !== 'login' || estado.modo !== 'ingreso') return;

    setVerificando(false);

    if (esCorrecto) entrarAlEscritorio();
    else registrarIntentoFallido();
  }

  function registrarIntentoFallido() {
    estado.intentos += 1;
    estado.pin = '';
    estado.shift = false;
    syncInputs();
    if (estado.layer === 'letters') updateLetterLabels();

    const restantes = CONFIG.maxIntentos - estado.intentos;

    if (restantes <= 0) {
      iniciarBloqueo();
      return;
    }

    const mensaje = restantes === 1
      ? 'PIN incorrecto. Te queda 1 intento.'
      : `PIN incorrecto. Te quedan ${restantes} intentos.`;
    mostrarError(mensaje, { shake: true });
  }

  function iniciarBloqueo() {
    estado.intentos = 0;
    estado.bloqueadoHasta = Date.now() + CONFIG.bloqueoSegundos * 1000;
    estado.pin = '';
    estado.shift = false;
    syncInputs();
    renderKeyboard();

    mostrarError(`Demasiados intentos. Volvé a probar en ${CONFIG.bloqueoSegundos} s.`, { shake: true });
    syncKeypadState();

    window.clearInterval(estado.temporizadorBloqueo);
    estado.temporizadorBloqueo = window.setInterval(tickBloqueo, 250);
  }

  function tickBloqueo() {
    const restante = Math.ceil((estado.bloqueadoHasta - Date.now()) / 1000);
    if (restante > 0) {
      mostrarError(`Demasiados intentos. Volvé a probar en ${restante} s.`);
      return;
    }
    finalizarBloqueo();
  }

  function finalizarBloqueo() {
    window.clearInterval(estado.temporizadorBloqueo);
    estado.temporizadorBloqueo = null;
    estado.bloqueadoHasta = 0;
    estado.intentos = 0;

    clearFeedback();
    renderKeyboard();
    mostrarInfo('Ya podés volver a intentarlo.');
  }

  function reiniciarFormulario() {
    window.clearInterval(estado.temporizadorBloqueo);
    estado.temporizadorBloqueo = null;

    estado.pin = '';
    estado.layer = estado.modo === 'creacion' ? 'letters' : 'numbers';
    estado.shift = estado.modo === 'creacion';
    estado.capsLock = false;
    estado.verificando = false;
    estado.intentos = 0;
    estado.bloqueadoHasta = 0;

    if (estado.modo === 'creacion') {
      estado.paso = 'nombre';
      estado.nombre = '';
      estado.color = Math.floor(Math.random() * PALETA_AVATAR.length);
    }

    syncInputs();
    clearFeedback();
    actualizarPaso();
    renderKeyboard();
  }

  function mostrarLogin() {
    estado.fase = 'login';

    const guardada = cargarCuenta();
    if (guardada) estado.cuenta = guardada;

    estado.modo = estado.cuenta ? 'ingreso' : 'creacion';
    reiniciarFormulario();

    lockScreen.hidden = false;
    lockScreen.classList.remove('is-leaving');
    ajustarIngreso();

    // Reinicia las animaciones de entrada del perfil y del teclado.
    if (!reduceMotion.matches) {
      [profile, keyboardPanel].forEach((el) => {
        if (!el) return;
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      });
    }

    if (estado.modo === 'creacion') {
      anunciar('Creá tu cuenta. Deslizá la foto para elegir el color, escribí tu nombre y tocá Siguiente.');
    } else {
      anunciar(`Iniciá sesión. Escribí el PIN de ${estado.cuenta.nombre} y tocá Aceptar.`);
    }
  }

  function entrarAlEscritorio() {
    estado.fase = 'transicion';
    estado.verificando = false;

    const cuenta = estado.cuenta;
    const nombre = cuenta ? cuenta.nombre : '';

    estado.pin = '';
    estado.nombre = '';
    estado.shift = false;
    syncInputs();
    clearFeedback();

    lockScreen.classList.add('is-leaving');
    liberarOrientacion();
    anunciar(`Sesión iniciada. Bienvenido, ${nombre}.`);

    window.clearTimeout(estado.temporizadorTransicion);
    estado.temporizadorTransicion = window.setTimeout(() => {
      lockScreen.hidden = true;
      lockScreen.classList.remove('is-leaving');

      desktopScreen.hidden = false;
      desktopScreen.classList.remove('is-leaving');
      estado.fase = 'escritorio';

      if (window.MacDesktop) window.MacDesktop.iniciar({ usuario: nombre });
    }, transitionDelay(420));
  }

  /* ========================================================================
     3 · Bloquear y reiniciar (los llama el escritorio)
     ======================================================================== */
  function bloquear() {
    if (estado.fase !== 'escritorio') return;
    estado.fase = 'saliendo';

    desktopScreen.classList.add('is-leaving');
    if (window.MacDesktop) window.MacDesktop.pausar();

    window.clearTimeout(estado.temporizadorTransicion);
    estado.temporizadorTransicion = window.setTimeout(() => {
      desktopScreen.hidden = true;
      desktopScreen.classList.remove('is-leaving');
      mostrarLogin();
    }, transitionDelay(240));
  }

  function reiniciar() {
    if (estado.fase !== 'escritorio' && estado.fase !== 'saliendo') return;
    estado.fase = 'saliendo';

    desktopScreen.classList.add('is-leaving');
    if (window.MacDesktop) {
      window.MacDesktop.pausar();
      window.MacDesktop.reiniciar();
    }

    window.clearTimeout(estado.temporizadorTransicion);
    estado.temporizadorTransicion = window.setTimeout(() => {
      desktopScreen.hidden = true;
      desktopScreen.classList.remove('is-leaving');
      lockScreen.hidden = true;
      animarArranque();
    }, transitionDelay(240));
  }

  window.MacSesion = Object.freeze({
    get usuario() { return estado.cuenta ? estado.cuenta.nombre : ''; },
    get inicial() { return estado.cuenta ? inicialDe(estado.cuenta.nombre) : '?'; },
    get color() { return estado.cuenta ? estado.cuenta.color : 0; },
    get colorA() { return PALETA_AVATAR[normalizarColor(estado.cuenta ? estado.cuenta.color : 0)].a; },
    get colorB() { return PALETA_AVATAR[normalizarColor(estado.cuenta ? estado.cuenta.color : 0)].b; },
    bloquear,
    reiniciar,
  });

  /* ========================================================================
     Todo en horizontal: en iPhone / celulares la app entera (arranque,
     creacion de cuenta, login y escritorio) se usa acostada. Si el celular
     esta parado se gira toda la pantalla 90° por CSS (Safari de iPhone no
     permite bloquear la orientacion). En compus/tablets acostadas tambien se
     usa el diseño horizontal.
     ======================================================================== */
  function esCelularParado() {
    return window.matchMedia('(orientation: portrait)').matches
      && Math.min(window.innerWidth, window.innerHeight) <= 620;
  }

  function esCelularAcostado() {
    return window.matchMedia('(orientation: landscape)').matches
      && window.innerHeight <= 560
      && window.innerWidth >= 600;
  }

  function intentarBloquearHorizontal() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        const resultado = screen.orientation.lock('landscape');
        if (resultado && typeof resultado.catch === 'function') resultado.catch(() => {});
      }
    } catch (error) {
      /* Safari de iPhone no permite bloquear la orientación: queda el giro por CSS. */
    }
  }

  function liberarOrientacion() {
    try {
      if (screen.orientation && typeof screen.orientation.unlock === 'function') {
        screen.orientation.unlock();
      }
    } catch (error) {
      /* Sin API de orientación: no pasa nada. */
    }
  }

  function ajustarIngreso() {
    const parado = esCelularParado();
    const acostado = esCelularAcostado();
    const ancha = window.innerWidth >= 700 && window.innerWidth > window.innerHeight;
    const girada = parado && !acostado;
    const horizontal = girada || acostado || ancha;

    if (pantalla) pantalla.classList.toggle('es-girada', girada);
    lockScreen.classList.toggle('es-horizontal', horizontal);
    lockScreen.classList.remove('es-girada');

    if (estado.fase === 'boot' || estado.fase === 'login') {
      if (horizontal) intentarBloquearHorizontal();
      else liberarOrientacion();
    }
  }

  /* ========================================================================
     Eventos: foto de perfil (deslizar para cambiar el color)
     ======================================================================== */
  let arrastreAvatar = null;

  function renderCarrousel() {
    if (!avatarCarrusel) return;
    const c = normalizarColor(estado.color);
    avatarCarrusel.querySelectorAll('.avatar--preview').forEach((el) => {
      const lado = Number(el.dataset.lado);
      const idx = normalizarColor(c + lado);
      const paleta = PALETA_AVATAR[idx];
      el.style.setProperty('--avatar-a', paleta.a);
      el.style.setProperty('--avatar-b', paleta.b);
    });
  }

  function cambiarColor(delta) {
    estado.color = normalizarColor(estado.color + delta);
    actualizarPerfil();
    anunciar(`Color de la foto: ${PALETA_AVATAR[estado.color].nombre}.`);
  }

  avatarButton.addEventListener('pointerdown', (evento) => {
    if (!(enPasoNombre() && puedeEscribir())) return;
    arrastreAvatar = {
      id: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      inicio: estado.color,
    };
    avatarButton.classList.add('is-dragging');
    try { avatarButton.setPointerCapture(evento.pointerId); } catch (error) { /* sin captura */ }
  });

  avatarButton.addEventListener('pointermove', (evento) => {
    if (!arrastreAvatar || evento.pointerId !== arrastreAvatar.id) return;
    const dx = evento.clientX - arrastreAvatar.x;
    const dy = evento.clientY - arrastreAvatar.y;
    const recorrido = Math.abs(dx) >= Math.abs(dy) ? dx : -dy;
    const pasos = Math.round(recorrido / 38);
    const nuevo = normalizarColor(arrastreAvatar.inicio + pasos);
    if (nuevo !== estado.color) {
      estado.color = nuevo;
      actualizarPerfil();
    }
  });

  function soltarAvatar(evento) {
    if (!arrastreAvatar || (evento && evento.pointerId !== arrastreAvatar.id)) return;
    const dx = evento ? evento.clientX - arrastreAvatar.x : 0;
    const dy = evento ? evento.clientY - arrastreAvatar.y : 0;
    const movido = Math.abs(dx) >= 8 || Math.abs(dy) >= 8;
    arrastreAvatar = null;
    avatarButton.classList.remove('is-dragging');
    if (!movido) {
      cambiarColor(1);
    } else {
      anunciar(`Color de la foto: ${PALETA_AVATAR[estado.color].nombre}.`);
    }
  }

  avatarButton.addEventListener('pointerup', soltarAvatar);
  avatarButton.addEventListener('pointercancel', () => {
    arrastreAvatar = null;
    avatarButton.classList.remove('is-dragging');
  });

  /* ========================================================================
     Eventos: teclado en pantalla
     ======================================================================== */
  keyboard.addEventListener('click', (evento) => {
    const button = evento.target instanceof Element ? evento.target.closest('.key') : null;
    if (!(button instanceof HTMLButtonElement) || button.disabled || !keyboard.contains(button)) return;
    if (!puedeEscribir()) return;

    const activadaPorTeclado = evento.detail === 0 && document.activeElement === button;
    const { action, key, letter } = button.dataset;

    if (evento.detail > 0) button.blur();

    if (action === 'submit') {
      aceptar();
      return;
    }

    if (action) {
      manejarAccion(action);

      if (activadaPorTeclado && puedeEscribir()) {
        const focusSelector =
          action === 'toNumbers' || action === 'toLetters'
            ? '[data-focus="layer-toggle"]'
            : action === 'showSymbols' || action === 'showNumbers'
              ? '[data-focus="row3-toggle"]'
              : null;

        if (focusSelector) {
          const target = keyboard.querySelector(focusSelector);
          if (target instanceof HTMLElement) target.focus({ preventScroll: true });
        }
      }
      return;
    }

    const base = letter || key;
    if (typeof base !== 'string') return;

    const char = letter && esMayuscula() ? upper(base) : base;
    insertarChar(char);
  });

  loginForm.addEventListener('submit', (evento) => {
    evento.preventDefault();
    aceptar();
  });

  // Los campos son readonly: evita el foco nativo y el teclado del sistema.
  [nameInput, passwordInput].forEach((input) => {
    input.addEventListener('focus', () => input.blur());
  });

  nameField.addEventListener('click', () => {
    if (puedeEscribir() && enPasoNombre()) nameInput.blur();
  });

  passwordField.addEventListener('click', () => {
    if (puedeEscribir() && !enPasoNombre()) passwordInput.blur();
  });

  /* ========================================================================
     Eventos: teclado físico
     ======================================================================== */
  function syncCapsLock(evento) {
    if (typeof evento.getModifierState !== 'function') return;
    const caps = evento.getModifierState('CapsLock');
    if (caps === estado.capsLock) return;
    estado.capsLock = caps;
    if (estado.layer === 'letters' && estado.fase === 'login') updateLetterLabels();
  }

  function destellarTecla(char) {
    const buttons = keyboard.querySelectorAll('.key[data-key]');
    const lower = typeof char === 'string' && char.length === 1 ? char.toLocaleLowerCase('es-AR') : null;

    for (const button of buttons) {
      const coincide = button.dataset.letter
        ? lower === button.dataset.letter
        : button.dataset.key === char;

      if (coincide) {
        button.classList.add('is-pressed');
        window.setTimeout(() => button.classList.remove('is-pressed'), 130);
        break;
      }
    }
  }

  function destellarAccion(action) {
    const button = keyboard.querySelector(`[data-action="${action}"]`);
    if (!button) return;
    button.classList.add('is-pressed');
    window.setTimeout(() => button.classList.remove('is-pressed'), 140);
  }

  window.addEventListener('keydown', (evento) => {
    syncCapsLock(evento);

    if (estado.fase === 'boot') {
      if (!evento.ctrlKey && !evento.metaKey && !evento.altKey
        && (evento.key === 'Enter' || evento.key === ' ' || evento.key === 'Escape')) {
        evento.preventDefault();
        saltarArranque();
      }
      return;
    }

    if (estado.fase !== 'login') return;
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

    const target = evento.target instanceof Element ? evento.target : null;
    const targetEsBoton = target ? target.closest('button') !== null : false;

    if (evento.key === 'Tab') {
      evento.preventDefault();
      if (puedeEscribir()) {
        const destino = keyboard.querySelector('[data-action="submit"]');
        if (destino instanceof HTMLElement) destino.focus({ preventScroll: true });
      }
      return;
    }

    if (targetEsBoton && (evento.key === 'Enter' || evento.key === ' ')) return;

    if (estado.verificando || bloqueado()) {
      if (['Enter', 'Backspace', 'Escape', ' '].includes(evento.key)) evento.preventDefault();
      return;
    }

    if (evento.key === 'Enter') {
      evento.preventDefault();
      destellarAccion('submit');
      aceptar();
      return;
    }

    if (evento.key === 'Backspace') {
      evento.preventDefault();
      destellarAccion('backspace');
      borrarChar();
      return;
    }

    if (evento.key === 'Escape') {
      evento.preventDefault();
      borrarTodo();
      return;
    }

    if (evento.key.length === 1) {
      evento.preventDefault();
      destellarTecla(evento.key);
      insertarChar(evento.key);
    }
  });

  window.addEventListener('keyup', syncCapsLock);

  /* ========================================================================
     Eventos: arranque y cambio de tamaño / orientación
     ======================================================================== */
  bootScreen.addEventListener('pointerdown', saltarArranque);
  bootScreen.addEventListener('click', saltarArranque);

  let temporizadorResize = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(temporizadorResize);
    temporizadorResize = window.setTimeout(() => {
      ajustarIngreso();
      if (estado.fase === 'escritorio' && window.MacDesktop) {
        window.dispatchEvent(new Event('mac:redimensionar'));
      }
    }, 120);
  });

  window.addEventListener('orientationchange', () => {
    window.setTimeout(ajustarIngreso, 220);
  });

  /* ========================================================================
     Service Worker (app instalable / sin conexión en GitHub Pages)
     ======================================================================== */
  function registrarServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const sinHttps = location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1';
    const servidorDePruebas = location.port === '8765';
    if (sinHttps || servidorDePruebas) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* la app funciona igual */ });
    });
  }

  /* ========================================================================
     Inicio
     ======================================================================== */
  function init() {
    estado.cuenta = cargarCuenta();
    estado.modo = estado.cuenta ? 'ingreso' : 'creacion';
    actualizarPaso();

    syncInputs();
    actualizarCampo();
    renderKeyboard();
    ajustarIngreso();

    animarArranque();
    registrarServiceWorker();
  }

  init();
})();
