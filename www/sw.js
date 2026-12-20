/* ==========================================================================
   macOS Móvil · Service Worker
   Cachea la app para abrirla sin conexión (PWA / GitHub Pages).
   Navegación: red primero con respaldo en caché.
   Recursos estáticos: caché primero.
   ========================================================================== */

const VERSION = 'macos-movil-v1';
const CACHE = `${VERSION}-estatico`;

const RECURSOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './fondo.svg',
  './css/estilos.css',
  './css/escritorio.css',
  './css/safari.css',
  './css/apps.css',
  './css/apps2.css',
  './js/app.js',
  './js/datos.js',
  './js/apps.js',
  './js/escritorio.js',
  './iconos/icono-180.png',
  './iconos/icono-192.png',
  './iconos/icono-512.png',
  './iconos/appstore.png',
  './iconos/cursor-normal.svg',
  './iconos/facetime.png',
  './iconos/finder.png',
  './iconos/launchpad.png',
  './iconos/mail.png',
  './iconos/maps.png',
  './iconos/messages.png',
  './iconos/music.png',
  './iconos/notes.png',
  './iconos/photos.png',
  './iconos/podcasts.png',
  './iconos/reminders.png',
  './iconos/safari.png',
  './iconos/system-preferences.png',
  './iconos/tv.png',
  './iconos/ws-folder.svg',
  './iconos/ws-harddisk.svg',
  './iconos/ws-trash-full.svg',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(RECURSOS))
      .then(() => self.skipWaiting())
      .catch(() => { /* si falla algún recurso, la app igual funciona en línea */ })
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves
          .filter((clave) => clave.startsWith('macos-movil-') && clave !== CACHE)
          .map((clave) => caches.delete(clave))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const solicitud = evento.request;
  if (solicitud.method !== 'GET') return;

  const url = new URL(solicitud.url);
  if (url.origin !== self.location.origin) return;

  if (solicitud.mode === 'navigate') {
    evento.respondWith(
      fetch(solicitud)
        .then((respuesta) => {
          const copia = respuesta.clone();
          caches.open(CACHE).then((cache) => cache.put(solicitud, copia)).catch(() => {});
          return respuesta;
        })
        .catch(() => caches.match(solicitud).then((guardada) => guardada || caches.match('./index.html')))
    );
    return;
  }

  evento.respondWith(
    caches.match(solicitud).then((guardada) => {
      if (guardada) return guardada;
      return fetch(solicitud).then((respuesta) => {
        if (respuesta && respuesta.ok) {
          const copia = respuesta.clone();
          caches.open(CACHE).then((cache) => cache.put(solicitud, copia)).catch(() => {});
        }
        return respuesta;
      });
    })
  );
});
