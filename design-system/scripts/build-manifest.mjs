// Builds design-system/components.json from the shared parts and helpers in
// app/frontend/src/lib/ui. Run it from the root of the repository.
//
//   node design-system/scripts/build-manifest.mjs --apply   write the manifest
//   node design-system/scripts/build-manifest.mjs --check   compare, write nothing
//
// With no flag it behaves like --check. Exit codes: 0 ok, 1 stale manifest,
// unknown part, unknown layer, missing VERSION, a planned id leak or a stale
// planned.md, 2 bad flag or a missing parser dependency.
//
// The planned gate compares every id of design-system/planned.json with every
// whole string value of the manifest, never a substring. In --check mode the
// gate reads the components.json on disk as well as the fresh build, so a hand
// edit cannot smuggle a planned id in. The same gate guards pages/pages.json
// in check-pages.mjs, which imports these helpers.
//
// planned.md is generated from planned.json. When planned.json exists and
// planned.md exists or holds parts, --check fails on a planned.md that differs
// from the generated table and --apply rewrites it. A tree with no planned.md
// and no planned parts is not failed, so an older tree keeps passing.
//
// The layer of every part comes from the frozen table below. A part file that
// is not in the table fails with "unknown part <Name>", so a new part needs
// one line here before the manifest accepts it. No count of parts, helpers or
// pages is fixed anywhere in this file.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

export class ManifestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ManifestError';
  }
}
export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, '../..');

export const UI_REL = 'app/frontend/src/lib/ui';
export const MANIFEST_REL = 'design-system/components.json';
export const PLANNED_REL = 'design-system/planned.json';
export const PLANNED_MD_REL = 'design-system/planned.md';
const USAGE = 'usage: node design-system/scripts/build-manifest.mjs [--apply | --check]';

export const LAYER_ORDER = ['atoms', 'molecules', 'organisms', 'skeletons'];

// The frozen layer table. The lists match the part lists of the part docs
// phases, so a reviewer can check one table against two specs.
const LAYER_LISTS = {
  atoms: [
    'ActionButton', 'AdminLinkButton', 'ArtPill', 'ArtPlaceholder', 'Avatar', 'Badge', 'BrandMark',
    'Button', 'ConnectHelp', 'Field', 'Icon', 'IconButton', 'Isolated', 'KeepTick', 'OrbitMark',
    'PersonText', 'PillButton', 'Poster', 'ProgressBar', 'RowIcon', 'SettingsTile', 'Skeleton',
    'StatusDot', 'StatusIcon', 'TestTag', 'Words',
  ],
  molecules: [
    'AddChoices', 'CardBadges', 'Chip', 'ChoiceBar', 'EmptyState', 'FilterChips', 'FolderSeen',
    'FollowButton', 'FormActions', 'LibrarySection', 'LoadError', 'MoreOptions', 'PageHeader',
    'PersonCircle', 'RatingsStrip', 'SegmentedControl', 'SettingGroup', 'SettingPick', 'SettingRow',
    'SettingsGroup', 'SettingsLinks', 'StatusCard', 'StatusLabel', 'StatusPill', 'TitleSection',
    'TitleTabs', 'VersionRoutingFields', 'VersionRows',
  ],
  organisms: [
    'ActionMenu', 'Billboard', 'Confirm', 'FolderBrowse', 'FolderField', 'FolderPopup', 'GrowCard',
    'HeroMotion', 'HoverPreview', 'LibraryRow', 'Menu', 'PageLoader', 'PluginCards', 'Popover',
    'PosterCard', 'SaveBar', 'SettingsCard', 'Sheet', 'Shelf', 'TagInput', 'TitleCast', 'TitleHero',
    'TitleInfoMenu', 'TitleReviews', 'TitleRows', 'TrailerPlayer', 'WideCard',
  ],
  skeletons: [
    'Orbit', 'Silhouette', 'SkCard', 'SkGrid', 'SkPerson', 'SkRail', 'SkRowTitle', 'SkSettings',
    'SkTrackRow', 'SkWide',
  ],
};

