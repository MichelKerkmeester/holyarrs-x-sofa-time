// Checks the shape, the links and the banned words of the design system
// Markdown. Run it from the root of the repository.
//
//   node design-system/scripts/check-readme-shape.mjs [--root DIR] [paths...]
//
// With no paths it checks every .md file under DIR/design-system. Without
// --root, DIR is two folders above this script, the root of the repository.
// Paths resolve against DIR. Exit codes: 0 no issues, 1 any issue or a walk
// that found no document, 2 bad argument. It writes nothing.
//
// Front matter, fenced code and generated component-pages blocks skip the
// shape and word checks. Links are checked on every line outside fenced code
// and inline code, including front matter and generated blocks.

import { readFileSync, readdirSync, existsSync, statSync, realpathSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SENTENCE_WORDS = 22;
export const PARAGRAPH_MIN = 2;
export const PARAGRAPH_MAX = 40;
export const BULLET_MIN = 2;
export const BULLET_MAX = 35;
export const CELL_WORDS = 25;
export const LIST_ITEMS = 8;
export const HEADING_DEPTH = 3;
export const FRONT_MATTER_PAGE_KEYS = ['title', 'description', 'route'];

// The full section order per document form. A required section is a section
// that is not optional. Present sections must follow this order.
export const PART_SECTIONS = [
  'When to use it',
  'Anatomy',
  'Variants',
  'Sizes',
  'States',
  'Behaviour',
  'Keyboard and screen reader',
  'Properties',
  'Tokens',
  'Where it is used',
  'Notes for engineers',
];
export const PART_OPTIONAL = ['Variants', 'Sizes', 'Behaviour', 'Notes for engineers'];
export const PAGE_SECTIONS = [
  'What you can do',
  'Layout',
  'Window width',
  'States',
  'Rules',
  'Keyboard and screen reader',
  'Change this page',
  'More about this page',
];
export const PAGE_OPTIONAL = ['Rules', 'Keyboard and screen reader', 'Change this page', 'More about this page'];
export const TOKEN_SECTIONS = ['When to use it', 'What it holds', 'Rules', 'Change it safely'];
export const TOKEN_OPTIONAL = ['Rules', 'Change it safely'];

// The 14 banned words of app/backend/cmd/holyarrs/words_test.go. The test
// file parses that source and fails when this copy drifts.
export const BANNED_WORDS = [
  'Monitored',
  'Activity',
  'Wanted',
  'Cutoff',
  'Quality Profile',
  'Root Folder',
  'Download Client',
  'Interactive Search',
  'Manual Import',
  'Grabbed',
  'Connections',
  'Discover',
  'Collections',
  'Series',
];

const USAGE = 'usage: node design-system/scripts/check-readme-shape.mjs [--root <dir>] [paths...]';
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const MARKER_RE = /^<!-- component-pages:[a-z-]+:(start|end) -->$/;
const FENCE_RE = /^(```|~~~)/;
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const BULLET_RE = /^\s*(?:[-+*]|\d+[.)])\s+(.*)$/;
const RULE_RE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const LINK_RE = /(!?)\[([^\]]*)\]\(([^)]*)\)/g;
const CODE_SPAN_RE = /``[^`]*``|`[^`]*`/g;
const WORD_RE = /[\p{L}\p{N}]/u;
const SENTENCE_END_RE = /[.!?](?=\s|$)|:(?=\s|$)/g;

// Word-boundary regex over the banned words, case sensitive like the Go
// source. No case folding is applied anywhere. The regex is global, so scan
// with matchAll or reset lastIndex before exec.
export function bannedWordRegex() {
  const quoted = BANNED_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp('\\b(' + quoted.join('|') + ')\\b', 'g');
}

// Replaces code spans with a space, so links and words inside code are never
// seen. Fenced code never reaches this function.
export function stripCodeSpans(text) {
  return text.replace(CODE_SPAN_RE, ' ');
}

// The visible text of a markdown fragment for word scanning: code spans and
// images count as nothing, a link counts as its text.
export function scanText(text) {
  return stripCodeSpans(text).replace(LINK_RE, (m, bang, label) => (bang ? ' ' : ' ' + label + ' '));
}

// The text used for word counting: a code span counts as one word, a link
// counts as the words of its text, an image counts as none. Code spans are
// replaced first, so link-like text inside code is never seen.
export function plainText(text) {
  return text
    .replace(CODE_SPAN_RE, ' x ')
    .replace(LINK_RE, (m, bang, label) => (bang ? ' ' : ' ' + label + ' '));
}

// A word is a run without spaces that holds a letter or a digit.
export function countWords(text) {
  return text.split(/\s+/).filter((t) => t.length > 0 && WORD_RE.test(t)).length;
}

// Splits prepared text into sentences. A sentence ends at ., !, ? or : followed
// by a space or the end of the text, so Button.svelte and 1.4.26 do not end one.
export function splitSentences(text) {
  const parts = [];
  let start = 0;
  SENTENCE_END_RE.lastIndex = 0;
  let m;
  while ((m = SENTENCE_END_RE.exec(text)) !== null) {
    parts.push(text.slice(start, m.index + 1));
    start = m.index + 1;
    while (start < text.length && /\s/.test(text[start])) start++;
    SENTENCE_END_RE.lastIndex = start;
  }
  const rest = text.slice(start).trim();
  if (rest.length > 0) parts.push(rest);
  return parts.map((s) => s.trim()).filter((s) => s.length > 0);
}

// The document form comes from the path under design-system.
export function docForm(relUnderDesignSystem) {
  const rel = relUnderDesignSystem.split(sep).join('/');
  if (rel === 'README.md') return 'root';
  if (/^components\/(atoms|molecules|organisms|skeletons)\/[^/]+\/README\.md$/.test(rel)) return 'part';
  if (/^components\/tokens\/[^/]+\/README\.md$/.test(rel)) return 'token';
  if (rel === 'tokens/README.md') return 'token';
  const pageMatch = rel.match(/^pages\/(.+)\/README\.md$/);
  if (pageMatch) {
    const parent = pageMatch[1].split('/').pop();
    if (parent !== 'code' && parent !== 'screenshots') return 'page';
  }
  return 'text';
}

function sectionPlan(form) {
  if (form === 'part') return { all: PART_SECTIONS, optional: PART_OPTIONAL };
  if (form === 'page') return { all: PAGE_SECTIONS, optional: PAGE_OPTIONAL };
  if (form === 'token') return { all: TOKEN_SECTIONS, optional: TOKEN_OPTIONAL };
  return null;
}

// Classifies every line as frontmatter, fence, marker, generated or hand.
function classifyLines(text) {
  const lines = text.split(/\r?\n/);
  const out = [];
  let inFront = lines.length > 0 && lines[0].trim() === '---';
  let inFence = false;
  let inGen = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (inFront) {
      out.push({ n: i + 1, raw, kind: 'frontmatter' });
      if (i > 0 && (trimmed === '---' || trimmed === '...')) inFront = false;
      continue;
    }
    if (inFence) {
      out.push({ n: i + 1, raw, kind: 'fence' });
      if (FENCE_RE.test(trimmed)) inFence = false;
      continue;
    }
    if (FENCE_RE.test(trimmed)) {
      inFence = true;
      out.push({ n: i + 1, raw, kind: 'fence' });
      continue;
    }
    const marker = raw.match(MARKER_RE);
    if (marker) {
      inGen = marker[1] === 'start';
      out.push({ n: i + 1, raw, kind: 'marker' });
      continue;
    }
    out.push({ n: i + 1, raw, kind: inGen ? 'generated' : 'hand' });
  }
  // An open block hides every line below it from the checks.
  out.unclosed = inFence ? 'code fence' : inGen ? 'generated block' : inFront ? 'front matter' : null;
  return out;
}

// Builds the shape blocks from the hand lines. A paragraph is a run of text
// lines between blank lines that is no heading, list, table, image or fence.
function buildBlocks(lines) {
  const blocks = [];
  let para = null;
  const flush = () => {
    if (para) {
      blocks.push({ type: 'paragraph', n: para.n, text: para.parts.join(' ') });
      para = null;
    }
  };
  for (const line of lines) {
    if (line.kind !== 'hand') {
      flush();
      continue;
    }
    const trimmed = line.raw.trim();
    if (trimmed === '' || RULE_RE.test(trimmed)) {
      flush();
      continue;
    }
    const heading = trimmed.match(HEADING_RE);
    if (heading) {
      flush();
      blocks.push({ type: 'heading', n: line.n, depth: heading[1].length, text: heading[2] });
      continue;
    }
    const bullet = line.raw.match(BULLET_RE);
    if (bullet) {
      flush();
      blocks.push({ type: 'bullet', n: line.n, text: bullet[1] });
      continue;
    }
    if (trimmed.startsWith('|')) {
      flush();
      const cells = trimmed
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split(/(?<!\\)\|/)
        .map((c) => c.trim());
      const separator = cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
      if (!separator) {
        for (const cell of cells) blocks.push({ type: 'cell', n: line.n, text: cell });
      }
      continue;
    }
    if (trimmed.startsWith('![')) {
      flush();
      blocks.push({ type: 'image', n: line.n, text: trimmed });
      continue;
    }
    if (!para) para = { n: line.n, parts: [] };
    para.parts.push(trimmed);
  }
  flush();
  return blocks;
}

// Parses the front matter lines into simple key: value pairs. Values keep
// their quotes stripped. This is not a full YAML parser.
function parseFrontMatter(lines) {
  const keys = {};
  for (const line of lines) {
    if (line.kind !== 'frontmatter') continue;
    const m = line.raw.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1);
    }
    keys[m[1]] = value;
  }
  return keys;
}

// Checks one document and returns its faults as {line, message} rows.
export function checkDocument(absPath, root) {
  const text = readFileSync(absPath, 'utf8');
  const lines = classifyLines(text);
  const relUnder = relative(join(root, 'design-system'), absPath);
  const form = docForm(relUnder);
  const faults = [];
  const fault = (n, message) => faults.push({ line: n, message });

  if (lines.unclosed) fault(lines.length, `${lines.unclosed} is not closed`);

  const handLines = lines.filter((l) => l.kind === 'hand');
  const scanLines = lines.filter((l) => l.kind !== 'fence');
  const blocks = buildBlocks(lines);

  // Links and images on every line outside fenced code and inline code.
  for (const line of scanLines) {
    const scanned = stripCodeSpans(line.raw);
    for (const m of scanned.matchAll(LINK_RE)) {
      const isImage = m[1] === '!';
      const kind = isImage ? 'image' : 'link';
      let target = m[3].trim();
      if (target.startsWith('<')) {
        const end = target.indexOf('>');
        target = end === -1 ? target.slice(1) : target.slice(1, end);
      } else {
        const space = target.search(/\s/);
        if (space !== -1) target = target.slice(0, space);
      }
      if (!target) continue;
      if (/^(https?|mailto|tel|data):/i.test(target)) continue;
      if (target.startsWith('#')) continue;
      const clean = target.split(/[?#]/)[0];
      if (!clean) continue;
      const resolved = resolve(dirname(absPath), clean);
      const rel = relative(root, resolved);
      if (rel.startsWith('..') || isAbsolute(rel)) {
        fault(line.n, `${kind} target leaves the repository root: ${clean}`);
        continue;
      }
      if (!existsSync(resolved)) {
        fault(line.n, `${kind} target does not exist: ${clean}`);
      }
    }
  }

  // Banned words on hand text only.
  const bannedRx = bannedWordRegex();
  for (const line of handLines) {
    const scanned = scanText(line.raw);
    for (const m of scanned.matchAll(bannedRx)) {
      fault(line.n, `banned word "${m[1]}"`);
    }
  }

  // The top README checks links and banned words only.
  if (form === 'root') return faults;

  // Shape rules on hand text.
  for (const block of blocks) {
    if (block.type === 'heading') {
      if (block.depth > HEADING_DEPTH) {
        fault(block.n, `heading depth ${block.depth} (max ${HEADING_DEPTH})`);
      }
      continue;
    }
    if (block.type === 'image') continue;
    const prepared = plainText(block.text);
    const words = countWords(prepared);
    if (block.type === 'paragraph') {
      if (words < PARAGRAPH_MIN) fault(block.n, `paragraph has ${words} words (min ${PARAGRAPH_MIN})`);
      if (words > PARAGRAPH_MAX) fault(block.n, `paragraph has ${words} words (max ${PARAGRAPH_MAX})`);
    } else if (block.type === 'bullet') {
      if (words < BULLET_MIN) fault(block.n, `bullet has ${words} words (min ${BULLET_MIN})`);
      if (words > BULLET_MAX) fault(block.n, `bullet has ${words} words (max ${BULLET_MAX})`);
    } else if (block.type === 'cell') {
      if (words > CELL_WORDS) fault(block.n, `table cell has ${words} words (max ${CELL_WORDS})`);
      continue;
    }
    for (const sentence of splitSentences(prepared)) {
      const n = countWords(sentence);
      if (n > SENTENCE_WORDS) fault(block.n, `sentence has ${n} words (max ${SENTENCE_WORDS})`);
    }
  }

  // At most LIST_ITEMS bullets below one heading. A bullet belongs to the
  // nearest heading above it.
  let current = null;
  const counts = new Map();
  for (const block of blocks) {
    if (block.type === 'heading') {
      current = block;
      if (!counts.has(block)) counts.set(block, 0);
    } else if (block.type === 'bullet' && current) {
      counts.set(current, counts.get(current) + 1);
    }
  }
  for (const [heading, count] of counts) {
    if (count > LIST_ITEMS) fault(heading.n, `heading has ${count} bullets (max ${LIST_ITEMS})`);
  }

  // No semicolons and no em dashes in hand text. Inline code is not prose.
  for (const line of handLines) {
    const scanned = scanText(line.raw);
    if (scanned.includes(';')) fault(line.n, 'hand text holds a semicolon');
    if (scanned.includes('—')) fault(line.n, 'hand text holds an em dash');
  }

  // Section lists for part, page and token docs.
  const plan = sectionPlan(form);
  if (plan) {
    const required = plan.all.filter((s) => !plan.optional.includes(s));
    const sections = blocks.filter((b) => b.type === 'heading' && b.depth === 2);
    const present = new Set(sections.map((s) => s.text));
    for (const name of required) {
      if (!present.has(name)) fault(1, `missing required section "${name}"`);
    }
    let previous = -1;
    for (const section of sections) {
      const index = plan.all.indexOf(section.text);
      if (index === -1) {
        fault(section.n, `unknown section "${section.text}"`);
        continue;
      }
      if (index <= previous) fault(section.n, `section "${section.text}" is out of order`);
      else previous = index;
    }
  }

  // Part and page docs hold a picture before their first section.
  if (form === 'part' || form === 'page') {
    const firstSection = blocks.find((b) => b.type === 'heading' && b.depth === 2);
    const limit = firstSection ? firstSection.n : Infinity;
    let pictures = 0;
    for (const line of handLines) {
      if (line.n >= limit) break;
      const scanned = stripCodeSpans(line.raw);
      for (const m of scanned.matchAll(LINK_RE)) {
        if (m[1] === '!') pictures++;
      }
    }
    if (pictures === 0) fault(firstSection ? firstSection.n : 1, 'no picture before the first section');
  }

  // Page docs hold the front matter keys with a non-empty value.
  if (form === 'page') {
    const keys = parseFrontMatter(lines);
    for (const key of FRONT_MATTER_PAGE_KEYS) {
      if (!keys[key] || keys[key].trim() === '') {
        fault(1, `page front matter needs a non-empty "${key}"`);
      }
    }
  }

  return faults;
}

function walkMarkdown(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

// Runs the check. argv holds the flags, opts.root overrides the repository
// root, opts.stdout and opts.stderr capture output. Returns the exit code.
export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);
  const root = opts.root ?? resolve(SCRIPT_DIR, '../..');

  let rootDir = root;
  const paths = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--root') {
      const value = args[i + 1];
      if (value === undefined || value.startsWith('--')) {
        complain(USAGE);
        return 2;
      }
      rootDir = resolve(value);
      i++;
      continue;
    }
    if (arg.startsWith('--root=')) {
      rootDir = resolve(arg.slice('--root='.length));
      continue;
    }
    if (arg.startsWith('-')) {
      complain(USAGE);
      return 2;
    }
    paths.push(arg);
  }

  if (!existsSync(rootDir) || !statSync(rootDir).isDirectory()) {
    complain(`check-readme-shape: root is not a folder: ${rootDir}`);
    return 2;
  }

  let files = [];
  if (paths.length === 0) {
    files = walkMarkdown(join(rootDir, 'design-system'));
  } else {
    for (const p of paths) {
      const full = resolve(rootDir, p);
      if (!existsSync(full)) {
        complain(`check-readme-shape: no such path: ${p}`);
        return 2;
      }
      if (statSync(full).isDirectory()) files.push(...walkMarkdown(full));
      else files.push(full);
    }
  }
  files = [...new Set(files)].sort();

  if (files.length === 0) {
    complain(`check-readme-shape: no documents found under ${join(rootDir, 'design-system')}`);
    return 1;
  }

  const all = [];
  const faulty = new Set();
  for (const file of files) {
    const rel = relative(rootDir, file).split(sep).join('/');
    let faults;
    try {
      faults = checkDocument(file, rootDir);
    } catch (error) {
      complain(`check-readme-shape: cannot read ${rel}: ${error.message}`);
      return 2;
    }
    for (const f of faults) {
      all.push({ rel, line: f.line, message: f.message });
      faulty.add(rel);
    }
  }
  all.sort((a, b) => (a.rel === b.rel ? a.line - b.line || (a.message < b.message ? -1 : 1) : a.rel < b.rel ? -1 : 1));
  for (const f of all) say(`${f.rel}:${f.line}: ${f.message}`);
  say(`documents ${files.length} with faults ${faulty.size} issues ${all.length}`);
  return all.length === 0 ? 0 : 1;
}

// True when this file is the entry point. realpathSync sees through a
// symlinked invocation path, so a symlinked call cannot silently do nothing.
function invokedDirectly() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  process.exit(main(process.argv.slice(2)));
}
