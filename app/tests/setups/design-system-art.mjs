// Downloads the pictures the design system titles name, once, into the
// gitignored app/tests/.tmp-art folder. The capture's proxy serves the files
// from there, so a second capture downloads nothing. A picture that cannot be
// downloaded stops the capture with a clear text: the app must never fall
// back to a coloured field in silence. No dependency beyond node:fs.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const titlesPath = join(here, 'design-system-titles.json');
const artDir = join(here, '..', '.tmp-art');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Magic bytes of the formats the sources answer, so a saved file is known to
// be a picture and not an error page.
function imageKind(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return '';
}

async function download(url, file) {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await sleep(1500 * attempt);
    let r;
    try {
      r = await fetch(url, { redirect: 'follow' });
    } catch (e) {
      continue;
    }
    if (r.status === 429 || r.status >= 500) continue;
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    const kind = imageKind(buf);
    if (!kind) throw new Error('answer is not a picture');
    writeFileSync(file, buf);
    return kind;
  }
  throw new Error('no answer after retries');
}

export async function downloadArt(log = console.error) {
  const titles = JSON.parse(readFileSync(titlesPath, 'utf8'));
  const art = titles.art ?? {};
  const files = Object.keys(art).sort();
  mkdirSync(artDir, { recursive: true });
  const missing = files.filter((f) => !existsSync(join(artDir, f)));
  if (!missing.length) {
    log(`design-system art: ${files.length} pictures already in ${artDir}`);
    return { total: files.length, downloaded: 0 };
  }
  log(`design-system art: downloading ${missing.length} of ${files.length} pictures into ${artDir}`);
  const failed = [];
  let done = 0;
  // Four at a time: the sources are public and rate limited.
  const queue = [...missing];
  const worker = async () => {
    while (queue.length) {
      const f = queue.shift();
      try {
        await download(art[f], join(artDir, f));
        done += 1;
        if (done % 50 === 0) log(`design-system art: ${done}/${missing.length}`);
      } catch (e) {
        failed.push(`${f}: ${e.message}`);
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (failed.length) {
    throw new Error(`design-system art: ${failed.length} pictures could not be downloaded:\n${failed.slice(0, 20).join('\n')}`);
  }
  log(`design-system art: ${done} pictures downloaded`);
  return { total: files.length, downloaded: done };
}

// Run directly: download, then print one line.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  downloadArt()
    .then((r) => console.log(`design-system art: ready (${r.total} pictures, ${r.downloaded} downloaded)`))
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