export const LAYER_TABLE = Object.fromEntries(
  Object.entries(LAYER_LISTS).flatMap(([layer, names]) => names.map((name) => [name, layer])),
);

export function classifyLayer(name) {
  return LAYER_TABLE[name] ?? null;
}

// A dash goes before each capital that follows a lowercase letter or a digit,
// so SkCard stays sk-card and ActionButton becomes action-button.
export function kebabCase(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function countLines(text) {
  if (text.length === 0) return 0;
  const newlines = (text.match(/\n/g) || []).length;
  return text.endsWith('\n') ? newlines : newlines + 1;
}

// Every var(--name) in a source text, unique and sorted. Comments in this
// codebase never hold a var() call, so the raw text is safe to scan.
export function extractVarNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/var\(\s*(--[A-Za-z0-9-]+)/g)) names.add(m[1]);
  return [...names].sort();
}

// The parsers come from this repository's own app/frontend/node_modules, so a
// temp tree in a test needs no installed modules of its own.
export function loadParsers(baseDir = REPO_ROOT) {
  const req = createRequire(join(baseDir, 'app/frontend/package.json'));
  let ts;
  let svelte;
  try {
    ts = req('typescript');
  } catch {
    throw new UsageError('manifest: missing typescript in app/frontend/node_modules. Run npm --prefix app/frontend ci first.');
  }
  try {
    svelte = req('svelte/compiler');
  } catch {
    throw new UsageError('manifest: missing svelte/compiler in app/frontend/node_modules. Run npm --prefix app/frontend ci first.');
  }
  return { ts, svelte };
}

function toRel(root, abs) {
  return relative(root, abs).split(sep).join('/');
}

function helperStem(fileName) {
  return fileName.replace(/\.ts$/, '').replace(/\.svelte$/, '');
}

// The #lib alias map from app/frontend/package.json. A tree without that file
// falls back to the pinned mapping, so fixture trees stay small.
function loadAliasMap(root) {
  const fallback = [['#lib/', join(root, 'app/frontend/src/lib')]];
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(join(root, 'app/frontend/package.json'), 'utf8'));
  } catch {
    return fallback;
  }
  const map = [];
  for (const [key, target] of Object.entries(pkg.imports ?? {})) {
    if (typeof target !== 'string') continue;
    if (key.endsWith('/*') && target.startsWith('./') && target.endsWith('/*')) {
      map.push([key.slice(0, -1), resolve(root, 'app/frontend', target.slice(0, -1))]);
    }
  }
  return map.length > 0 ? map : fallback;
}

// Resolves an import specifier to a repo-relative path, or null when it does
// not point at a file inside the tree.
export function resolveSpecifier(specifier, fromRel, root, aliasMap) {
  let abs = null;
  if (specifier.startsWith('#')) {
    for (const [prefix, dir] of aliasMap) {
      if (specifier.startsWith(prefix)) {
        abs = join(dir, specifier.slice(prefix.length));
        break;
      }
    }
    if (!abs) return null;
  } else if (specifier.startsWith('.')) {
    abs = resolve(root, dirname(fromRel), specifier);
  } else {
    return null;
  }
  const ext = extname(abs);
  const known = ['.svelte', '.ts', '.js', '.mjs', '.json', '.css'];
  const candidates = known.includes(ext)
    ? [abs]
    : [abs + '.svelte', abs + '.ts', abs + '.js', join(abs, 'index.ts'), join(abs, 'index.svelte')];
  for (const c of candidates) {
    if (existsSync(c)) return toRel(root, c);
  }
  return null;
}

// The script blocks of a Svelte source, instance first, as exact text slices.
export function scriptTexts(source, svelte, fileRel) {
  let ast;
  try {
    ast = svelte.parse(source, { modern: true });
  } catch (error) {
    throw new ManifestError(`manifest: cannot parse ${fileRel}: ${error.message}`);
  }
  const texts = [];
  if (ast.instance) texts.push(source.slice(ast.instance.content.start, ast.instance.content.end));
  if (ast.module) texts.push(source.slice(ast.module.content.start, ast.module.content.end));
  return texts;
}

