/**
 * Expo config plugin for @appdna-ai/react-native-sdk.
 *
 * Floor: **Expo SDK 52** (pins React Native 0.76 exactly). RN 0.77+ / Kotlin 2.0 IS supported — the
 * Android module's Compose config is version-gated (see android/build.gradle). ⚠ On Expo SDK 53+
 * (a Swift AppDelegate) this plugin cannot auto-register the Fabric screen-slot under dynamic
 * frameworks: it WARNS and skips (the SDK still installs; the slot needs a manual override or static
 * frameworks). A native Swift Fabric-registration path is a follow-up.
 *
 * ## What this plugin must do, and what it must not
 *
 * **Both platforms: the New Architecture.** `src/nativeModule.ts` refuses to run on the legacy
 * bridge — the TurboModule resolves there, but its event emitters do not exist, so every SDK
 * callback would be silently dead. Expo SDK 52 leaves the New Architecture OPT-IN, so a plugin that
 * did not switch it on handed every Expo host a `NEW_ARCH_ERROR` on the first facade call. That is
 * the majority install path, and it was broken.
 *
 * **Android: New-Arch gradle property, and nothing else.** The SDK's library `AndroidManifest.xml`
 * auto-merges into the host. A plugin that also wrote application-level attributes would break
 * manifest-merge for any app declaring its own — which is why the wrapper's manifest is empty.
 *
 * **iOS: four things**, none of which Expo's defaults give you:
 *   1. A deployment target of at least 16.0, for the pods AND the app target. The core pod requires
 *      it; Expo 52 to 55 default to 15.1, so `pod install` fails without the first, and a Swift file
 *      in the app that imports the SDK does not compile without the second. The plugin only ever
 *      RAISES a target: Expo 56 and later need 16.4 themselves, and lowering that fails `pod install`.
 *   2. Frameworks, not static libraries. The SDK depends on FirebaseFirestore, and pods built as
 *      static libraries (Expo's default, no `use_frameworks!`) cannot build it: `pod install` refuses
 *      a Swift Firebase pod whose dependency defines no modules, and the modular-header workarounds
 *      fail later (see the `none` branch of `ci/ios-extension-host/Podfile`). Dynamic and static
 *      frameworks both work. The default is `ios.useFrameworks: 'dynamic'`, the linkage
 *      `example/ios/Podfile` builds and tests; `'static'` is the `pods-static` CI leg's.
 *   3. **The Fabric screen-slot registration that dynamic frameworks compiles out.** See below —
 *      this is why the default in (2) cannot be set and forgotten.
 *   4. Push entitlements — **only if the app uses push**. `AppDNA.swift:642` calls
 *      `registerForRemoteNotifications()`, so an app without `aps-environment` gets a runtime
 *      registration failure rather than a build error.
 *
 * ## Why (3) exists, and why it is an AppDelegate mod
 *
 * React Native's codegen'd `RCTThirdPartyFabricComponentsProvider` wraps its whole component map in
 * `#ifndef RCT_DYNAMIC_FRAMEWORKS`. Under dynamic frameworks — (2)'s default — nothing registers
 * `AppdnaScreenSlotView`, and `<AppDNAScreenSlot>` renders React's placeholder,
 * `Unimplemented component: <AppdnaScreenSlotView>`. No throw. No warning. The bare example carries
 * the override by hand (`example/ios/AppdnaExample/AppDelegate.mm`); an Expo app cannot, because
 * `expo prebuild` REGENERATES the AppDelegate and destroys any hand edit. So the plugin has to write
 * it on every prebuild, which is exactly what a mod is for.
 *
 * A **Swift** AppDelegate (Expo SDK 53+) is not patched: the override's Swift signature is not the
 * ObjC one, and shipping an unverified patch that silently fails to compile — or silently fails to
 * register — would rebuild the defect this mod exists to close. The mod leaves it untouched and the
 * prebuild prints `SWIFT_APPDELEGATE_WARNING`, naming the two real ways out (static frameworks, or
 * `screenSlot: "skip"`); the prebuild still succeeds.
 *
 * @param {import('@expo/config-types').ExpoConfig} config
 * @param {{
 *   enablePush?: boolean,
 *   deploymentTarget?: string,
 *   useFrameworks?: 'dynamic' | 'static',
 *   screenSlot?: 'auto' | 'skip',
 * }} [props]
 */
