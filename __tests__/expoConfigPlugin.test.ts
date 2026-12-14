/**
 * The Expo config plugin, driven through fake Expo mod runners.
 *
 * These fakes stand in for `@expo/config-plugins`, which is an OPTIONAL peer (an Expo app always has
 * it; a bare-RN app never loads `app.plugin.js` at all). They behave the way the real runners do —
 * each `withX` appends a mod that is handed a `modResults` and returns it — so the plugin under test
 * is the real one, unmodified, and its output is the real file content Expo would write.
 *
 * What each test locks down was, before this suite, false:
 *   • the docs promised the plugin enables the New Architecture. It did not touch it, on either
 *     platform, so every Expo host hit `NEW_ARCH_ERROR` on the first facade call.
 *   • the plugin forced dynamic frameworks — which compiles RN's third-party component registry out
 *     — and did NOT add the AppDelegate override that puts `AppdnaScreenSlotView` back. Expo
 *     regenerates the AppDelegate on every prebuild, so a hand edit could not survive either.
 *   • `createRunOncePlugin` wrapped the IDENTITY function and ran AFTER the mods, so the run-once
 *     contract was inverted: listing the plugin twice applied every mod twice.
 */

import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * The Expo shapes this suite needs. Partial and open, because an Expo config carries far more than
 * the plugin touches — but every field a case asserts on is named, so renaming one is a compile
 * error here instead of an assertion that quietly reads `undefined`.
 */
type ExpoConfig = {
  newArchEnabled?: boolean;
  _internal?: { pluginHistory?: Record<string, { name: string; version?: string }> };
  [key: string]: unknown;
};
/** What a mod is handed and returns: the file state under `modResults`. */
type ModConfig<T = unknown> = { modResults: T; modRequest?: { projectRoot: string } };
type Mod = <T>(cfg: ModConfig<T>) => ModConfig<T>;
/** An Android `gradle.properties` entry, as `withGradleProperties` models it. */
type GradleProp = { type: string; key: string; value: string };
/** An AppDelegate file as `withAppDelegate` hands it over. */
type AppDelegateFile = { contents: string; language: 'objc' | 'objcpp' | 'swift' };
type PluginProps = {
  useFrameworks?: string;
  screenSlot?: string;
  enablePush?: boolean;
  deploymentTarget?: string | number;
};

/** The mods each `withX` queued, in order, so a test can run them against a starting file state. */
const queued: Array<{ platform: string; mod: Mod }> = [];

const queue = (platform: string) => (config: ExpoConfig, mod: Mod) => {
  queued.push({ platform, mod });
  return config;
};

/** The Xcode project `IOSConfig.XcodeUtils.getPbxproj` finds on disk; undefined = no native project yet. */
let mockProjectOnDisk: unknown;

jest.mock(
  '@expo/config-plugins',
  () => ({
    withPodfileProperties: queue('podfile'),
    withGradleProperties: queue('gradle'),
    withEntitlementsPlist: queue('entitlements'),
    withInfoPlist: queue('infoPlist'),
    withAppDelegate: queue('appDelegate'),
    withXcodeProject: queue('xcode'),
    withPodfile: queue('podfileRuby'),
    IOSConfig: {
      XcodeUtils: {
        getPbxproj: () => {
          if (!mockProjectOnDisk) throw new Error('no ios/ folder');
          return mockProjectOnDisk;
        },
      },
    },
    // The real guard, reimplemented exactly as Expo's: a name+version keyed record on the config,
    // checked BEFORE the plugin runs. This is the contract the old composition inverted.
    createRunOncePlugin:
      (plugin: (c: ExpoConfig, p?: PluginProps) => ExpoConfig, name: string, version?: string) =>
      (config: ExpoConfig, props?: PluginProps) => {
        const history = (config._internal ??= {}).pluginHistory ?? {};
        if (history[name]) return config;
        config._internal!.pluginHistory = { ...history, [name]: { name, version } };
        return plugin(config, props);
      },
  }),
  { virtual: true },
);

const withAppDNA = require('../app.plugin.js') as (c: ExpoConfig, p?: PluginProps) => ExpoConfig;

/** Run every mod a `withX` queued for one platform against a starting `modResults`. */
const runMods = <T>(platform: string, initial: T): T => {
  let modResults: T = initial;
  for (const entry of queued) {
    if (entry.platform !== platform) continue;
    modResults = entry.mod({ modResults, modRequest: { projectRoot: '/app' } }).modResults;
  }
  return modResults as T;
};

