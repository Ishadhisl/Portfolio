// Certificates pipeline.
//   1. Every PDF / image you drop into  certificates-inbox/  is imported: PDFs become a JPG in images/certificates/,
//      the title, issuer and date are read from the file name or from the PDF text (Cisco Networking Academy and
//      Oracle certificates are recognised automatically), and the original is moved to certificates-inbox/processed/.
//   2. data/certificates.json (the list, edit it by hand if you like) is sorted newest first and written to
//      data/certificates.js, which is the file the website loads.
// Runs in GitHub Actions (.github/workflows/update-certificates.yml); it can also be run locally:
//   node scripts/build-certificates.mjs        (PDF import needs poppler: pdftotext and pdftoppm)
import { readFile, writeFile, readdir, mkdir, rename, copyFile, access } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const run = promisify(execFile);

const INBOX = 'certificates-inbox';
const DONE = path.join(INBOX, 'processed');
const IMG_DIR = 'images/certificates';
const LIST = 'data/certificates.json';
const OUT = 'data/certificates.js';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PDF = new Set(['.pdf']);
const IMAGE = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const exists = p => access(p).then(() => true, () => false);
const pad = n => String(n).padStart(2, '0');
const monthIndex = name => MONTHS.findIndex(m => m.toLowerCase() === String(name).slice(0, 3).toLowerCase());

