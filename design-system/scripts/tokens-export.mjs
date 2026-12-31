// Exports the design tokens of app/frontend/src/lib/core/tokens.css into
// design-system/tokens/tokens.json. Run it from the root of the repository.
//
//   node design-system/scripts/tokens-export.mjs --apply   write tokens.json
//   node design-system/scripts/tokens-export.mjs --check   compare, write nothing
//   node design-system/scripts/tokens-export.mjs --diff    print token changes
//
// With no flag it behaves like --check. Exit codes: 0 ok, 1 stale or bad
// source, 2 bad flag or missing VERSION.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export class ParseError extends Error {}

// Every selector block that declares a custom property maps to one context.
// The key is the normalized selector text. An at-rule prefix joins with ' >> '.
// A block with custom properties and no entry here fails the export, so a new
// selector in a later release can never slip through silently.
const CONTEXT_TABLE = [
  [':root', 'base', 'mode'],
  [":root, [data-theme='light']", 'light', 'mode'],
  ["[data-theme='light']", 'light', 'mode'],
  ["@media (prefers-color-scheme: dark) >> :root:not([data-theme='light'])", 'systemDark', 'mode'],
  [":root[data-theme='dark'], [data-theme='dark']", 'dark', 'mode'],
  [':root, [data-theme]', 'alias', 'alias'],
  [":root:is(:lang(as), :lang(bn), :lang(gu), :lang(hi), :lang(mr), :lang(ne), :lang(or), :lang(pa), :lang(te))", 'language', 'override'],
  ['@supports (transition-timing-function: linear(0, 1)) >> :root', 'supportsLinear', 'override'],
  ['@media (max-width: 767px) >> :root', 'narrow', 'override'],
  [':root[data-glow]', 'glow', 'look'],
  [":root[data-glow][data-theme='light']", 'glowLight', 'look'],
  [':root[data-border]', 'border', 'look'],
  [':root[data-border], :root[data-shadow]', 'borderShadow', 'look'],
  [":root[data-shadow='none']", 'shadowNone', 'look'],
  [":root[data-shadow='hard']", 'shadowHard', 'look'],
  [":root[data-theme='dark'][data-shadow='hard']", 'darkShadowHard', 'look'],
  [":root[data-glass]:not([data-look='minimal'])", 'glass', 'look'],
  ["@media (prefers-reduced-transparency: reduce) >> :root[data-glass]:not([data-look='minimal'])", 'glass', 'look'],
  ["@media (prefers-reduced-transparency: reduce) >> :root[data-frosted]:not([data-look='minimal'])", 'frosted', 'look'],
  [":root[data-particles]:not([data-particles-off], [data-particles-idle], [data-motion='reduce'])", 'particles', 'look'],
  ['@media (prefers-reduced-transparency: reduce) >> :root[data-particles]', 'particles', 'look'],
  [":root:root[data-icon-tiles='accent'] .tile", 'iconTilesAccent', 'look'],
  [":root[data-theme-motion='calm']", 'themeMotionCalm', 'look'],
  [":root[data-theme-motion='lively']", 'themeMotionLively', 'look'],
  ['@media (prefers-reduced-motion: reduce) >> :root', 'reducedMotion', 'look'],
  ["html[data-motion='reduce']", 'reducedMotion', 'look'],
  [':root[data-controls]', 'controls', 'look'],
  [":root[data-controls='classic']", 'controlsClassic', 'look'],
  [":root[data-controls='classic'][data-theme='dark']", 'controlsClassicDark', 'look'],
  ["@media (prefers-color-scheme: dark) >> :root[data-controls='classic']:not([data-theme='light'])", 'controlsClassicSystemDark', 'look'],
];

const SELECTOR_TO_CONTEXT = new Map(CONTEXT_TABLE.map(([selector, id]) => [selector, id]));
const CONTEXT_KIND = new Map(CONTEXT_TABLE.map(([, id, kind]) => [id, kind]));

// Contexts that hold mode values or aliases rather than overrides.
const VALUE_CONTEXTS = new Set(['base', 'light', 'systemDark', 'dark', 'alias']);

const SOURCE_REL = 'app/frontend/src/lib/core/tokens.css';
const OUT_REL = 'design-system/tokens/tokens.json';
const USAGE = 'usage: node design-system/scripts/tokens-export.mjs [--apply | --check | --diff]';