function namedImportsOf(st, ts) {
  const clause = st.importClause;
  if (!clause || !clause.namedBindings || !ts.isNamedImports(clause.namedBindings)) return [];
  return clause.namedBindings.elements.map((e) => e.name.text);
}

function namedExportsOf(st, ts) {
  if (!st.exportClause || !ts.isNamedExports(st.exportClause)) return [];
  return st.exportClause.elements.map((e) => e.name.text);
}

function walkFiles(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else if (e.isFile() && /\.(svelte|ts|js|mjs)$/.test(e.name)) out.push(p);
  }
}

// Scans every code file under app/frontend/src and app/tests for import and
// re-export specifiers, resolved to repo-relative paths. Svelte files are
// parsed so only real script blocks count, never markup text.
export function scanImports(root, parsers) {
  const { ts, svelte } = parsers;
  const abs_files = [];
  for (const base of ['app/frontend/src', 'app/tests']) {
    const abs = join(root, base);
    if (existsSync(abs)) walkFiles(abs, abs_files);
  }
  const aliasMap = loadAliasMap(root);
  const out = [];
  for (const abs of abs_files.sort()) {
    const rel = toRel(root, abs);
    const source = readFileSync(abs, 'utf8');
    const texts = abs.endsWith('.svelte') ? scriptTexts(source, svelte, rel) : [source];
    const imports = [];
    for (const text of texts) {
      const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
      for (const st of sf.statements) {
        if (ts.isImportDeclaration(st) && st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) {
          imports.push({ specifier: st.moduleSpecifier.text, named: namedImportsOf(st, ts) });
        } else if (ts.isExportDeclaration(st) && st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) {
          imports.push({ specifier: st.moduleSpecifier.text, named: namedExportsOf(st, ts) });
        }
      }
    }
    out.push({
      file: rel,
      imports: imports.map((imp) => ({ ...imp, resolved: resolveSpecifier(imp.specifier, rel, root, aliasMap) })),
    });
  }
  return out;
}

function isLibUiTest(rel) {
  return rel.startsWith(UI_REL + '/') && rel.endsWith('.test.ts');
}

// Maps every part and helper to the files that import it. A caller is any
// scanned file whose import resolves to the target file. The target file
// itself, the sk barrel and test files under lib/ui never count, so a
// re-export hub or a meta test cannot make an unused part look used. A named
// import from the sk barrel counts for the sk part it names.
export function collectCallers(root, parsers, parts, helpers) {
  const partByPath = new Map(parts.map((p) => [p.file, p.name]));
  const helperByPath = new Map(helpers.map((h) => [h.file, h.name]));
  const skNames = new Set(parts.filter((p) => p.file.startsWith(UI_REL + '/sk/')).map((p) => p.name));
  const barrel = UI_REL + '/sk/index.ts';
  const partCallers = new Map(parts.map((p) => [p.name, new Set()]));
  const helperCallers = new Map(helpers.map((h) => [h.name, new Set()]));
  const scanned = scanImports(root, parsers);
  for (const f of scanned) {
    for (const imp of f.imports) {
      const resolved = imp.resolved;
      if (!resolved) continue;
      const excluded = f.file === resolved || f.file === barrel || isLibUiTest(f.file);
      if (excluded) continue;
      if (partByPath.has(resolved)) {
        partCallers.get(partByPath.get(resolved)).add(f.file);
      } else if (helperByPath.has(resolved)) {
        helperCallers.get(helperByPath.get(resolved)).add(f.file);
      } else if (resolved === barrel) {
        for (const name of imp.named) {
          if (skNames.has(name)) partCallers.get(name).add(f.file);
        }
      }
    }
  }
  return { parts: partCallers, helpers: helperCallers, scannedFiles: scanned.length };
}

