// Writes the sizes of our own files in rem, with the same rules as the build (app/frontend/px-to-rem.ts).
//
//   node design-system/scripts/px-to-rem.mjs <file or folder> ...           rewrite
//   node design-system/scripts/px-to-rem.mjs --check <file or folder> ...   name each size in px, change nothing
//
// It reads .css files and the style block of .svelte files. Files of HolyArrs itself stay as they
// are, so an update of HolyArrs still merges. The build turns their sizes into rem.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { toRem } from '../../app/frontend/px-to-rem.ts';

const postcss = createRequire(new URL('../../app/frontend/package.json', import.meta.url))('postcss');
const args = process.argv.slice(2);
const check = args.includes('--check');
const paths = args.filter((a) => a !== '--check');
if (!paths.length) {
	console.error('usage: node design-system/scripts/px-to-rem.mjs [--check] <file or folder> ...');
	process.exit(2);
}
const files = (p) => (statSync(p).isDirectory() ? readdirSync(p).filter((n) => n !== 'node_modules').flatMap((n) => files(join(p, n))) : /\.(css|svelte)$/.test(p) ? [p] : []);
let found = 0;
for (const file of paths.flatMap(files)) {
	const convert = (css) => {
		const root = postcss.parse(css);
		let hits = 0;
		root.walkDecls((d) => {
			const next = d.parent.name === 'property' ? d.value : toRem(d.prop, d.value);
			if (next === d.value) return;
			hits++;
			if (check) console.log(`${file}: ${d.prop}: ${d.value}`);
			d.value = next;
		});
		found += hits;
		return hits ? root.toString() : css;
	};
	const text = readFileSync(file, 'utf8');
	const next = file.endsWith('.css') ? convert(text) : text.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, css, z) => a + convert(css) + z);
	if (!check && next !== text) writeFileSync(file, next);
}
console.log(check ? `${found} sizes in px` : `${found} values rewritten`);
process.exit(check && found ? 1 : 0);