export function normalizeSelector(text) {
  return text.replace(/\s+/g, ' ').trim();
}

export function classifySelector(selector) {
  return SELECTOR_TO_CONTEXT.get(normalizeSelector(selector)) ?? null;
}

// Replaces comment characters with spaces but keeps newlines, so line numbers
// still match the source file.
function stripComments(css) {
  let out = '';
  let i = 0;
  let line = 1;
  while (i < css.length) {
    if (css[i] === '/' && css[i + 1] === '*') {
      const startLine = line;
      const end = css.indexOf('*/', i + 2);
      if (end === -1) throw new ParseError(`unclosed comment at line ${startLine}`);
      for (let j = i; j < end + 2; j++) {
        if (css[j] === '\n') {
          out += '\n';
          line++;
        } else {
          out += ' ';
        }
      }
      i = end + 2;
    } else {
      out += css[i];
      if (css[i] === '\n') line++;
      i++;
    }
  }
  return out;
}

function countLines(text) {
  if (text.length === 0) return 0;
  const newlines = (text.match(/\n/g) || []).length;
  return text.endsWith('\n') ? newlines : newlines + 1;
}

// Parses the stylesheet into custom-property declarations with their context.
// Blocks without custom properties are ignored. Throws ParseError on an
// unclosed comment, an unbalanced brace or an unknown selector.
export function parseTokens(cssText) {
  const css = stripComments(cssText);
  const declarations = [];
  const contexts = {};
  const stack = [];
  let segStart = 0;
  let segLine = 1;
  let line = 1;

  const handleSegment = (segment, atLine) => {
    const text = segment.trim();
    if (!text) return;
    const m = text.match(/^(--[a-zA-Z0-9-]+)\s*:([\s\S]*)$/);
    if (!m) return;
    const name = m[1];
    // A trailing !important sets priority, not value, so it stays out.
    const value = m[2].trim().replace(/\s*!important\s*$/, '');
    const selector = stack.map((b) => b.prelude).join(' >> ');
    const context = classifySelector(selector);
    if (!context) throw new ParseError(`unknown selector: ${selector}`);
    if (!contexts[context]) {
      contexts[context] = { selectors: [], kind: CONTEXT_KIND.get(context) };
    }
    if (!contexts[context].selectors.includes(selector)) {
      contexts[context].selectors.push(selector);
    }
    declarations.push({ name, value, context, selector, line: atLine });
  };

  let i = 0;
  while (i < css.length) {
    const c = css[i];
    if (c === '\n') {
      line++;
      i++;
      continue;
    }
    if (c === '{') {
      stack.push({ prelude: normalizeSelector(css.slice(segStart, i)), line: segLine });
      segStart = i + 1;
      segLine = line;
      i++;
      continue;
    }
    if (c === ';' || c === '}') {
      handleSegment(css.slice(segStart, i), segLine);
      if (c === '}') {
        const closed = stack.pop();
        if (!closed) throw new ParseError(`unexpected } at line ${line}`);
      }
      segStart = i + 1;
      segLine = line;
      i++;
      continue;
    }
    i++;
  }
  if (stack.length > 0) {
    const open = stack[stack.length - 1];
    throw new ParseError(`unclosed brace at line ${open.line}: ${open.prelude}`);
  }

  const names = new Set(declarations.map((d) => d.name));
  return {
    declarations,
    contexts,
    counts: { lines: countLines(cssText), declarations: declarations.length, tokens: names.size },
  };
}

// True when the whole value is one var() reference, with or without a
// fallback. Returns the referenced token name, else null.
function wholeVar(value) {
  if (!value.startsWith('var(')) return null;
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '(') depth++;
    else if (value[i] === ')') {
      depth--;
      if (depth === 0) {
        if (i !== value.length - 1) return null;
        const m = value.slice(4, i).match(/^\s*(--[a-zA-Z0-9-]+)/);
        return m ? m[1] : null;
      }
    }
  }
  return null;
}