function cleanText(text) {
  return text.replace(/\s+/g, ' ').trim();
}

// The property signatures of the props type: an inline object literal, a local
// type alias, or the object literal inside an intersection such as
// Omit<HTMLButtonAttributes, 'children'> & { ... }.
function resolvePropMembers(typeNode, sf, ts, fileRel) {
  if (!typeNode) return null;
  let node = typeNode;
  if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
    const alias = sf.statements.find((st) => ts.isTypeAliasDeclaration(st) && st.name.text === node.typeName.text);
    if (!alias) throw new ManifestError(`manifest: cannot resolve the props type ${node.typeName.text} in ${fileRel}`);
    node = alias.type;
  }
  const literals = [];
  if (ts.isTypeLiteralNode(node)) literals.push(node);
  else if (ts.isIntersectionTypeNode(node)) {
    for (const t of node.types) if (ts.isTypeLiteralNode(t)) literals.push(t);
  }
  if (literals.length === 0) throw new ManifestError(`manifest: cannot read the props type in ${fileRel}`);
  return literals.flatMap((l) => l.members.filter((m) => ts.isPropertySignature(m)));
}

const AXIS_RE = /^'[^']*'(\s*\|\s*'[^']*')*$/;

// Reads the destructured $props() binding. A prop with a matching property
// signature keeps its type text and its question mark. A prop that only comes
// from an inherited type such as Omit<HTMLButtonAttributes, 'children'> is
// marked inherited and optional, because the attribute bag holds no local
// signature to copy. A default always makes a prop optional for the caller.
function propsFromBinding(decl, sf, ts, fileRel) {
  const members = resolvePropMembers(decl.type, sf, ts, fileRel);
  const props = [];
  const axes = [];
  const slots = [];
  for (const el of decl.name.elements) {
    if (el.dotDotDotToken) continue;
    if (!ts.isIdentifier(el.name) && !el.propertyName) continue;
    const name = (el.propertyName ?? el.name).getText(sf);
    const def = el.initializer ? el.initializer.getText(sf) : null;
    const sig = members ? members.find((m) => m.name.getText(sf) === name) : undefined;
    let type;
    let optional;
    if (sig && sig.type) {
      type = cleanText(sig.type.getText(sf));
      optional = Boolean(sig.questionToken) || def !== null;
    } else {
      type = 'inherited';
      optional = true;
    }
    props.push({ name, type, optional, default: def });
    if (AXIS_RE.test(type)) {
      const values = [...type.matchAll(/'([^']*)'/g)].map((m) => m[1]);
      let axisDefault = null;
      if (def !== null) {
        const m = def.match(/^'([^']*)'$/);
        if (m && values.includes(m[1])) axisDefault = m[1];
      }
      axes.push({ property: name, type, values, default: axisDefault });
    }
    if (type.includes('Snippet')) slots.push(name);
  }
  return { props, axes, slots };
}