const OBJC_APPDELEGATE = `#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  self.moduleName = @"main";
  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

@end
`;

const SWIFT_APPDELEGATE = `import ExpoModulesCore

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate {
}
`;

beforeEach(() => {
  queued.length = 0;
  mockProjectOnDisk = undefined;
});

describe('the New Architecture', () => {
  it('is enabled on iOS — the pod install derives RCT_NEW_ARCH_ENABLED from this', () => {
    withAppDNA({});
    const podfile = runMods<Record<string, string>>('podfile', {});

    // 🔴 Was absent. `src/nativeModule.ts` then threw NEW_ARCH_ERROR on the first facade call,
    // because the TurboModule resolves on the legacy bridge but its event emitters do not exist.
    expect(podfile.newArchEnabled).toBe('true');
    expect(podfile['ios.deploymentTarget']).toBe('16.0');
  });

  it('is enabled on Android — the plugin used to write no gradle property at all', () => {
    withAppDNA({});
    const gradle = runMods<GradleProp[]>('gradle', []);

    expect(gradle).toContainEqual({ type: 'property', key: 'newArchEnabled', value: 'true' });
  });

  it('overwrites an existing newArchEnabled=false rather than appending a dead second entry', () => {
    withAppDNA({});
    const gradle = runMods<GradleProp[]>('gradle', [
      { type: 'property', key: 'newArchEnabled', value: 'false' },
    ]);

    expect(gradle.filter((p) => p.key === 'newArchEnabled')).toEqual([
      { type: 'property', key: 'newArchEnabled', value: 'true' },
    ]);
  });

  it('is reported on the resolved config, so `expo config` agrees with the property files', () => {
    const config: ExpoConfig = {};
    withAppDNA(config);
    expect(config.newArchEnabled).toBe(true);
  });
});

describe('the iOS deployment target is only ever raised', () => {
  type Settings = { IPHONEOS_DEPLOYMENT_TARGET?: string; PRODUCT_NAME?: string };
  /** An Xcode project as the `xcode` package parses it: a project, an app target and a widget, one configuration each. */
  const project = (app: string | undefined, widget = '17.0', root = app ?? '15.1') => {
    const configurations: Record<string, unknown> = {
      R: { isa: 'XCBuildConfiguration', buildSettings: { IPHONEOS_DEPLOYMENT_TARGET: root } as Settings },
      R_comment: 'Release',
      A: { isa: 'XCBuildConfiguration', buildSettings: (app ? { IPHONEOS_DEPLOYMENT_TARGET: app } : {}) as Settings },
      A_comment: 'Release',
      W: { isa: 'XCBuildConfiguration', buildSettings: { IPHONEOS_DEPLOYMENT_TARGET: widget } as Settings },
    };
    const list = (value: string) => ({ isa: 'XCConfigurationList', buildConfigurations: [{ value, comment: 'Release' }] });
    return {
      configurations,
      pbxXCBuildConfigurationSection: () => configurations,
      pbxXCConfigurationList: () => ({ LR: list('R'), LA: list('A'), LW: list('W'), LA_comment: 'x' }),
      pbxNativeTargetSection: () => ({
        TW: { productType: '"com.apple.product-type.app-extension"', buildConfigurationList: 'LW' },
        TA: { productType: '"com.apple.product-type.application"', buildConfigurationList: 'LA' },
        TA_comment: 'app',
      }),
      getFirstProject: () => ({ firstProject: { buildConfigurationList: 'LR' } }),
    };
  };
  const targetOf = (p: ReturnType<typeof project>, id: string) =>
    (p.configurations[id] as { buildSettings: Settings }).buildSettings.IPHONEOS_DEPLOYMENT_TARGET;

  /** What the pods and the app target end up with. */
  const prebuild = (p: ReturnType<typeof project>, props?: PluginProps, properties: Record<string, string> = {}) => {
    mockProjectOnDisk = p;
    withAppDNA({}, props);
    const pods = runMods<Record<string, string>>('podfile', properties)['ios.deploymentTarget'];
    runMods('xcode', p);
    return { pods, project: targetOf(p, 'R'), app: targetOf(p, 'A'), widget: targetOf(p, 'W') };
  };

  it.each([
    ['Expo 52 to 55 (15.1): both are raised to 16.0', '15.1', undefined, '16.0'],
    ['Expo 56 and later (16.4): kept, not lowered', '16.4', undefined, '16.4'],
    ['an option below what Expo needs does not lower it', '16.4', { deploymentTarget: '16.0' }, '16.4'],
    ['an option above it is used for both', '16.4', { deploymentTarget: '17.0' }, '17.0'],
    ['versions compare as numbers: 16.10 is above 16.4', '16.10', { deploymentTarget: '16.4' }, '16.10'],
    ['a number is accepted', '15.1', { deploymentTarget: 17 }, '17'],
  ])('%s', (_name, template, props, expected) => {
    expect(prebuild(project(template), props)).toEqual({ pods: expected, project: expected, app: expected, widget: '17.0' });
  });

  it('keeps a higher value another plugin already wrote for the pods', () => {
    expect(prebuild(project('15.1'), undefined, { 'ios.deploymentTarget': '17.2' }).pods).toBe('17.2');
  });

  it("does not raise the pods to a widget's target", () => {
    expect(prebuild(project('15.1', '18.0')).pods).toBe('16.0');
  });

  it("reads the project's target when the app target has none of its own", () => {
    expect(prebuild(project(undefined, '17.0', '16.4')).pods).toBe('16.4');
  });

  it('uses 16.0 and says why when the option is lower', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      expect(prebuild(project('15.1'), { deploymentTarget: '15.5', screenSlot: 'skip' })).toMatchObject({ pods: '16.0', app: '16.0' });
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('"15.5" is below iOS 16.0');
    } finally {
      warn.mockRestore();
    }
  });

  it('refuses an option that is not a version', () => {
    expect(() => withAppDNA({}, { deploymentTarget: 'latest' })).toThrow('must be an iOS version such as "16.0"');
  });
});

