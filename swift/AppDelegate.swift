import UIKit

class AppDelegate: NSObject, UIApplicationDelegate {
  func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
    guard let scene = application.connectedScenes.first(where: { $0 is UIWindowScene }) as? UIWindowScene else { return false }
    let window = UIWindow(windowScene: scene)
    window.rootViewController = VistaPrincipal()
    window.makeKeyAndVisible()
    return true
  }
}