// Parses one Svelte part: props, string-literal axes, snippet slots, the local
// parts and helpers it imports, and the var() names it uses.
export function parseSveltePart(source, fileRel, env) {
  const { ts, svelte } = env;
  const texts = scriptTexts(source, svelte, fileRel);
  const imports = [];
  let binding = null;
  let bindingSf = null;
  for (const text of texts) {
    const sf = ts.createSourceFile(fileRel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    for (const st of sf.statements) {
      if (ts.isImportDeclaration(st) && st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) {
        imports.push({ specifier: st.moduleSpecifier.text, named: namedImportsOf(st, ts) });
      }
      if (!binding && ts.isVariableStatement(st)) {
        for (const decl of st.declarationList.declarations) {
          const init = decl.initializer;
          if (
            init &&
            ts.isCallExpression(init) &&
            init.expression.getText(sf) === '$props' &&
            ts.isObjectBindingPattern(decl.name)
          ) {
            binding = decl;
            bindingSf = sf;
          }
        }
      }
    }
  }
  let props = [];
  let axes = [];
  let slots = [];
  if (binding) {
    const parsed = propsFromBinding(binding, bindingSf, ts, fileRel);
    props = parsed.props;
    axes = parsed.axes;
    slots = parsed.slots;
  }
  const parts = new Set();
  const model = new Set();
  for (const imp of imports) {
    const resolved = env.resolveSpec(imp.specifier, fileRel);
    if (!resolved) continue;
    if (resolved.endsWith('.svelte') && resolved.startsWith(UI_REL + '/')) {
      parts.add(resolved.split('/').pop().replace(/\.svelte$/, ''));
    } else if (new RegExp(`^${UI_REL}/[^/]+\\.ts$`).test(resolved) && !resolved.endsWith('.test.ts')) {
      const stem = helperStem(resolved.slice(UI_REL.length + 1));
      if (env.helperStems.has(stem)) model.add(stem);
    }
  }
  return {
    props,
    axes,
    slots,
    parts: [...parts].sort(),
    model: [...model].sort(),
    tokens: extractVarNames(source),
  };
}

// The exported symbol names of one helper file, unique and sorted. Type and
// interface exports count, because callers import them as names too.
export function parseHelper(source, fileRel, env) {
  const { ts } = env;
  const sf = ts.createSourceFile(fileRel, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const names = new Set();
  for (const st of sf.statements) {
    const exported = (st.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (ts.isExportDeclaration(st)) {
      for (const n of namedExportsOf(st, ts)) names.add(n);
      continue;
    }
    if (!exported) continue;
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (ts.isIdentifier(d.name)) names.add(d.name.text);
      }
    } else if (
      (ts.isFunctionDeclaration(st) ||
        ts.isClassDeclaration(st) ||
        ts.isInterfaceDeclaration(st) ||
        ts.isTypeAliasDeclaration(st) ||
        ts.isEnumDeclaration(st)) &&
      st.name
    ) {
      names.add(st.name.text);
    }
  }
  return [...names].sort();
}

function readVersion(root) {
  let version;
  try {
    version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  } catch {
    throw new ManifestError('manifest: cannot read VERSION at the repository root');
  }
  if (!version) throw new ManifestError('manifest: VERSION at the repository root is empty');
  return version;
}

// Builds the whole manifest object from the source tree. Throws ManifestError
// on an unknown part, an unknown layer, an empty scan or an unreadable file.
export function buildManifest(root, parsers) {
  const version = readVersion(root);
  const uiAbs = join(root, UI_REL);
  let entries;
  try {
    entries = readdirSync(uiAbs, { withFileTypes: true });
  } catch {
    throw new ManifestError(`manifest: cannot read ${UI_REL}`);
  }
  const partFiles = [];
  for (const e of entries) {
    if (e.isFile() && e.name.endsWith('.svelte')) {
      partFiles.push({ name: e.name.replace(/\.svelte$/, ''), file: `${UI_REL}/${e.name}` });
    }
  }
  const skAbs = join(uiAbs, 'sk');
  if (existsSync(skAbs)) {
    for (const e of readdirSync(skAbs, { withFileTypes: true })) {
      if (e.isFile() && e.name.endsWith('.svelte')) {
        partFiles.push({ name: e.name.replace(/\.svelte$/, ''), file: `${UI_REL}/sk/${e.name}` });
      }
    }
  }
  if (partFiles.length === 0) throw new ManifestError(`manifest: no parts found under ${UI_REL}`);
  const helperFiles = [];
  for (const e of entries) {
    if (e.isFile() && e.name.endsWith('.ts') && !e.name.endsWith('.test.ts')) {
      helperFiles.push({ name: helperStem(e.name), file: `${UI_REL}/${e.name}` });
    }
  }
  if (helperFiles.length === 0) throw new ManifestError(`manifest: no helpers found under ${UI_REL}`);
  for (const p of partFiles) {
    const layer = classifyLayer(p.name);
    if (!layer) throw new ManifestError(`unknown part ${p.name}`);
    if (!LAYER_ORDER.includes(layer)) throw new ManifestError(`unknown layer ${layer} for part ${p.name}`);
    p.layer = layer;
  }
  const callers = collectCallers(root, parsers, partFiles, helperFiles);
  if (callers.scannedFiles === 0) {
    throw new ManifestError('manifest: no source files found under app/frontend/src');
  }
  const aliasMap = loadAliasMap(root);
  const env = {
    ts: parsers.ts,
    svelte: parsers.svelte,
    helperStems: new Set(helperFiles.map((h) => h.name)),
    resolveSpec: (specifier, fromRel) => resolveSpecifier(specifier, fromRel, root, aliasMap),
  };
  const components = partFiles.map((p) => {
    const buf = readFileSync(join(root, p.file));
    const source = buf.toString('utf8');
    const parsed = parseSveltePart(source, p.file, env);
    const kebab = kebabCase(p.name);
    return {
      name: p.name,
      component: p.name,
      layer: p.layer,
      tier: source.includes('$state') || p.layer === 'organisms' ? 2 : 1,
      file: p.file,
      page: `design-system/components/${p.layer}/${kebab}/README.md`,
      gallery: kebab,
      props: parsed.props,
      axes: parsed.axes,
      slots: parsed.slots,
      parts: parsed.parts,
      model: parsed.model,
      tokens: parsed.tokens,
      lines: countLines(source),
      hash: 'sha256:' + createHash('sha256').update(buf).digest('hex'),
    };
  });
  components.sort(
    (a, b) => LAYER_ORDER.indexOf(a.layer) - LAYER_ORDER.indexOf(b.layer) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
  );
  const internals = helperFiles.map((h) => {
    const buf = readFileSync(join(root, h.file));
    const source = buf.toString('utf8');
    const usedBy = callers.helpers.get(h.name)?.size ?? 0;
    const kind = h.file.endsWith('.svelte.ts') ? 'svelte-state' : 'ts';
    return {
      name: h.name,
      file: h.file,
      kind,
      exports: parseHelper(source, h.file, env),
      usedBy,
      reason:
        kind === 'svelte-state'
          ? `Shared rune state in lib/ui used by ${usedBy} files.`
          : `Shared helper in lib/ui used by ${usedBy} files.`,
      hash: 'sha256:' + createHash('sha256').update(buf).digest('hex'),
    };
  });
  internals.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  return {
    description: `Generated from ${UI_REL} by design-system/scripts/build-manifest.mjs. Do not edit this file by hand. Regenerate it with node design-system/scripts/build-manifest.mjs --apply.`,
    holyarrsVersion: version,
    generatedBy: 'design-system/scripts/build-manifest.mjs',
    tiers: {
      '1': 'A part with no $state in its source and a layer other than organisms.',
      '2': 'A part with $state in its source or the organisms layer.',
    },
    layers: {
      tokens: 'The design tokens every part draws from.',
      atoms: 'The smallest shared parts.',
      molecules: 'Parts that join atoms into one control.',
      organisms: 'The larger parts that fill a screen region.',
      skeletons: 'Loading stand-ins that match the real parts.',
    },
    components,
    internals,
  };
}

// Key-order independent comparison, so a hand-ordered file still compares by
// content.
export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = canonical(value[key]);
    return out;
  }
  return value;
}

