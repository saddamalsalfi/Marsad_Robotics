'use strict';
// Check local references without fetching external services or installing dependencies.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const omit = new Set(['.git', 'node_modules', 'artifacts', '.venv', '__pycache__']);
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => omit.has(e.name) ? [] :
    e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
}
let checked = 0;
function check(file, target) {
  if (/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(target)) return;
  target = decodeURIComponent(target.split(/[?#]/)[0]);
  if (!target) return;
  const absolute = path.resolve(path.dirname(file), target);
  assert(absolute.startsWith(root + path.sep) && fs.existsSync(absolute),
    path.relative(root,file) + ' -> ' + target);
  checked++;
}
for (const file of walk(root)) {
  if (!/\.(?:html|md|c?js)$/.test(file) || file.includes(path.sep+'vendor'+path.sep)) continue;
  const s = fs.readFileSync(file,'utf8');
  if (file.endsWith('.html')) {
    for (const m of s.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) check(file,m[1]);
  } else if (file.endsWith('.md')) {
    for (const m of s.matchAll(/!?\[[^\]\n]*\]\(([^)\s]+)\)/g)) check(file,m[1]);
  } else {
    for (const m of s.matchAll(/require\(['"](\.\.?\/[^'"]+)['"]\)/g)) {
      require.resolve(path.resolve(path.dirname(file),m[1])); checked++;
    }
  }
}
assert(fs.readFileSync(path.join(root,'README.md'),'utf8').includes('(README-AR.md)'));
assert(fs.readFileSync(path.join(root,'README-AR.md'),'utf8').includes('(README.md)'));
console.log('PASS: ' + checked + ' local HTML, Markdown and static CommonJS references; reciprocal README links.');