const {
  withPodfileProperties,
  withGradleProperties,
  withEntitlementsPlist,
  withInfoPlist,
  withAppDelegate,
  withXcodeProject,
  withPodfile,
  IOSConfig,
  createRunOncePlugin,
} = require('@expo/config-plugins');

const pkg = require('./package.json');

/** The lowest iOS version the SDK compiles for. */
const MIN_DEPLOYMENT_TARGET = '16.0';

/** Numeric compare of two iOS versions: '16.10' is above '16.4'. */
const compareVersions = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    const diff = (x[i] ?? 0) - (y[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

/** A version as written in a plugin option, a properties file or an Xcode project; undefined when it is not one. */
const toVersion = (raw) => {
  const text = String(raw ?? '').replace(/"/g, '').trim();
  return /^\d+(\.\d+)*$/.test(text) ? text : undefined;
};

const highestVersion = (...raw) =>
  raw.map(toVersion).filter(Boolean).reduce((a, b) => (compareVersions(a, b) >= 0 ? a : b));

const POD_TARGETS_BEGIN = '# >>> @appdna-ai/react-native-sdk: pod deployment targets';
const POD_TARGETS_END = '# <<< @appdna-ai/react-native-sdk: pod deployment targets';

/**
 * The Ruby that raises every pod target below the app's deployment target. Xcode 27 refuses a target below iOS 15.0
 * ("The iOS Simulator deployment target 'IPHONEOS_DEPLOYMENT_TARGET' is set to 11.0, but the range of supported
 * deployment target versions is 15.0 to 27.2.x"), and the SDK's dependencies carry resource-bundle targets declared
 * at 9.0 to 14.0 (gRPC, BoringSSL-GRPC, leveldb, abseil, nanopb, GoogleUtilities, lottie-ios, RiveRuntime). It only
 * RAISES: a pod at or above the app's target, or one with no target of its own, is left as it is.
 * The target is Podfile.properties.json's `ios.deploymentTarget` (Expo's template reads it into `podfile_properties`),
 * else `fallback`.
 *
 * @param {string} fallback
 */
const podTargetsSnippet = (fallback, indent = '  ') =>
  [
    `${POD_TARGETS_BEGIN}`,
    `  appdna_target = ((podfile_properties rescue nil) || {})['ios.deploymentTarget'] || '${fallback}'`,
    '  installer.pods_project.targets.each do |appdna_pod|',
    '    appdna_pod.build_configurations.each do |appdna_config|',
    "      appdna_current = appdna_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']",
    '      next if appdna_current.nil? || appdna_current.to_s.empty?',
    '      if (Gem::Version.new(appdna_current.to_s) rescue nil)&.<(Gem::Version.new(appdna_target.to_s))',
    "        appdna_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = appdna_target.to_s",
    '      end',
    '    end',
    '  end',
    `${POD_TARGETS_END}`,
  ]
    .map((line) => indent + line.replace(/^  /, ''))
    .join('\n');

/**
 * Put the pod-target raise into the Podfile's `post_install`. CocoaPods allows ONE post_install hook, and Expo's
 * template (or the app, or another plugin) usually has it, so the snippet goes at the top of that block; with none,
 * a block is added. Idempotent: a re-run replaces its own earlier snippet, so a repeated prebuild leaves one copy.
 *
 * @param {string} contents
 * @param {string} fallback
 * @returns {string}
 */
const addPodTargetRaise = (contents, fallback) => {
  const begin = contents.indexOf(POD_TARGETS_BEGIN);
  if (begin !== -1) {
    const lineStart = contents.lastIndexOf('\n', begin) + 1;
    const snippet = podTargetsSnippet(fallback, contents.slice(lineStart, begin));
    const end = contents.indexOf(POD_TARGETS_END, begin);
    if (end !== -1) {
      const lineEnd = contents.indexOf('\n', end);
      return contents.slice(0, lineStart) + snippet + (lineEnd === -1 ? '' : contents.slice(lineEnd));
    }
  }
  const hook = /^([ \t]*)post_install\s+do\s*\|\s*(\w+)\s*\|[^\n]*\n/m.exec(contents);
  if (hook) {
    const at = hook.index + hook[0].length;
    const snippet = podTargetsSnippet(fallback, `${hook[1]}  `);
    const body = hook[2] === 'installer' ? snippet : snippet.replace(/installer\./g, `${hook[2]}.`);
    return contents.slice(0, at) + body + '\n' + contents.slice(at);
  }
  return `${contents.replace(/\n*$/, '\n')}\npost_install do |installer|\n${podTargetsSnippet(fallback)}\nend\n`;
};

/** The app's `deploymentTarget` option. Below the SDK's minimum it is not used, and the prebuild says why. */
const readDeploymentTargetOption = (option) => {
  if (option === undefined || option === null) return MIN_DEPLOYMENT_TARGET;
  const version = toVersion(option);
  if (!version) {
    throw new Error(
      `[@appdna-ai/react-native-sdk] deploymentTarget must be an iOS version such as "16.0", not ${JSON.stringify(option)}.`,
    );
  }
  if (compareVersions(version, MIN_DEPLOYMENT_TARGET) < 0) {
    console.warn(
      `[@appdna-ai/react-native-sdk] deploymentTarget "${version}" is below iOS ${MIN_DEPLOYMENT_TARGET}, the lowest version ` +
        `the AppDNA iOS SDK compiles for, so it is not used. Set ${MIN_DEPLOYMENT_TARGET} or higher, or remove the option.`,
    );
  }
  return version;
};

/** The deployment targets of the app target itself, else the project's. Extensions and widgets may differ. */
const appDeploymentTargets = (project) => {
  const configurations = project.pbxXCBuildConfigurationSection();
  const lists = project.pbxXCConfigurationList();
  const ofList = (id) =>
    (lists[id]?.buildConfigurations ?? [])
      .map(({ value }) => configurations[value]?.buildSettings?.IPHONEOS_DEPLOYMENT_TARGET)
      .filter(Boolean);
  const apps = Object.values(project.pbxNativeTargetSection()).filter(
    (t) => String(t?.productType ?? '').replace(/"/g, '') === 'com.apple.product-type.application',
  );
  const own = apps.flatMap((t) => ofList(t.buildConfigurationList));
  return own.length > 0 ? own : ofList(project.getFirstProject().firstProject.buildConfigurationList);
};

const FABRIC_IMPORT = '#import <appdna_sdk_react_native/AppdnaFabricComponents.h>';

const FABRIC_OVERRIDE = `
// Added by @appdna-ai/react-native-sdk's config plugin. Required because this app links pods as
// DYNAMIC frameworks (the plugin's default useFrameworks): codegen's
// RCTThirdPartyFabricComponentsProvider is wrapped in \`#ifndef RCT_DYNAMIC_FRAMEWORKS\`, so nothing
// registers AppdnaScreenSlotView and <AppDNAScreenSlot> silently renders React's "Unimplemented
// component" placeholder.
- (NSDictionary<NSString *, Class<RCTComponentViewProtocol>> *)thirdPartyFabricComponents
{
  NSMutableDictionary *components = [[super thirdPartyFabricComponents] mutableCopy];
  [components addEntriesFromDictionary:AppdnaFabricComponents()];
  return components;
}
`;

const SWIFT_APPDELEGATE_WARNING =
  '[@appdna-ai/react-native-sdk] This project has a SWIFT AppDelegate (Expo SDK 53+), so the\n' +
  'AppDNA plugin is SKIPPING the Fabric screen-slot registration (the rest of the SDK installs normally).\n' +
  '\n' +
  'Why it matters: this app links pods as dynamic frameworks (the plugin\'s default; the AppDNA iOS\n' +
  'SDK needs use_frameworks!, dynamic or static), and under dynamic frameworks React Native compiles\n' +
  'its third-party component registry OUT. Without a registration, <AppDNAScreenSlot> renders\n' +
  '"Unimplemented component: <AppdnaScreenSlotView>" — with no error and no warning. Everything\n' +
  'else in the SDK works.\n' +
  '\n' +
  'Pick one:\n' +
  '  1. Use static frameworks — the codegen registry is then compiled IN and nothing else is needed:\n' +
  '       ["@appdna-ai/react-native-sdk", { "useFrameworks": "static" }]\n' +
  '     (Static frameworks, not static libraries: without use_frameworks! the iOS SDK does not build.)\n' +
  '  2. Acknowledge that <AppDNAScreenSlot> will not render, and keep everything else:\n' +
  '       ["@appdna-ai/react-native-sdk", { "screenSlot": "skip" }]\n' +
  '\n' +
  'https://docs.appdna.ai/sdks/react-native/installation';

/** Replace-or-append a key in a `gradle.properties` mod result. */
const setGradleProperty = (properties, key, value) => {
  const existing = properties.find(
    (item) => item.type === 'property' && item.key === key,
  );
  if (existing) {
    existing.value = value;
    return properties;
  }
  properties.push({ type: 'property', key, value });
  return properties;
};

/** @type {(cfg: any, props?: any) => any} */
const withAppDNA = (config, props = {}) => {
  const wantedTarget = readDeploymentTargetOption(props.deploymentTarget);
  const enablePush = props.enablePush ?? false;
  const useFrameworks = props.useFrameworks ?? 'dynamic';
  const screenSlot = props.screenSlot ?? 'auto';

  // Expo reads this when generating the native projects, so `expo config` and `expo-doctor` agree
  // with the two property files written below rather than contradicting them.
  config.newArchEnabled = true;

  // (1) + (2) + New Arch on iOS. All three land in Podfile.properties.json, which `expo prebuild`
  // reads. Expo's template Podfile derives `ENV['RCT_NEW_ARCH_ENABLED']` from `newArchEnabled`, so
  // this — not a hand-set env var — is how the pod install gets it.
  config = withPodfileProperties(config, (cfg) => {
    // Only ever raised. The app target says what the template needs: Expo 56+ has 16.4 there, and no entry in this file.
    let current = [];
    try {
      current = appDeploymentTargets(IOSConfig.XcodeUtils.getPbxproj(cfg.modRequest.projectRoot));
    } catch {
      // No native project on disk (`expo config --type introspect`): nothing to keep above the minimum.
    }
    cfg.modResults['ios.deploymentTarget'] = highestVersion(
      MIN_DEPLOYMENT_TARGET,
      wantedTarget,
      cfg.modResults['ios.deploymentTarget'],
      ...current,
    );
    // Frameworks either way: pods built as static libraries cannot build AppDNASDK's Firebase graph.
    // `dynamic` by default because example/ios/Podfile uses it, so the default is the linkage the
    // example builds and tests. `static` frameworks also install and build AppDNASDK with CocoaPods
    // 1.17 (sdk-ci's `pods-static` leg); an older CocoaPods wedged in BoringSSL-GRPC with them
    // (recorded in example/ios/Podfile).
    cfg.modResults['ios.useFrameworks'] = useFrameworks;
    cfg.modResults.newArchEnabled = 'true';
    return cfg;
  });

  // (1) again, for the Xcode project. The Podfile property reaches the pods only; with the app target still lower, a Swift
  // file in the app that imports the SDK stops the build: "compiling for iOS 15.1, but module 'appdna_sdk_react_native'
  // has a minimum deployment target of iOS 16.0".
  config = withXcodeProject(config, (cfg) => {
    const target = highestVersion(MIN_DEPLOYMENT_TARGET, wantedTarget);
    for (const { buildSettings } of Object.values(cfg.modResults.pbxXCBuildConfigurationSection())) {
      const current = toVersion(buildSettings?.IPHONEOS_DEPLOYMENT_TARGET);
      if (current && compareVersions(current, target) < 0) {
        buildSettings.IPHONEOS_DEPLOYMENT_TARGET = target;
      }
    }
    return cfg;
  });

  // (1) a third time, for the pods' own targets. Raising the Podfile's platform does not move a pod that declares
  // its own, lower target, and Xcode 27 refuses one below iOS 15.0. See `podTargetsSnippet`.
  config = withPodfile(config, (cfg) => {
    cfg.modResults.contents = addPodTargetRaise(
      cfg.modResults.contents,
      highestVersion(MIN_DEPLOYMENT_TARGET, wantedTarget),
    );
    return cfg;
  });

  // New Arch on Android. Expo SDK 52 defaults this to false; the TurboModule's event emitters only
  // exist under the New Architecture, so without this every SDK callback is dead.
  config = withGradleProperties(config, (cfg) => {
    setGradleProperty(cfg.modResults, 'newArchEnabled', 'true');
    return cfg;
  });

  // (3) The screen-slot registration dynamic frameworks compiles out. Static linkage does not need
  // it — codegen's provider already covers that case, and adding the override there is merely
  // redundant, so skip it and keep the AppDelegate untouched.
  if (useFrameworks === 'dynamic' && screenSlot !== 'skip') {
    config = withAppDelegate(config, (cfg) => {
      cfg.modResults.contents = addFabricRegistration(
        cfg.modResults.contents,
        cfg.modResults.language,
      );
      return cfg;
    });
  }

  if (enablePush) {
    // (4a) APNs environment. `expo prebuild` writes this into the .entitlements file.
    config = withEntitlementsPlist(config, (cfg) => {
      cfg.modResults['aps-environment'] =
        cfg.modResults['aps-environment'] ?? 'development';
      return cfg;
    });

    // (4b) Background delivery of silent pushes.
    config = withInfoPlist(config, (cfg) => {
      const modes = new Set(cfg.modResults.UIBackgroundModes ?? []);
      modes.add('remote-notification');
      cfg.modResults.UIBackgroundModes = [...modes];
      return cfg;
    });
  }

  // `BGTaskSchedulerPermittedIdentifiers` is NOT written. It only helps an app that registers the SDK's background
  // upload natively at launch, and nothing in this package does. Listed without that registration, iOS ended the app
  // when it went to the background with events queued (iOS SDK 1.0.94 and earlier).
  return config;
};

/**
 * Insert the `thirdPartyFabricComponents` override into an AppDelegate.
 *
 * Idempotent: `expo prebuild` regenerates the AppDelegate and re-runs every mod, and a host may also
 * list the plugin under two names. Re-adding the override would not compile.
 *
 * @param {string} contents
 * @param {string} language — 'objc' | 'objcpp' | 'swift', as `withAppDelegate` reports it.
 * @returns {string}
 */
const addFabricRegistration = (contents, language) => {
  if (language === 'swift') {
    // Expo SDK 53+ ships a Swift AppDelegate. Injecting the ObjC thirdPartyFabricComponents override
    // into Swift is not something we can do safely without validating it against a real Expo-53
    // project, and a blind patch is worse than none. Rather than THROW (which hard-blocks a new
    // Expo-53 app that wants to keep dynamic frameworks), WARN and skip: the whole SDK still
    // installs and works on Expo 53; only the
    // dynamic-frameworks <AppDNAScreenSlot> auto-registration is skipped. The warning explains how to
    // restore it (static frameworks, a hand override, or screenSlot:"skip" to silence this). A native
    // Swift Fabric-registration path is a follow-up gated on an Expo-53 validation env.
    console.warn(SWIFT_APPDELEGATE_WARNING);
    return contents;
  }
  if (contents.includes('AppdnaFabricComponents')) {
    return contents; // already registered — a re-run, not a second app
  }

  const importAnchor = contents.lastIndexOf('#import');
  if (importAnchor === -1) {
    throw new Error(
      '[@appdna-ai/react-native-sdk] Could not find an #import in AppDelegate to anchor the ' +
        'Fabric screen-slot registration. Add it by hand, or pass { "screenSlot": "skip" }: ' +
        'https://docs.appdna.ai/sdks/react-native/installation',
    );
  }
  const importLineEnd = contents.indexOf('\n', importAnchor);
  const withImport =
    contents.slice(0, importLineEnd + 1) +
    FABRIC_IMPORT +
    '\n' +
    contents.slice(importLineEnd + 1);

  const implMatch = /@implementation\s+AppDelegate\b.*\n/.exec(withImport);
  if (!implMatch) {
    throw new Error(
      '[@appdna-ai/react-native-sdk] Could not find `@implementation AppDelegate` to anchor the ' +
        'Fabric screen-slot registration. Add it by hand, or pass { "screenSlot": "skip" }: ' +
        'https://docs.appdna.ai/sdks/react-native/installation',
    );
  }
  const insertAt = implMatch.index + implMatch[0].length;
  return withImport.slice(0, insertAt) + FABRIC_OVERRIDE + withImport.slice(insertAt);
};

// 🔴 This used to wrap the IDENTITY function `(c) => c` and run AFTER every mod had already been
// applied — so the run-once guard guarded nothing, and a config listing the plugin twice applied
// every mod twice. The guard has to wrap the PLUGIN.
module.exports = createRunOncePlugin(withAppDNA, pkg.name, pkg.version);

// Exported for the plugin's own test suite, which drives the real mods through fake Expo runners.
module.exports.withAppDNA = withAppDNA;
module.exports.addFabricRegistration = addFabricRegistration;
module.exports.addPodTargetRaise = addPodTargetRaise;