// Lines describing how an old manifest differs from a new one, so a stale
// check can say what moved.
export function diffManifest(before, after) {
  const lines = [];
  if (!before) return [`missing ${MANIFEST_REL}`];
  for (const field of ['description', 'holyarrsVersion', 'generatedBy', 'tiers', 'layers']) {
    if (JSON.stringify(canonical(before[field])) !== JSON.stringify(canonical(after[field]))) {
      lines.push(`changed ${field}`);
    }
  }
  const oldComponents = new Map((before.components ?? []).map((c) => [c.name, c]));
  const newComponents = new Map((after.components ?? []).map((c) => [c.name, c]));
  for (const name of [...new Set([...oldComponents.keys(), ...newComponents.keys()])].sort()) {
    const a = oldComponents.get(name);
    const b = newComponents.get(name);
    if (!a) {
      lines.push(`added component ${name}`);
      continue;
    }
    if (!b) {
      lines.push(`removed component ${name}`);
      continue;
    }
    for (const field of ['component', 'layer', 'tier', 'file', 'page', 'gallery', 'props', 'axes', 'slots', 'parts', 'model', 'tokens', 'lines', 'hash']) {
      if (JSON.stringify(canonical(a[field])) !== JSON.stringify(canonical(b[field]))) {
        lines.push(`changed component ${name} ${field}`);
      }
    }
  }
  const oldInternals = new Map((before.internals ?? []).map((h) => [h.file, h]));
  const newInternals = new Map((after.internals ?? []).map((h) => [h.file, h]));
  for (const file of [...new Set([...oldInternals.keys(), ...newInternals.keys()])].sort()) {
    const a = oldInternals.get(file);
    const b = newInternals.get(file);
    if (!a) {
      lines.push(`added internal ${file}`);
      continue;
    }
    if (!b) {
      lines.push(`removed internal ${file}`);
      continue;
    }
    for (const field of ['name', 'kind', 'exports', 'usedBy', 'reason', 'hash']) {
      if (JSON.stringify(canonical(a[field])) !== JSON.stringify(canonical(b[field]))) {
        lines.push(`changed internal ${file} ${field}`);
      }
    }
  }
  return lines;
}

