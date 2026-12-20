import UIKit

class VistaPrincipal: UIViewController {
  var fase: Fase = .boot
  var cuenta: Cuenta?
  var vistaBoot: BootView?
  var vistaLock: UIViewController?
  var vistaEscritorio: Escritorio?

  override func loadView() {
    self.view = UIView(frame: UIScreen.main.bounds)
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    cuenta = PersistenciaCuenta.cargar()
    fase = .boot
    mostrarBoot()
  }

  func mostrarBoot() {
    vistaBoot = BootView(onCompletado: { [weak self] in
      self?.despacharArranque()
    })
    vistaBoot?.frame = view.bounds
    view.addSubview(vistaBoot!)
  }

  func despacharArranque() {
    if cuenta != nil {
      fase = .login
      mostrarLogin()
    } else {
      fase = .creacion
      mostrarCreacion()
    }
  }

  func mostrarCreacion() {
    let vc = VistaCreacion()
    vc.cuenta = cuenta
    vc.onTerminar = { [weak self] in
      self?.guardarCuenta()
      self?.mostrarBoot()
    }
    vistaLock = vc
    view.addSubview(vc.view)
    vc.view.frame = view.bounds
  }

  func mostrarLogin() {
    let vc = VistaLogin(cuenta: cuenta)
    vistaLock = vc
    view.addSubview(vc.view)
    vc.view.frame = view.bounds
  }

  func guardarCuenta() {
    // Se guarda al terminar la creación (dentro de VistaCreacion)
  }

  func mostrarEscritorio() {
    let vc = Escritorio()
    vc.cuenta = cuenta
    vistaEscritorio = vc
    vistaLock?.view.removeFromSuperview()
    view.addSubview(vc.view)
    vc.view.frame = view.bounds
  }
}
