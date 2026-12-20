# macOS Móvil

Un macOS de bolsillo: escritorio, Dock, barra de menús y apps (Safari, Notas, Calendario, Música, etc.), con login por PIN y creación de cuenta (nombre + color de avatar + PIN).

## Para probar en el navegador

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "_pruebas\servidor.ps1" -Port 8765
```

Luego abrí http://localhost:8765/www/index.html

## Para compilar el IPA para iPhone

El repo tiene todo listo para GitHub Actions (`.github/workflows/ios.yml`): instala Capacitor, crea el proyecto iOS y genera un IPA sin firmar. Al ejecutar el workflow (o manualmente con `npx cap add ios && npx cap sync ios` en macOS con Xcode), se descarga el artefacto `IPA`.

También hay un workflow de Pages (`.github/workflows/pages.yml`) que publica la web en GitHub Pages.
