/**
 * Puts every file of the BUILT package through a React Native Babel preset, the way an app's bundler does: the source
 * tests cannot see a file that only the app's bundler refuses. `npm run check:built` after `npm run build`.
 *
 *   node scripts/check-built-package.js [package dir] [preset dir or name]
 */
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const preset = require.resolve(process.argv[3] || '@react-native/babel-preset');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);

let failed = 0;
let files = 0;
for (const build of ['module', 'commonjs']) {
  for (const file of walk(path.join(root, 'lib', build))) {
    for (const dev of [true, false]) {
      files += 1;
      try {
        babel.transformSync(fs.readFileSync(file, 'utf8'), {
          filename: file, babelrc: false, configFile: false, envName: dev ? 'development' : 'production', presets: [preset],
          caller: { name: 'metro', bundler: 'metro', platform: 'android', isDev: dev },
        });
      } catch (error) {
        failed += 1;
        console.error(`✗ ${path.relative(root, file)} (${dev ? 'development' : 'production'}): ${String(error.message).split('\n')[0].split(': ').pop()}`);
      }
    }
  }
}
if (files === 0) { console.error('no built file found: run "npm run build" first'); process.exit(1); }
console.log(`${files - failed} of ${files} transforms of the built package pass ${preset.split('node_modules/').pop().replace(/\/(src|build)\/.*$/, '')}`);
process.exit(failed ? 1 : 0);
