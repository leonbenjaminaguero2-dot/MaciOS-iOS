// Modelo: paleta de colores, cuenta, fases y helpers.

import Foundation

public enum Fase {
  case boot
  case creacion
  case login
  case escritorio
}

public struct DefinicionColor {
  public let nombre: String
  public let a: String
  public let b: String
}

public let PALETA_AVATAR: [DefinicionColor] = [
  DefinicionColor(nombre: "azul", a: "#3b9dff", b: "#0a4fd6"),
  DefinicionColor(nombre: "violeta", a: "#a879ff", b: "#5a2bd9"),
  DefinicionColor(nombre: "rosa", a: "#ff7aa2", b: "#d92d68"),
  DefinicionColor(nombre: "naranja", a: "#ffb340", b: "#e0660a"),
  DefinicionColor(nombre: "dorado", a: "#f2c14e", b: "#c98a1b"),
  DefinicionColor(nombre: "verde", a: "#4be07a", b: "#179a45"),
  DefinicionColor(nombre: "turquesa", a: "#4fd8e8", b: "#0d86ad"),
  DefinicionColor(nombre: "rojo", a: "#ff6b5f", b: "#c4261c"),
  DefinicionColor(nombre: "grafito", a: "#8b97b8", b: "#3f4a68"),
  DefinicionColor(nombre: "gris", a: "#b9c2cc", b: "#5f6b7a"),
]

public func normalizarColor(_ indice: Int) -> Int {
  let n = PALETA_AVATAR.count
  return ((indice % n) + n) % n
}

public struct Cuenta {
  public var nombre: String
  public var pin: String
  public var color: Int
  public init(nombre: String, pin: String, color: Int) {
    self.nombre = nombre
    self.pin = pin
    self.color = color
  }
}

public enum PersistenciaCuenta {
  public static let clave = "macos.cuenta.v1"
  public static func guardar(_ cuenta: Cuenta) {
    let datos: [String: Any] = ["nombre": cuenta.nombre, "pin": cuenta.pin, "color": cuenta.color]
    if let json = try? JSONSerialization.data(withJSONObject: datos),
       let texto = String(data: json, encoding: .utf8) {
      UserDefaults.standard.set(texto, forKey: clave)
    }
  }
  public static func cargar() -> Cuenta? {
    guard let texto = UserDefaults.standard.string(forKey: clave),
          let datos = (try? JSONSerialization.jsonObject(with: Data(texto.utf8))) as? [String: Any],
          let nombre = datos["nombre"] as? String,
          let pin = datos["pin"] as? String,
          let color = datos["color"] as? Int else {
      return nil
    }
    let nombreFinal = nombre.trimmingCharacters(in: .whitespaces)
    if nombreFinal.isEmpty || pin.count < 4 || pin.count > 12 { return nil }
    return Cuenta(nombre: nombreFinal, pin: pin, color: normalizarColor(color))
  }
}
