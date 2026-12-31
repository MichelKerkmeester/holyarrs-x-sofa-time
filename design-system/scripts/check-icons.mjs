// Checks the icon names of the fork against the code and the icon list. Run
// it from the root of the repository:
//
//   node design-system/scripts/check-icons.mjs [--check] [--root <dir>]
//
// The script reads three things and writes nothing:
// - the icon names between `const paths = {` and `} as const;` in
//   app/frontend/src/lib/ui/Icon.svelte,
// - the literal icon uses in app/frontend/src, and
// - the rows between <!-- icons:start --> and <!-- icons:end --> in
//   design-system/assets/icons.md.
//
// Literal uses are read with the svelte/compiler and typescript packages from
// app/frontend/node_modules, loaded by loadParsers from build-manifest.mjs.
// The forms that count as an icon use are:
// - a markup attribute icon="name" or iconAfter="name" on any element,
// - a markup attribute name="name" on an <Icon> component, the only component
//   whose name prop is typed IconName,
// - an expression value of those attributes, where string literals in value
//   positions count (conditional branches, logical operands, casts, array
//   elements, object properties named icon or iconAfter) and comparison
//   tests, call arguments, member keys and other property values do not,
// - any other markup expression, read for the same object properties and
//   IconName casts as a script, so an icon literal inside an options or items
//   expression is still found,
// - an object property icon: value or iconAfter: value in a script,
// - a string literal with an IconName type: a variable annotation, an as or
//   satisfies cast, a Record value, a tuple position, an array element, an
//   object property whose declared type names IconName, or a return value,
// - the default of an icon or iconAfter binding whose declaration annotation
//   declares that property as IconName.
//
// Files that end in .test.ts are skipped, the same way the app word test in
// app/backend/cmd/holyarrs/words_test.go skips them. Test fixtures use icon
// fields for other things, such as image addresses.
//
// On success the script prints `icons <n> ok` and exits 0, where <n> is the
// number of names in Icon.svelte. Each fault prints as <file>:<line>: <message>
// and the script ends with `issues <n>` and exit 1. A missing icon source, an
// empty icon set, a missing marker, markers out of order or an empty row
// block is a fault. A missing row is reported at the line of the end marker.
// Bad arguments or a missing parser dependency exit 2. --root <dir> points at
// a fixture tree for the tests; the parsers still load from this repository.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadParsers, UsageError } from './build-manifest.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, '../..');

export const ICON_SOURCE_REL = 'app/frontend/src/lib/ui/Icon.svelte';
export const APP_SRC_REL = 'app/frontend/src';
export const ICON_DOC_REL = 'design-system/assets/icons.md';
export const START_MARKER = '<!-- icons:start -->';
export const END_MARKER = '<!-- icons:end -->';

const ICON_PROPS = new Set(['icon', 'iconAfter']);
const USAGE = 'usage: node design-system/scripts/check-icons.mjs [--check] [--root <dir>]';
const EXPR_PREFIX = 'const __icon__ = (';

export function parseArgs(argv, baseRoot = REPO_ROOT) {
  let root = baseRoot;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--check') continue;
    if (arg === '--root') {
      const value = argv[++i];
      if (!value) throw new UsageError(USAGE);
      root = resolve(value);
      continue;
    }
    throw new UsageError(USAGE);
  }
  return { root };
}

// The icon names in Icon.svelte. An empty list is a fault, never a pass.
export function parseIconNames(text, rel) {
  const block = text.match(/const paths = \{([\s\S]*?)\} as const/);
  if (!block) return { names: new Set(), fault: { rel, line: 1, message: 'no icon names found' } };
  const names = new Set();
  for (const key of block[1].matchAll(/^[ \t]*([A-Za-z_$][\w$]*)[ \t]*:/gm)) names.add(key[1]);
  if (names.size === 0) return { names, fault: { rel, line: 1, message: 'no icon names found' } };
  return { names, fault: null };
}