/** "2026-12-25" -> "25 Dec 2026" */
export function formatDate(sort) {
    const [y, m, d] = sort.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "2028-12" -> "Dec 2028" */
function formatMonth(ym) {
    const [y, m] = ym.split('-').map(Number);
    return `${MONTHS[m - 1]} ${y}`;
}

export function slugify(text) {
    return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'certificate';
}

/**
 * File name convention:  2026-12-25__Linux-Essentials__Cisco-Networking-Academy.pdf
 * optional end:          __valid-until-2028-12      (a dash in the name becomes a space)
 */
export function parseFilename(stem) {
    const m = stem.match(/^(\d{4})-(\d{2})-(\d{2})__(.+?)__(.+?)(?:__valid-until-(\d{4})-(\d{2}))?$/);
    if (!m) return null;
    const [, y, mo, d, title, issuer, vy, vm] = m;
    if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return null;
    return {
        sort: `${y}-${mo}-${d}`,
        title: title.replace(/-+/g, ' ').trim(),
        issuer: issuer.replace(/-+/g, ' ').trim(),
        validUntil: vy ? `${vy}-${vm}` : ''
    };
}

/** Reads the text of a Cisco Networking Academy or Oracle certificate. Returns null when it is not recognised. */
export function parseCertText(text) {
    const cisco = text.match(/successfully completing\s+([\s\S]+?)\s+offered by/i);
    const ciscoDate = text.match(/(\d{1,2})\s+([A-Z][a-z]{2})\s+(\d{4})\s+Completion Date/);
    if (/Cisco Networking Academy/i.test(text) && cisco && ciscoDate) {
        const mi = monthIndex(ciscoDate[2]);
        if (mi >= 0) {
            return {
                title: cisco[1].replace(/\s+/g, ' ').trim(),
                issuer: 'Cisco Networking Academy',
                sort: `${ciscoDate[3]}-${pad(mi + 1)}-${pad(+ciscoDate[1])}`,
                validUntil: ''
            };
        }
    }
    const oracle = text.match(/Oracle Cloud Infrastructure Certified ([^\n]+)/);
    const long = /([A-Z][a-z]+) (\d{1,2}), (\d{4})/;
    const issued = text.split('\n').map(l => l.trim()).find(l => new RegExp(`^${long.source}$`).test(l));
    if (oracle && issued) {
        const [, mon, day, year] = issued.match(long);
        const mi = monthIndex(mon);
        const valid = text.match(/valid until ([A-Z][a-z]+) \d{1,2}, (\d{4})/);
        if (mi >= 0) {
            const vi = valid ? monthIndex(valid[1]) : -1;
            return {
                title: `Oracle Cloud Infrastructure ${oracle[1].trim()}`,
                issuer: 'Oracle',
                sort: `${year}-${pad(mi + 1)}-${pad(+day)}`,
                validUntil: vi >= 0 ? `${valid[2]}-${pad(vi + 1)}` : ''
            };
        }
    }
    return null;
}

export function displayDate(meta) {
    return formatDate(meta.sort) + (meta.validUntil ? ` (valid until ${formatMonth(meta.validUntil)})` : '');
}

/** Newest first. Equal dates keep their current order. */
export function sortList(list) {
    return list.map((c, i) => [c, i]).sort((a, b) => (b[0].sort || '').localeCompare(a[0].sort || '') || a[1] - b[1]).map(x => x[0]);
}

export function renderJs(list) {
    const rows = list.map(({ sort, ...c }) => c); // "sort" is only needed here, not on the website
    return [
        '/*',
        ' * Certificates shown on the portfolio (newest first).',
        ' * AUTO-GENERATED from data/certificates.json by scripts/build-certificates.mjs. Do not edit this file by hand.',
        ' *',
        ' * To add a certificate: drop its PDF (or image) into the  certificates-inbox/  folder on GitHub.',
        ' * See certificates-inbox/README.md. To change a title or date later, edit data/certificates.json.',
        ' */',
        'window.CERTIFICATES = ' + JSON.stringify(rows, null, 4) + ';',
        ''
    ].join('\n');
}

async function pdfText(file) {
    const { stdout } = await run('pdftotext', ['-f', '1', '-l', '1', file, '-']);
    return stdout;
}

async function pdfToJpg(file, outBase) {
    await run('pdftoppm', ['-jpeg', '-jpegopt', 'quality=85', '-r', '150', '-singlefile', '-f', '1', '-l', '1', file, outBase]);
}

async function moveToProcessed(file) {
    await mkdir(DONE, { recursive: true });
    let target = path.join(DONE, path.basename(file));
    if (await exists(target)) {
        const ext = path.extname(target);
        target = path.join(DONE, `${path.basename(target, ext)}-${Date.now()}${ext}`);
    }
    await rename(file, target);
}

async function importInbox(list) {
    await mkdir(INBOX, { recursive: true });
    const names = (await readdir(INBOX, { withFileTypes: true })).filter(e => e.isFile()).map(e => e.name).sort();
    let imported = 0;
    for (const name of names) {
        const ext = path.extname(name).toLowerCase();
        const isPdf = PDF.has(ext);
        if (!isPdf && !IMAGE.has(ext)) continue; // README and other files are ignored
        const input = path.join(INBOX, name);
        const stem = path.basename(name, path.extname(name));

        let meta = parseFilename(stem);
        let source = 'file name';
        if (!meta && isPdf) {
            try { meta = parseCertText(await pdfText(input)); source = 'PDF text'; } catch (e) { console.warn(`Could not read the text of ${name}: ${e.message}`); }
        }
        if (!meta) {
            const t = new Date();
            meta = { sort: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`, title: stem.replace(/[-_]+/g, ' ').trim(), issuer: '', validUntil: '' };
            source = 'fallback';
            console.log(`::warning::${name}: title, issuer and date could not be read. Fix them in data/certificates.json (or rename the file like 2026-12-25__Linux-Essentials__Cisco-Networking-Academy.pdf).`);
        }

        const slug = `${meta.sort}-${slugify(meta.title)}`;
        const file = isPdf ? `${slug}.jpg` : `${slug}${ext === '.jpeg' ? '.jpg' : ext}`;
        await mkdir(IMG_DIR, { recursive: true });
        if (isPdf) await pdfToJpg(input, path.join(IMG_DIR, slug));
        else await copyFile(input, path.join(IMG_DIR, file));

        const entry = { file, title: meta.title, issuer: meta.issuer, date: displayDate(meta), sort: meta.sort };
        const at = list.findIndex(c => c.file === file);
        if (at >= 0) list[at] = entry; else list.unshift(entry);
        await moveToProcessed(input);
        imported++;
        console.log(`Imported ${name} (read from ${source}): ${entry.title} | ${entry.issuer || '-'} | ${entry.date}`);
    }
    return imported;
}

async function main() {
    let list = [];
    try { list = JSON.parse(await readFile(LIST, 'utf8')); } catch { /* first run */ }
    const imported = await importInbox(list);
    list = sortList(list);

    const json = JSON.stringify(list, null, 2) + '\n';
    const js = renderJs(list);
    let currentJson = '', currentJs = '';
    try { currentJson = await readFile(LIST, 'utf8'); } catch { /* none yet */ }
    try { currentJs = await readFile(OUT, 'utf8'); } catch { /* none yet */ }
    if (json !== currentJson) await writeFile(LIST, json);
    if (js !== currentJs) await writeFile(OUT, js);
    console.log(imported ? `${imported} certificate(s) imported, ${list.length} in total.` : `No new certificates. ${list.length} in total.`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    main().catch(e => { console.error(e); process.exit(1); });
}