// Type rules, first match wins. resolveType answers the type of another token
// or null when that token is unknown.
export function inferType(name, value, resolveType = () => null) {
  if ((name === '--dur' || name.startsWith('--dur-') || name === '--stagger') && /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:ms|s)$/.test(value)) {
    return 'duration';
  }
  if (value.startsWith('cubic-bezier(') || value.startsWith('linear(')) return 'cubicBezier';
  if (
    value.startsWith('#') ||
    value.startsWith('rgb(') ||
    value.startsWith('rgba(') ||
    value.startsWith('hsl(') ||
    value.startsWith('color-mix(') ||
    value === 'transparent'
  ) {
    return 'color';
  }
  const ref = wholeVar(value);
  if (ref) return resolveType(ref) ?? 'string';
  if (name.startsWith('--shadow-') || name.startsWith('--theme-') || name === '--focus-ring' || name === '--ring-dark') {
    return 'shadow';
  }
  if (name.startsWith('--font-') && name !== '--font-features') return 'fontFamily';
  if (name.startsWith('--t-')) return 'font';
  if (
    /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:px|em|rem|%|vw|vh|vmin|vmax|ch|pt)(?![a-zA-Z])/.test(value) ||
    value.startsWith('calc(') ||
    value.startsWith('clamp(') ||
    value.startsWith('min(') ||
    value.startsWith('max(')
  ) {
    return 'dimension';
  }
  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return 'number';
  return 'string';
}

// Builds the export object from a parse result. meta carries the source path
// and the HolyArrs version string.
export function exportTokens(parsed, meta) {
  const byToken = new Map();
  for (const d of parsed.declarations) {
    let entry = byToken.get(d.name);
    if (!entry) {
      entry = { perContext: new Map(), declaredIn: [], values: [] };
      byToken.set(d.name, entry);
    }
    // Repeated blocks for one context merge in source order, last wins.
    entry.perContext.set(d.context, d.value);
    if (!entry.declaredIn.includes(d.context)) entry.declaredIn.push(d.context);
    entry.values.push(d.value);
  }

  const effectiveMode = (entry, context) => {
    if (entry.perContext.has(context)) return entry.perContext.get(context);
    if (entry.perContext.has('alias')) return entry.perContext.get('alias');
    return entry.perContext.has('base') ? entry.perContext.get('base') : null;
  };

  // The value a token's type is read from: base first, then the modes, then
  // the alias, then the first override in source order.
  const inferenceValue = (entry) => {
    const candidates = [
      entry.perContext.get('base'),
      effectiveMode(entry, 'light'),
      effectiveMode(entry, 'systemDark'),
      effectiveMode(entry, 'dark'),
      entry.perContext.get('alias'),
    ];
    for (const v of candidates) if (v !== undefined && v !== null) return v;
    for (const context of entry.declaredIn) {
      if (VALUE_CONTEXTS.has(context)) continue;
      const v = entry.perContext.get(context);
      if (v !== undefined) return v;
    }
    return null;
  };

  const typeMemo = new Map();
  const busy = new Set();
  const typeOf = (name) => {
    if (typeMemo.has(name)) return typeMemo.get(name);
    const entry = byToken.get(name);
    if (!entry || busy.has(name)) return null;
    busy.add(name);
    const value = inferenceValue(entry);
    const type = value === null ? 'string' : inferType(name, value, typeOf);
    busy.delete(name);
    typeMemo.set(name, type);
    return type;
  };

  const tokens = {};
  for (const name of [...byToken.keys()].sort()) {
    const entry = byToken.get(name);
    const overrides = {};
    for (const context of entry.declaredIn) {
      if (VALUE_CONTEXTS.has(context)) continue;
      overrides[context] = entry.perContext.get(context);
    }
    const references = new Set();
    for (const value of entry.values) {
      for (const m of value.matchAll(/--[a-zA-Z0-9-]+/g)) references.add(m[0]);
    }
    tokens[name] = {
      $type: typeOf(name),
      base: entry.perContext.has('base') ? entry.perContext.get('base') : null,
      light: effectiveMode(entry, 'light'),
      systemDark: effectiveMode(entry, 'systemDark'),
      dark: effectiveMode(entry, 'dark'),
      alias: entry.perContext.has('alias') ? entry.perContext.get('alias') : null,
      overrides,
      declaredIn: entry.declaredIn,
      references: [...references].sort(),
    };
  }

  return {
    $description: `Generated from ${SOURCE_REL} by design-system/scripts/tokens-export.mjs. Do not edit this file by hand. Regenerate it with node design-system/scripts/tokens-export.mjs --apply.`,
    source: meta.source,
    holyarrsVersion: meta.holyarrsVersion,
    counts: parsed.counts,
    contexts: parsed.contexts,
    tokens,
  };
}