// The rows between the markers of the icon list. The first cell of a row
// holds the name, in backticks or plain. The header row and the separator
// row do not count.
export function readIconDoc(text, rel) {
  const lines = text.split('\n');
  const faults = [];
  const startIdx = lines.findIndex((line) => line.trim() === START_MARKER);
  const endIdx = lines.findIndex((line) => line.trim() === END_MARKER);
  if (startIdx === -1) faults.push({ rel, line: 1, message: `missing ${START_MARKER} marker` });
  if (endIdx === -1) faults.push({ rel, line: startIdx === -1 ? 1 : startIdx + 1, message: `missing ${END_MARKER} marker` });
  if (faults.length > 0) return { rows: [], faults, endLine: 1 };
  if (endIdx < startIdx) {
    faults.push({ rel, line: endIdx + 1, message: 'markers out of order' });
    return { rows: [], faults, endLine: endIdx + 1 };
  }
  const rows = [];
  for (let i = startIdx + 1; i < endIdx; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = trimmed.split('|').slice(1);
    if (trimmed.endsWith('|')) cells.pop();
    const first = (cells[0] ?? '').replace(/`/g, '').trim();
    if (!first || first === 'Name' || /^:?-{2,}:?$/.test(first)) continue;
    rows.push({ name: first, line: i + 1 });
  }
  return { rows, faults, endLine: endIdx + 1 };
}

function lineStartsOf(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  return starts;
}

function lineOf(starts, offset) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

function* walkSourceFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') yield* walkSourceFiles(path);
      continue;
    }
    if (entry.name.endsWith('.test.ts')) continue;
    if (entry.name.endsWith('.svelte') || entry.name.endsWith('.ts')) yield path;
  }
}

// One scan context per parsed text. Offsets inside the parsed text become
// file offsets through base, so faults name the line in the real file.
function makeContext({ ts, rel, fileText, base, names, findings, fault }) {
  const starts = lineStartsOf(fileText);
  return {
    ts,
    rel,
    names,
    findings,
    fault,
    report(offsetInText, name) {
      if (names.has(name)) return;
      const offset = base + offsetInText;
      const key = `${rel}:${offset}`;
      if (!findings.has(key)) findings.set(key, { rel, line: lineOf(starts, offset), name });
    },
  };
}

function makeTsScanner(ctx) {
  const { ts } = ctx;
  const K = ts.SyntaxKind;

  function propNameText(nameNode) {
    if (!nameNode) return null;
    if (nameNode.kind === K.Identifier || nameNode.kind === K.StringLiteral) return nameNode.text;
    if (nameNode.kind === K.ComputedPropertyName && nameNode.expression.kind === K.StringLiteral) return nameNode.expression.text;
    return null;
  }

  function typeNameText(typeNode) {
    if (typeNode.kind !== K.TypeReference) return null;
    const name = typeNode.typeName;
    if (name.kind === K.Identifier) return name.text;
    if (name.kind === K.QualifiedName) return name.right.text;
    return null;
  }

  function referencesIconName(typeNode) {
    if (!typeNode) return false;
    switch (typeNode.kind) {
      case K.TypeReference:
        if (typeNameText(typeNode) === 'IconName') return true;
        return (typeNode.typeArguments ?? []).some(referencesIconName);
      case K.ArrayType:
        return referencesIconName(typeNode.elementType);
      case K.TypeLiteral:
        return typeNode.members.some((member) => referencesIconName(member.type));
      case K.UnionType:
      case K.IntersectionType:
        return typeNode.types.some(referencesIconName);
      case K.TupleType:
        return typeNode.elements.some(referencesIconName);
      case K.ParenthesizedType:
      case K.TypeOperator:
        return referencesIconName(typeNode.type);
      case K.FunctionType:
      case K.ConstructorType:
        return referencesIconName(typeNode.type);
      default:
        return false;
    }
  }

  function isIconProp(nameNode) {
    const text = propNameText(nameNode);
    return text !== null && ICON_PROPS.has(text);
  }

  // Value positions of an icon-typed context. Comparison tests, call
  // arguments, member keys and non-icon property values are not value
  // positions, so they are never reported.
  function scanExpr(node) {
    if (!node) return;
    switch (node.kind) {
      case K.StringLiteral:
      case K.NoSubstitutionTemplateLiteral:
        ctx.report(node.getStart(), node.text);
        return;
      case K.ConditionalExpression:
        scanExpr(node.whenTrue);
        scanExpr(node.whenFalse);
        return;
      case K.BinaryExpression: {
        const op = node.operatorToken.kind;
        if (op === K.BarBarToken || op === K.AmpersandAmpersandToken || op === K.QuestionQuestionToken) {
          scanExpr(node.left);
          scanExpr(node.right);
        }
        return;
      }
      case K.ParenthesizedExpression:
      case K.NonNullExpression:
      case K.TypeAssertionExpression:
      case K.PartiallyEmittedExpression:
        scanExpr(node.expression);
        return;
      case K.AsExpression:
      case K.SatisfiesExpression:
        if (referencesIconName(node.type)) scanByType(node.type, node.expression);
        else scanExpr(node.expression);
        return;
      case K.PropertyAssignment:
        if (isIconProp(node.name)) scanExpr(node.initializer);
        return;
      case K.SpreadAssignment:
        scanExpr(node.expression);
        return;
      case K.ObjectLiteralExpression:
        for (const prop of node.properties) {
          if (prop.kind === K.PropertyAssignment || prop.kind === K.SpreadAssignment) scanExpr(prop);
        }
        return;
      case K.ArrayLiteralExpression:
        for (const element of node.elements) scanExpr(element);
        return;
      case K.PropertyAccessExpression:
      case K.ElementAccessExpression:
        scanExpr(node.expression);
        return;
      case K.ArrowFunction:
      case K.FunctionExpression:
        scanExpr(node.body);
        return;
      default:
        return;
    }
  }

  function scanObjectByType(typeLiteral, value) {
    const targets = [];
    if (value.kind === K.ObjectLiteralExpression) targets.push(value);
    else if (value.kind === K.ArrayLiteralExpression) {
      for (const element of value.elements) if (element.kind === K.ObjectLiteralExpression) targets.push(element);
    }
    if (targets.length === 0) {
      scanExpr(value);
      return;
    }
    for (const target of targets) {
      for (const member of typeLiteral.members) {
        if (member.kind !== K.PropertySignature || !member.type || !referencesIconName(member.type)) continue;
        const name = propNameText(member.name);
        if (name === null) continue;
        for (const prop of target.properties) {
          if (prop.kind === K.PropertyAssignment && propNameText(prop.name) === name) scanByType(member.type, prop.initializer);
        }
      }
    }
  }

  function scanTupleByType(tupleType, value) {
    if (value.kind === K.ArrayLiteralExpression) {
      tupleType.elements.forEach((elementType, index) => {
        const element = value.elements[index];
        if (element && referencesIconName(elementType)) scanByType(elementType, element);
      });
      return;
    }
    scanExpr(value);
  }

  function scanRecordByType(valueType, value) {
    if (value.kind === K.ObjectLiteralExpression) {
      for (const prop of value.properties) {
        if (prop.kind === K.PropertyAssignment) scanByType(valueType, prop.initializer);
        else if (prop.kind === K.SpreadAssignment) scanExpr(prop.expression);
      }
      return;
    }
    scanExpr(value);
  }

  // Routes a value by the shape of its IconName type, so only the positions
  // the type declares as IconName are read.
  function scanByType(typeNode, value) {
    if (!typeNode || !value) return;
    while (value.kind === K.ParenthesizedExpression) value = value.expression;
    if (value.kind === K.Block) {
      for (const statement of value.statements) {
        if (statement.kind === K.ReturnStatement && statement.expression) scanByType(typeNode, statement.expression);
        else scanNode(statement);
      }
      return;
    }
    switch (typeNode.kind) {
      case K.TypeReference: {
        const name = typeNameText(typeNode);
        const args = typeNode.typeArguments ?? [];
        if (name === 'IconName') {
          scanExpr(value);
          return;
        }
        if (name === 'Record' && args.length === 2 && referencesIconName(args[1])) {
          scanRecordByType(args[1], value);
          return;
        }
        if (name === 'Array' && args.length === 1 && args[0].kind === K.TypeLiteral && referencesIconName(args[0])) {
          scanObjectByType(args[0], value);
          return;
        }
        scanExpr(value);
        return;
      }
      case K.ArrayType:
        if (typeNode.elementType.kind === K.TypeLiteral && referencesIconName(typeNode.elementType)) {
          scanObjectByType(typeNode.elementType, value);
          return;
        }
        scanExpr(value);
        return;
      case K.TypeLiteral:
        scanObjectByType(typeNode, value);
        return;
      case K.TupleType:
        scanTupleByType(typeNode, value);
        return;
      case K.ParenthesizedType:
        scanByType(typeNode.type, value);
        return;
      default:
        scanExpr(value);
    }
  }

  // Entry rules over a whole parsed text. Plain literals never report here;
  // only the declared icon forms start a scan.
  function scanNode(node) {
    switch (node.kind) {
      case K.VariableDeclaration:
        if (node.type && node.initializer && referencesIconName(node.type)) scanByType(node.type, node.initializer);
        break;
      case K.BindingElement: {
        if (!node.initializer) break;
        const nameNode = node.propertyName ?? node.name;
        if (!isIconProp(nameNode)) break;
        let decl = node.parent;
        while (decl && decl.kind !== K.VariableDeclaration) decl = decl.parent;
        if (!decl || !decl.type || decl.type.kind !== K.TypeLiteral) break;
        const name = propNameText(nameNode);
        const member = decl.type.members.find(
          (m) => m.kind === K.PropertySignature && propNameText(m.name) === name && m.type && referencesIconName(m.type),
        );
        if (member) scanExpr(node.initializer);
        break;
      }
      case K.PropertyAssignment:
        if (isIconProp(node.name)) scanExpr(node.initializer);
        break;
      case K.AsExpression:
      case K.SatisfiesExpression:
        if (referencesIconName(node.type)) scanByType(node.type, node.expression);
        break;
      case K.ArrowFunction:
      case K.FunctionDeclaration:
      case K.FunctionExpression:
      case K.MethodDeclaration:
        if (node.type && node.body && referencesIconName(node.type)) scanByType(node.type, node.body);
        break;
      default:
        break;
    }
    node.forEachChild(scanNode);
  }

  return { scanNode, scanExpr };
}

function scanTsText(ctx, text) {
  const sf = ctx.ts.createSourceFile(ctx.rel, text, ctx.ts.ScriptTarget.Latest, true, ctx.ts.ScriptKind.TS);
  makeTsScanner(ctx).scanNode(sf);
}

// A markup expression is re-parsed as TypeScript so one scanner covers
// scripts and markup. The wrap places the expression at a known offset.
// Every expression is read for the icon forms (object properties named icon
// or iconAfter and IconName casts). An icon attribute also reads its value
// positions, where a literal is an icon name on its own. Expressions without
// the word icon or IconName cannot hold either form, so they are skipped.
function scanMarkupExpression(ctx, fileText, start, end, iconAttr) {
  const exprText = fileText.slice(start, end);
  if (!exprText.trim()) return;
  if (!iconAttr && !/icon|IconName/.test(exprText)) return;
  const wrapped = EXPR_PREFIX + exprText + ');\n';
  const exprCtx = makeContext({
    ts: ctx.ts,
    rel: ctx.rel,
    fileText,
    base: start - EXPR_PREFIX.length,
    names: ctx.names,
    findings: ctx.findings,
    fault: ctx.fault,
  });
  const sf = ctx.ts.createSourceFile(ctx.rel, wrapped, ctx.ts.ScriptTarget.Latest, true, ctx.ts.ScriptKind.TS);
  const scanner = makeTsScanner(exprCtx);
  if (iconAttr) {
    const statement = sf.statements[0];
    if (statement && statement.kind === ctx.ts.SyntaxKind.VariableStatement) {
      const decl = statement.declarationList.declarations[0];
      if (decl && decl.initializer) scanner.scanExpr(decl.initializer);
    }
  }
  scanner.scanNode(sf);
}

const MARKUP_SKIP_KEYS = new Set([
  'type', 'start', 'end', 'loc', 'parent', 'metadata', 'comments', 'options',
  'css', 'js', 'instance', 'module', 'attributes', 'name',
]);

function scanSvelteText(ctx, fileText, svelte) {
  let ast;
  try {
    ast = svelte.parse(fileText, { modern: true });
  } catch (error) {
    const line = error && error.start && typeof error.start.line === 'number' ? error.start.line : 1;
    ctx.fault(ctx.rel, line, 'cannot parse this file');
    return;
  }
  for (const script of [ast.module, ast.instance]) {
    if (!script || !script.content) continue;
    const slice = fileText.slice(script.content.start, script.content.end);
    const scriptCtx = makeContext({
      ts: ctx.ts,
      rel: ctx.rel,
      fileText,
      base: script.content.start,
      names: ctx.names,
      findings: ctx.findings,
      fault: ctx.fault,
    });
    scanTsText(scriptCtx, slice);
  }
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (node.type === 'ExpressionTag' && node.expression) {
      scanMarkupExpression(ctx, fileText, node.expression.start, node.expression.end, false);
      return;
    }
    if (node.type === 'Component' || node.type === 'RegularElement') {
      // The component name is a plain string in current svelte and an
      // Identifier node in older ones. Member names like <ui.Icon> are not
      // the Icon component.
      const componentName =
        node.type === 'Component'
          ? typeof node.name === 'string'
            ? node.name
            : node.name && node.name.type === 'Identifier'
              ? node.name.name
              : null
          : null;
      for (const attr of node.attributes ?? []) {
        if (attr.type !== 'Attribute') continue;
        const isIconAttr = ICON_PROPS.has(attr.name) || (attr.name === 'name' && componentName === 'Icon');
        const value = attr.value;
        if (value === true || value == null) continue;
        const items = Array.isArray(value) ? value : [value];
        for (const item of items) {
          if (item.type === 'Text') {
            if (isIconAttr) ctx.report(item.start, item.data.trim());
          } else if (item.type === 'ExpressionTag' && item.expression) {
            scanMarkupExpression(ctx, fileText, item.expression.start, item.expression.end, isIconAttr);
          }
        }
      }
    }
    for (const key of Object.keys(node)) {
      if (MARKUP_SKIP_KEYS.has(key)) continue;
      const value = node[key];
      if (value && typeof value === 'object') walk(value);
    }
  };
  walk(ast.fragment);
}

export function run(root, parsers) {
  const faults = [];
  const findings = new Map();
  const fault = (rel, line, message) => faults.push({ rel, line, message });

  let iconText;
  try {
    iconText = readFileSync(join(root, ICON_SOURCE_REL), 'utf8');
  } catch {
    fault(ICON_SOURCE_REL, 1, 'cannot read the icon source');
  }
  let names = new Set();
  if (iconText !== undefined) {
    const parsed = parseIconNames(iconText, ICON_SOURCE_REL);
    names = parsed.names;
    if (parsed.fault) fault(parsed.fault.rel, parsed.fault.line, parsed.fault.message);
  }
  if (faults.length > 0) return finish(faults, names);

  let files = [];
  try {
    files = [...walkSourceFiles(join(root, APP_SRC_REL))];
  } catch {
    fault(APP_SRC_REL, 1, 'cannot read the app source');
  }
  for (const file of files) {
    const rel = relative(root, file).split(sep).join('/');
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      fault(rel, 1, 'cannot read this file');
      continue;
    }
    const ctx = makeContext({ ts: parsers.ts, rel, fileText: text, base: 0, names, findings, fault });
    if (file.endsWith('.svelte')) scanSvelteText(ctx, text, parsers.svelte);
    else scanTsText(ctx, text);
  }
  for (const finding of findings.values()) fault(finding.rel, finding.line, `unknown icon "${finding.name}"`);

  let docText;
  try {
    docText = readFileSync(join(root, ICON_DOC_REL), 'utf8');
  } catch {
    fault(ICON_DOC_REL, 1, 'cannot read the icon list');
  }
  if (docText !== undefined) {
    const doc = readIconDoc(docText, ICON_DOC_REL);
    for (const docFault of doc.faults) fault(docFault.rel, docFault.line, docFault.message);
    if (doc.faults.length === 0) {
      if (doc.rows.length === 0) {
        fault(ICON_DOC_REL, doc.endLine, 'no icon rows between the markers');
      } else {
        const seen = new Set();
        for (const row of doc.rows) {
          if (seen.has(row.name)) fault(ICON_DOC_REL, row.line, `duplicate row "${row.name}"`);
          seen.add(row.name);
          if (!names.has(row.name)) fault(ICON_DOC_REL, row.line, `extra row "${row.name}"`);
        }
        for (const name of names) if (!seen.has(name)) fault(ICON_DOC_REL, doc.endLine, `missing row "${name}"`);
      }
    }
  }
  return finish(faults, names);
}

function finish(faults, names) {
  faults.sort((a, b) =>
    a.rel === b.rel ? a.line - b.line || a.message.localeCompare(b.message) : a.rel.localeCompare(b.rel),
  );
  if (faults.length === 0) {
    console.log(`icons ${names.size} ok`);
    return 0;
  }
  for (const item of faults) console.log(`${item.rel}:${item.line}: ${item.message}`);
  console.log(`issues ${faults.length}`);
  return 1;
}

export function main(argv) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(error.message);
      return 2;
    }
    throw error;
  }
  let parsers;
  try {
    parsers = loadParsers();
  } catch (error) {
    if (error instanceof UsageError) {
      console.error(error.message);
      return 2;
    }
    throw error;
  }
  return run(args.root, parsers);
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) process.exit(main(process.argv.slice(2)));