// The parsed design-system/planned.json. A missing file means no planned
// parts yet.
export function loadPlanned(root) {
  const path = join(root, PLANNED_REL);
  if (!existsSync(path)) return { parts: [] };
  let data;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new ManifestError(`manifest: cannot parse ${PLANNED_REL}`);
  }
  return data && typeof data === 'object' ? data : { parts: [] };
}

// The planned ids of a parsed planned.json.
export function plannedIdsOf(planned) {
  const parts = Array.isArray(planned?.parts) ? planned.parts : [];
  return parts.map((p) => (p && typeof p.id === 'string' ? p.id : null)).filter(Boolean);
}

// The planned ids of design-system/planned.json. A missing file means no
// planned parts yet.
export function loadPlannedIds(root) {
  return plannedIdsOf(loadPlanned(root));
}

// The one wording of the planned gate failure. Every check that guards the
// planned list prints this line, so the phrase lives in one place. where
// names the file or the kind of text that holds the leaked id.
export function plannedLeakMessage(leak, where) {
  return `planned id leaked ${leak} in ${where}`;
}

// The planned.md text generated from a parsed planned.json. The prose is
// fixed text; the parts table is generated. A cell escapes its pipes so a
// note cannot break the table.
export function renderPlannedMd(planned) {
  const parts = Array.isArray(planned?.parts) ? planned.parts : [];
  const cell = (v) => String(v ?? '').replace(/\|/g, '\\|');
  const lines = [
    '# Planned parts',
    '',
    'This list names concept parts before their code exists. Feature topics add entries here.',
    '',
    'The machine view lives in [planned.json](planned.json). This file is the human view of the same list.',
    '',
    '## Promotion rule',
    '',
    'A planned part moves to `components.json` only when its code, README, picture and gallery exist.',
    '',
    'Until then the part stays in this list and out of every real manifest.',
    '',
    '## Parts',
    '',
    '| Id | Name | Status | Concept ref | Notes |',
    '|----|------|--------|-------------|-------|',
  ];
  if (parts.length === 0) {
    lines.push('', 'No part is planned yet.');
  } else {
    for (const p of parts) {
      lines.push(`| ${cell(p?.id)} | ${cell(p?.name)} | ${cell(p?.status)} | ${cell(p?.conceptRef)} | ${cell(p?.notes)} |`);
    }
  }
  return lines.join('\n') + '\n';
}