function sameValue(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function formatValue(v) {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) return JSON.stringify(v);
  return String(v);
}

// Lines describing how the tokens of oldExport differ from newExport, sorted
// by token name. A renamed token shows as one removed and one added line.
export function diffExports(oldExport, newExport) {
  const oldTokens = (oldExport && oldExport.tokens) || {};
  const newTokens = (newExport && newExport.tokens) || {};
  const names = [...new Set([...Object.keys(oldTokens), ...Object.keys(newTokens)])].sort();
  const fields = ['$type', 'base', 'light', 'systemDark', 'dark', 'alias', 'declaredIn', 'references'];
  const lines = [];
  for (const name of names) {
    const before = oldTokens[name];
    const after = newTokens[name];
    if (!before) {
      lines.push(`added ${name}`);
      continue;
    }
    if (!after) {
      lines.push(`removed ${name}`);
      continue;
    }
    for (const field of fields) {
      if (!sameValue(before[field], after[field])) {
        lines.push(`changed ${name} ${field}: ${formatValue(before[field])} -> ${formatValue(after[field])}`);
      }
    }
    const beforeOverrides = before.overrides || {};
    const afterOverrides = after.overrides || {};
    const contexts = [...new Set([...Object.keys(beforeOverrides), ...Object.keys(afterOverrides)])].sort();
    for (const context of contexts) {
      if (!sameValue(beforeOverrides[context], afterOverrides[context])) {
        lines.push(
          `changed ${name} overrides.${context}: ${formatValue(beforeOverrides[context])} -> ${formatValue(afterOverrides[context])}`,
        );
      }
    }
  }
  return lines;
}

// Key-order independent comparison, so a hand-ordered file still compares by
// content.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = canonical(value[key]);
    return out;
  }
  return value;
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.stdout and opts.stderr capture output.
// Returns the exit code.
export function main(argv, opts = {}) {
  const root = opts.root ?? process.cwd();
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);
  const modes = args.filter((a) => a === '--apply' || a === '--check' || a === '--diff');
  const unknown = args.filter((a) => a !== '--apply' && a !== '--check' && a !== '--diff');
  if (unknown.length > 0 || modes.length > 1) {
    complain(USAGE);
    return 2;
  }
  const mode = modes[0] ?? '--check';

  const versionPath = join(root, 'VERSION');
  let version;
  try {
    version = readFileSync(versionPath, 'utf8').trim();
  } catch {
    complain(`tokens export: cannot read VERSION at ${versionPath}`);
    return 2;
  }
  if (!version) {
    complain(`tokens export: VERSION at ${versionPath} is empty`);
    return 2;
  }

  let css;
  try {
    css = readFileSync(join(root, SOURCE_REL), 'utf8');
  } catch {
    complain(`tokens export: cannot read ${SOURCE_REL}`);
    return 1;
  }

  let parsed;
  try {
    parsed = parseTokens(css);
  } catch (error) {
    if (error instanceof ParseError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }
  const exported = exportTokens(parsed, { source: SOURCE_REL, holyarrsVersion: version });
  const tokenCount = exported.counts.tokens;
  const declarationCount = exported.counts.declarations;
  const outPath = join(root, OUT_REL);

  if (mode === '--apply') {
    if (!existsSync(dirname(outPath))) {
      complain(`tokens export: missing folder ${dirname(OUT_REL)}`);
      return 1;
    }
    writeFileSync(outPath, JSON.stringify(exported, null, 2) + '\n');
    say(`tokens export: wrote ${OUT_REL} (${tokenCount} tokens, ${declarationCount} declarations)`);
    return 0;
  }

  let existing = null;
  try {
    existing = JSON.parse(readFileSync(outPath, 'utf8'));
  } catch {
    existing = null;
  }

  if (mode === '--check') {
    if (existing && JSON.stringify(canonical(existing)) === JSON.stringify(canonical(exported))) {
      say(`tokens check: ok (${tokenCount} tokens, ${declarationCount} declarations)`);
      return 0;
    }
    say(`tokens check: stale ${OUT_REL}`);
    for (const lineText of diffExports(existing, exported)) say(lineText);
    return 1;
  }

  const lines = diffExports(existing, exported);
  if (lines.length === 0) {
    say('tokens diff: no changes');
    return 0;
  }
  for (const lineText of lines) say(lineText);
  return 1;
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  process.exit(main(process.argv.slice(2)));
}
