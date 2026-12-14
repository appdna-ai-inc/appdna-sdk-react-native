import React_RCTAppDelegate
import UIKit
#if canImport(AppDNASDK)
import AppDNASDK
#else
import appdna_sdk_react_native
#endif

/// The app is on the UIScene lifecycle (Info.plist `UIApplicationSceneManifest`), which iOS 27 requires of an app built
/// with Xcode 27. Two jobs:
///
/// 1. Create the window in the scene and start React Native in it. React Native has its own API for this from 0.88
///    (`RCTReactNativeFactory.startReactNative(withModuleName:in:connectionOptions:)`); this example is on 0.76, so it
///    turns off `RCTAppDelegate.automaticallyLoadReactNativeWindow` (AppDelegate.mm) and does the same steps here.
/// 2. Hand every link iOS opens this app with (`appdnasample://…`) to the SDK, which passes it to the deep-link
///    delegate. Before 0.88 `Linking.getInitialURL()` is null for the link that started a scene-based app, so this is
///    done natively and App.tsx does not forward links on iOS: doing both would deliver a link twice.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  // Also called for the link that started the app; the two link methods below are not called for that one.
  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
          let app = UIApplication.shared.delegate as? RCTAppDelegate else { return }
    let rootView = app.rootViewFactory.view(
      withModuleName: app.moduleName ?? "", initialProperties: app.initialProps, launchOptions: nil)
    let window = UIWindow(windowScene: windowScene)
    let rootViewController = app.createRootViewController()
    app.setRootView(rootView, toRootViewController: rootViewController)
    window.rootViewController = rootViewController
    self.window = window
    app.window = window // React Native modules that read the app delegate's window still find it.
    window.makeKeyAndVisible()

    connectionOptions.urlContexts.forEach { AppDNA.deepLinks.handleURL($0.url) }
    connectionOptions.userActivities.forEach(handleUniversalLink)
  }

  // A custom-scheme link while the app is running.
  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    URLContexts.forEach { AppDNA.deepLinks.handleURL($0.url) }
  }

  // A universal link while the app is running.
  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    handleUniversalLink(userActivity)
  }

  // RCTAppDelegate does this as the scene's delegate; React Native's `Dimensions` listens for it.
  func windowScene(
    _ windowScene: UIWindowScene,
    didUpdate previousCoordinateSpace: UICoordinateSpace,
    interfaceOrientation previousInterfaceOrientation: UIInterfaceOrientation,
    traitCollection previousTraitCollection: UITraitCollection
  ) {
    NotificationCenter.default.post(
      name: Notification.Name("RCTWindowFrameDidChangeNotification"), object: UIApplication.shared.delegate)
  }

  private func handleUniversalLink(_ userActivity: NSUserActivity) {
    guard userActivity.activityType == NSUserActivityTypeBrowsingWeb, let url = userActivity.webpageURL else { return }
    AppDNA.deepLinks.handleURL(url)
  }
}
