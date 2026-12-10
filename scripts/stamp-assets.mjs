// Cache busting: adds "?v=<content hash>" to the CSS and JS links, so a browser can never combine a new
// page with an old cached script or stylesheet. Run after editing those files:  node scripts/stamp-assets.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const ASSETS = ['css/style.css', 'js/script.js', 'data/certificates.js', 'data/repos.js'];
const PAGES = ['index.html', '404.html'];

const versions = {};
for (const file of ASSETS) {
    const text = (await readFile(file, 'utf8')).replace(/\r\n/g, '\n'); // same hash on Windows and Linux
    versions[file] = createHash('sha256').update(text).digest('hex').slice(0, 8);
}

for (const page of PAGES) {
    let html = await readFile(page, 'utf8');
    for (const [file, version] of Object.entries(versions)) {
        // matches href="css/style.css", href="/My_portfolio/css/style.css?v=abc12345", src="js/script.js" ...
        const link = new RegExp(`((?:href|src)="(?:/My_portfolio/)?${file.replace(/[./]/g, '\\$&')})(?:\\?v=[0-9a-f]+)?"`, 'g');
        html = html.replace(link, `$1?v=${version}"`);
    }
    await writeFile(page, html);
}
console.log(Object.entries(versions).map(([f, v]) => `${f}?v=${v}`).join('\n'));