// Every string value inside a JSON-shaped value, so a planned id can be
// compared against whole values only.
export function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) collectStrings(v, out);
  return out;
}

// The first planned id that equals one of the given whole strings, else null.
// Substrings never count.
export function findPlannedLeak(ids, strings) {
  const set = new Set(strings);
  for (const id of ids) if (set.has(id)) return id;
  return null;
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.parsers injects the parsers and
// opts.stdout and opts.stderr capture output. Returns the exit code.
export function main(argv, opts = {}) {
  const root = opts.root ?? process.cwd();
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);
  const modes = args.filter((a) => a === '--apply' || a === '--check');
  const unknown = args.filter((a) => a !== '--apply' && a !== '--check');
  if (unknown.length > 0 || modes.length > 1) {
    complain(USAGE);
    return 2;
  }
  const mode = modes[0] ?? '--check';
  let parsers;
  try {
    parsers = opts.parsers ?? loadParsers();
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    throw error;
  }
  let manifest;
  try {
    manifest = buildManifest(root, parsers);
  } catch (error) {
    if (error instanceof ManifestError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }
  let planned;
  try {
    planned = loadPlanned(root);
  } catch (error) {
    if (error instanceof ManifestError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }
  const ids = plannedIdsOf(planned);
  const leak = findPlannedLeak(ids, collectStrings(manifest));
  if (leak) {
    complain(plannedLeakMessage(leak, MANIFEST_REL));
    return 1;
  }
  const outPath = join(root, MANIFEST_REL);
  const componentCount = manifest.components.length;
  const internalCount = manifest.internals.length;
  // The planned.md sync runs when planned.json exists and planned.md exists
  // or holds parts. A tree with neither is not failed, so an older tree that
  // predates the sync keeps passing.
  const mdPath = join(root, PLANNED_MD_REL);
  const syncPlannedMd = existsSync(join(root, PLANNED_REL)) && (existsSync(mdPath) || ids.length > 0);
  const plannedMd = syncPlannedMd ? renderPlannedMd(planned) : null;
  if (mode === '--apply') {
    if (!existsSync(dirname(outPath))) {
      complain(`manifest: missing folder ${dirname(MANIFEST_REL)}`);
      return 1;
    }
    writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n');
    say(`manifest: wrote ${MANIFEST_REL} (${componentCount} components, ${internalCount} internals)`);
    if (plannedMd !== null) {
      let current = null;
      try {
        current = readFileSync(mdPath, 'utf8');
      } catch {
        current = null;
      }
      if (current !== plannedMd) {
        writeFileSync(mdPath, plannedMd);
        say(`manifest: wrote ${PLANNED_MD_REL}`);
      }
    }
    return 0;
  }
  let existing = null;
  try {
    existing = JSON.parse(readFileSync(outPath, 'utf8'));
  } catch {
    existing = null;
  }
  // The manifest on disk must not hold a planned id either, so a hand edit
  // cannot smuggle one past the fresh build.
  if (existing) {
    const diskLeak = findPlannedLeak(ids, collectStrings(existing));
    if (diskLeak) {
      complain(plannedLeakMessage(diskLeak, MANIFEST_REL));
      return 1;
    }
  }
  if (plannedMd !== null) {
    let current = null;
    try {
      current = readFileSync(mdPath, 'utf8');
    } catch {
      current = null;
    }
    if (current !== plannedMd) {
      say(`manifest check: stale ${PLANNED_MD_REL}`);
      return 1;
    }
  }
  if (existing && JSON.stringify(canonical(existing)) === JSON.stringify(canonical(manifest))) {
    say(`manifest check: ok (${componentCount} components, ${internalCount} internals)`);
    return 0;
  }
  say(`manifest check: stale ${MANIFEST_REL}`);
  for (const line of diffManifest(existing, manifest)) say(line);
  return 1;
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  process.exit(main(process.argv.slice(2)));
}