describe("the pods' own deployment targets (Xcode 27)", () => {
  // Xcode 27 refuses a target below iOS 15.0: "The iOS Simulator deployment target 'IPHONEOS_DEPLOYMENT_TARGET' is set to
  // 11.0, but the range of supported deployment target versions is 15.0 to 27.2.x". The SDK's Firestore graph brings
  // resource-bundle targets at 9.0 to 14.0, and the Podfile's platform does not move them: Expo 52, 54 and 56 apps and a
  // bare React Native 0.79 app did not build, measured on Xcode 27.2.
  const { addPodTargetRaise } = require('../app.plugin.js') as { addPodTargetRaise: (c: string, t: string) => string };

  /** Expo's template Podfile, cut to the parts the mod reads: the properties local and the one post_install hook. */
  const EXPO_PODFILE = `podfile_properties = JSON.parse(File.read(File.join(__dir__, 'Podfile.properties.json'))) rescue {}
platform :ios, podfile_properties['ios.deploymentTarget'] || '15.1'

target 'Probe' do
  use_expo_modules!

  post_install do |installer|
    react_native_post_install(installer, config[:reactNativePath])
  end
end
`;
  const prebuildPodfile = (contents: string, props?: PluginProps) => {
    withAppDNA({}, props);
    return runMods<{ contents: string }>('podfileRuby', { contents }).contents;
  };
  const hooks = (podfile: string) => (podfile.match(/^\s*post_install\b/gm) ?? []).length;

  it("goes into the template's own post_install, which keeps what it had", () => {
    const podfile = prebuildPodfile(EXPO_PODFILE);
    expect(hooks(podfile)).toBe(1); // CocoaPods refuses a second post_install
    expect(podfile).toContain('react_native_post_install(installer, config[:reactNativePath])');
    expect(podfile.indexOf('>>> @appdna-ai/react-native-sdk')).toBeGreaterThan(podfile.indexOf('post_install do |installer|'));
  });

  it('is idempotent: a second prebuild leaves one copy', () => {
    const once = prebuildPodfile(EXPO_PODFILE);
    queued.length = 0;
    expect(prebuildPodfile(once)).toBe(once);
  });

  it('adds a post_install when the Podfile has none', () => {
    const podfile = prebuildPodfile("platform :ios, '16.0'\ntarget 'Probe' do\nend\n");
    expect(hooks(podfile)).toBe(1);
    expect(podfile).toMatch(/post_install do \|installer\|\n\s*# >>> @appdna-ai[\s\S]*# <<< @appdna-ai[^\n]*\nend\n$/);
  });

  it("uses the hook's own block variable", () => {
    const podfile = addPodTargetRaise("post_install do |pi|\n  pi.pods_project.save\nend\n", '16.0');
    expect(podfile).toContain('pi.pods_project.targets.each');
    expect(podfile).not.toContain('installer.');
  });

  /** Runs the generated Ruby against fake pods and returns each pod's target afterwards. */
  const raise = (targets: Record<string, string | null>, properties: Record<string, string> | null, fallback = '16.0') => {
    const podfile = addPodTargetRaise('post_install do |installer|\nend\n', fallback);
    const snippet = podfile.slice(podfile.indexOf('# >>>'), podfile.lastIndexOf('# <<<'));
    const ruby = `
require 'json'
Config = Struct.new(:build_settings)
Pod = Struct.new(:name, :build_configurations)
Project = Struct.new(:targets)
Installer = Struct.new(:pods_project)
def run(installer${properties ? ', podfile_properties' : ''})
${snippet}
end
pods = JSON.parse(ARGV[0]).map { |n, t| Pod.new(n, [Config.new(t.nil? ? {} : { 'IPHONEOS_DEPLOYMENT_TARGET' => t })]) }
run(Installer.new(Project.new(pods))${properties ? ', JSON.parse(ARGV[1])' : ''})
puts JSON.generate(pods.map { |p| [p.name, p.build_configurations[0].build_settings['IPHONEOS_DEPLOYMENT_TARGET']] }.to_h)
`;
    const out = execFileSync('ruby', ['-e', ruby, JSON.stringify(targets), JSON.stringify(properties ?? {})], { encoding: 'utf8' });
    return JSON.parse(out) as Record<string, string | null>;
  };

  it("raises only the pods below the app's target, and never lowers one", () => {
    expect(
      raise({ 'gRPC-Core-grpc': '11.0', 'lottie-ios-LottiePrivacyInfo': '13.0', exact: '16.4', higher: '17.0', inherits: null }, {
        'ios.deploymentTarget': '16.4',
      }),
    ).toEqual({ 'gRPC-Core-grpc': '16.4', 'lottie-ios-LottiePrivacyInfo': '16.4', exact: '16.4', higher: '17.0', inherits: null });
  });

  it('compares versions as numbers: 16.10 is above 16.4', () => {
    expect(raise({ a: '16.4', b: '16.10' }, { 'ios.deploymentTarget': '16.10' })).toEqual({ a: '16.10', b: '16.10' });
  });

  it("falls back to the plugin's target when the Podfile has no properties", () => {
    expect(raise({ a: '9.0', b: '16.0' }, null, '16.0')).toEqual({ a: '16.0', b: '16.0' });
  });
});

describe('the Fabric screen slot under dynamic frameworks', () => {
  it('registers AppdnaScreenSlotView in the AppDelegate the plugin itself forces the need for', () => {
    withAppDNA({});
    expect(runMods<Record<string, string>>('podfile', {})['ios.useFrameworks']).toBe('dynamic');

    const appDelegate = runMods<AppDelegateFile>('appDelegate', {
      contents: OBJC_APPDELEGATE,
      language: 'objcpp',
    });

    // 🔴 Without this, <AppDNAScreenSlot> renders "Unimplemented component:
    // <AppdnaScreenSlotView>" — no throw, no warning — for EVERY Expo customer.
    expect(appDelegate.contents).toContain(
      '#import <appdna_sdk_react_native/AppdnaFabricComponents.h>',
    );
    expect(appDelegate.contents).toContain('- (NSDictionary<NSString *, Class<RCTComponentViewProtocol>> *)thirdPartyFabricComponents');
    expect(appDelegate.contents).toContain('addEntriesFromDictionary:AppdnaFabricComponents()');

    // The override must land INSIDE @implementation, not before it.
    expect(appDelegate.contents.indexOf('thirdPartyFabricComponents')).toBeGreaterThan(
      appDelegate.contents.indexOf('@implementation AppDelegate'),
    );
    // ...and the import OUTSIDE it.
    expect(appDelegate.contents.indexOf('AppdnaFabricComponents.h')).toBeLessThan(
      appDelegate.contents.indexOf('@implementation AppDelegate'),
    );
  });

  it('is idempotent — prebuild regenerates the AppDelegate and re-runs every mod', () => {
    withAppDNA({});
    const once = runMods<AppDelegateFile>('appDelegate', { contents: OBJC_APPDELEGATE, language: 'objcpp' });

    queued.length = 0;
    withAppDNA({});
    const twice = runMods<AppDelegateFile>('appDelegate', { contents: once.contents, language: 'objcpp' });

    // A second override in the same @implementation would not compile. (The method body names the
    // selector twice — declaration and `super` call — so count the DECLARATION.)
    expect(twice.contents).toBe(once.contents);
    expect(twice.contents.match(/^- \(NSDictionary.*thirdPartyFabricComponents$/gm)).toHaveLength(1);
    expect(twice.contents.match(/AppdnaFabricComponents\.h/g)).toHaveLength(1);
  });

  it('degrades gracefully on a Swift AppDelegate (Expo 53+): warns + skips, does NOT hard-block', () => {
    // Expo 53+ ships a Swift AppDelegate. Throwing here hard-blocked every new Expo-53 app on the
    // default dynamic frameworks (static frameworks are an escape, but not one to force). Instead the plugin warns
    // and skips the ScreenSlot Fabric registration — the SDK still installs; the slot needs a manual
    // override on Expo 53 (a native Swift path is a follow-up).
    withAppDNA({});
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    let appDelegate: AppDelegateFile | undefined;
    expect(() => {
      appDelegate = runMods<AppDelegateFile>('appDelegate', { contents: SWIFT_APPDELEGATE, language: 'swift' });
    }).not.toThrow();
    expect(appDelegate!.contents).toBe(SWIFT_APPDELEGATE); // untouched — registration skipped, not blind-patched
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/SWIFT AppDelegate/));
    // The message said FirebaseFirestore REQUIRES dynamic frameworks and called the static option
    // "link statically". Static frameworks work (sdk-ci's pods-static leg); only static LIBRARIES fail.
    const message = String(warn.mock.calls[0]?.[0]);
    expect(message).toMatch(/Use static frameworks/);
    expect(message).toMatch(/not static libraries/);
    expect(message).toContain('{ "useFrameworks": "static" }');
    expect(message).not.toMatch(/requires it|forces it|Link statically/);
    warn.mockRestore();
  });

  it('touches no AppDelegate under static linkage — codegen registers the component there', () => {
    withAppDNA({}, { useFrameworks: 'static' });

    expect(runMods<Record<string, string>>('podfile', {})['ios.useFrameworks']).toBe('static');
    expect(queued.some((q) => q.platform === 'appDelegate')).toBe(false);
  });

  it('honours the documented escape hatch', () => {
    withAppDNA({}, { screenSlot: 'skip' });
    expect(queued.some((q) => q.platform === 'appDelegate')).toBe(false);
  });
});

