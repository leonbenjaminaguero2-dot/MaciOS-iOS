# Swift (borrador)

Estructura prevista para la app nativa en Swift (UIKit):

- Model.swift: paleta de colores (10), cuenta, fases.
- AppDelegate.swift: ventana y entrada.
- VistaPrincipal.swift: maquina de fases: boot, creacion/login, escritorio.
- BootView.swift: logo y barra de progreso (3.2 s, salto).
- VistaCreacion.swift / VistaLogin.swift: 2 pasos de creacion (nombre, color con carrusel, PIN) y login (PIN, teclado numerico, Aceptar).
- Escritorio.swift: menubar, Dock (tooltip solo del icono bajo el mouse), ventanas arrastrables, Launchpad.
- SafariView.swift: WKWebView que carga la web del sistema (www).

Nota: la generacion de todos los archivos Swift se vio limitada por el entorno (sin Xcode y con restricciones de escritura de archivos grandes). Este README documenta el diseno; falta crear los archivos restantes con Xcode.
