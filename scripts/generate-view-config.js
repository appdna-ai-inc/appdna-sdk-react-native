/**
 * Runs after `bob build`: writes each `src/specs/*NativeComponent.ts` into `lib/` with its view config already generated.
 *
 * React Native's Babel preset generates a view's config in the APP's bundler, from the spec's types. `bob` strips the
 * types, so `lib/module` carried a bare `export default codegenNativeComponent('…')`, and the preset stops on that:
 * "Could not find component config for native component". Metro reads the package's `exports` from React Native 0.79 on,
 * and so loads `lib/module`: no app on 0.79 or newer could bundle. (Older versions load `lib/commonjs`, which the preset
 * does not recognise, and fell back to a config built at run time.)
 *
 * The generator here is React Native's own (`@react-native/babel-plugin-codegen`), and its output for this spec is the
 * same on 0.76, 0.81 and 0.83. A file that already holds its config has nothing left for the app's preset to do.
 */
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const specs = path.join(root, 'src/specs');
const preset = path.dirname(require.resolve('@react-native/babel-preset/package.json'));
const from = (name) => require(require.resolve(name, { paths: [preset, root] }));

const files = fs.readdirSync(specs).filter((f) => /NativeComponent\.tsx?$/.test(f));
if (files.length === 0) throw new Error('no *NativeComponent.ts spec found in src/specs');

for (const file of files) {
  const source = path.join(specs, file);
  for (const [build, modules] of [['module', []], ['commonjs', [from('@babel/plugin-transform-modules-commonjs')]]]) {
    const out = path.join(root, 'lib', build, 'specs', file.replace(/\.tsx?$/, '.js'));
    if (!fs.existsSync(out)) throw new Error(`${out} is missing: run "bob build" first`);
    const result = babel.transformSync(fs.readFileSync(source, 'utf8'), {
      filename: source,
      sourceFileName: path.relative(path.dirname(out), source),
      babelrc: false,
      configFile: false,
      sourceMaps: true,
      plugins: [from('@react-native/babel-plugin-codegen'), from('@babel/plugin-transform-typescript'), ...modules],
    });
    if (!/uiViewClassName/.test(result.code)) throw new Error(`no view config was generated for ${file}`);
    fs.writeFileSync(out, `${result.code}\n//# sourceMappingURL=${path.basename(out)}.map\n`);
    fs.writeFileSync(`${out}.map`, JSON.stringify(result.map));
  }
  console.log(`view config written into lib/ for ${file}`);
}