describe('the run-once guard', () => {
  it('applies the mods once when the plugin is listed twice', () => {
    let config: ExpoConfig = {};
    config = withAppDNA(config);
    config = withAppDNA(config);

    // 🔴 `createRunOncePlugin` used to wrap `(c) => c` and run AFTER the mods, so it guarded
    // nothing: a config listing the plugin twice queued — and applied — every mod twice.
    expect(queued.filter((q) => q.platform === 'podfile')).toHaveLength(1);
    expect(queued.filter((q) => q.platform === 'gradle')).toHaveLength(1);
    expect(queued.filter((q) => q.platform === 'appDelegate')).toHaveLength(1);
    expect(config._internal!.pluginHistory!['@appdna-ai/react-native-sdk']).toBeDefined();
  });
});

describe('push', () => {
  it('stays off unless the host asks for it', () => {
    withAppDNA({});
    expect(queued.some((q) => q.platform === 'entitlements')).toBe(false);
  });

  it('adds the APNs entitlement and the background mode when it is asked for', () => {
    withAppDNA({}, { enablePush: true });

    expect(runMods<Record<string, string>>('entitlements', {})['aps-environment']).toBe(
      'development',
    );
    const infoPlist = runMods<Record<string, string[]>>('infoPlist', {});
    expect(infoPlist.UIBackgroundModes).toContain('remote-notification');
  });
});

describe('what Expo resolves', () => {
  it('can load the plugin through the package name', () => {
    // Node answers `<package>/app.plugin.js` from the `exports` map alone: the file was shipped and not listed, so
    // `expo prebuild` stopped with "Unable to resolve a valid config plugin". Plain Node, not this runner's resolver.
    const root = path.resolve(__dirname, '..');
    const out = execFileSync(
      process.execPath,
      ['-p', "require.resolve('@appdna-ai/react-native-sdk/app.plugin.js')"],
      { cwd: root, encoding: 'utf8' },
    );
    expect(out.trim()).toBe(path.join(fs.realpathSync(root), 'app.plugin.js'));
  });
});

describe('background upload', () => {
  it('does not list the task identifier: nothing here registers it', () => {
    withAppDNA({}, { enablePush: true });
    expect(runMods<Record<string, string[]>>('infoPlist', {}).BGTaskSchedulerPermittedIdentifiers).toBeUndefined();
  });
});
