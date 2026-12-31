/* Copies the current directory into the extension, so both always use the same data. Run:  node tools/build-extension.mjs
   Then load the "extension" folder in Chrome, or zip it for the Chrome Web Store. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'extension/data'), page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const list = name => { const m = page.match(new RegExp(`const ${name} = (?:new Set\\()?'([^']+)'`)); if (!m) throw new Error(name + ' was not found in index.html'); return m[1].trim().split(/\s+/); };
fs.mkdirSync(out, { recursive: true }); for (const f of ['registry.js', 'hints.js']) fs.copyFileSync(path.join(root, 'data', f), path.join(out, f));
fs.writeFileSync(path.join(out, 'lists.js'), `window.SADIQ_LISTS = ${JSON.stringify({ genuine: list('NOT_FAKES'), open: [...list('FREE_MAIL'), ...list('FREE_HOSTS')] })};\n`);
console.log('The extension folder is ready.');
