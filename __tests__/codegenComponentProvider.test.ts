/**
 * The screen slot's iOS component is named in `codegenConfig.ios.componentProvider` (#3404).
 *
 * React Native 0.81's codegen (Expo 54) no longer finds a third-party Fabric component by crawling the library's
 * `.mm` files: it generated an EMPTY `RCTThirdPartyComponentsProvider`, and `<AppDNAScreenSlot>` drew React's
 * "Unimplemented component: <AppdnaScreenSlotView>". 0.79 still crawled and warned "[DEPRECATED]
 * @appdna-ai/react-native-sdk should add the 'ios.componentProvider' property in their codegenConfig".
 */
import * as fs from 'fs';
import * as path from 'path';

const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

describe('codegenConfig.ios.componentProvider', () => {
  it('maps the screen slot component to its class', () => {
    expect(pkg.codegenConfig.ios.componentProvider).toEqual({ AppdnaScreenSlotView: 'AppdnaScreenSlotView' });
  });

  it('names a class this package really implements on iOS', () => {
    const source = fs.readFileSync(path.join(root, 'ios', 'AppdnaScreenSlotView.mm'), 'utf8');
    for (const cls of Object.values(pkg.codegenConfig.ios.componentProvider as Record<string, string>)) {
      expect(source).toMatch(new RegExp(`@interface ${cls}\\s*:\\s*RCTViewComponentView`));
    }
  });

  it('names every native component the JS specs declare', () => {
    const specs = fs.readdirSync(path.join(root, 'src', 'specs')).map((f) => fs.readFileSync(path.join(root, 'src', 'specs', f), 'utf8'));
    const declared = specs.flatMap((s) => [...s.matchAll(/codegenNativeComponent<[^>]*>\(\s*'(\w+)'/g)].map((m) => m[1]));
    expect(declared.length).toBeGreaterThan(0);
    expect(Object.keys(pkg.codegenConfig.ios.componentProvider).sort()).toEqual([...new Set(declared)].sort());
  });
});
