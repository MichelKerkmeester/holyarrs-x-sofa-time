// Tests for design-system/scripts/check-icons.mjs. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_check_icons.mjs
//
// Every test builds a small fixture tree under os.tmpdir() with its own
// Icon.svelte, source files and icon list, then runs the script with
// --root <dir>. Nothing here writes into the source tree. The read-only test
// hashes the whole fixture before and after the run.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(scriptDir, 'check-icons.mjs');

const ICON_REL = 'app/frontend/src/lib/ui/Icon.svelte';
const DOC_REL = 'design-system/assets/icons.md';

function iconSource(names) {
  const rows = names.map((name) => `\t\t${name}: 'M4 6h16M4 12h16M4 18h16',`).join('\n');
  return [
    '<script lang="ts" module>',
    '\tconst paths = {',
    rows,
    '\t} as const;',
    '\texport type IconName = keyof typeof paths;',
    '</script>',
    '',
    '<script lang="ts">',
    '\tlet { name, size = 20 }: { name: IconName; size?: number } = $props();',
    '</script>',
    '',
    '<svg class="icon" width={size} height={size}><path d={paths[name]} /></svg>',
    '',
  ].join('\n');
}

function iconDoc(names, options = {}) {
  const { start = true, end = true, header = true, rows = null } = options;
  const lines = ['# Icons', '', 'One paragraph about the list.'];
  if (start) lines.push('', '<!-- icons:start -->');
  if (header) lines.push('', '| Name | Flips in right-to-left | Notes |', '| --- | --- | --- |');
  for (const name of rows ?? names) lines.push(`| \`${name}\` | no | |`);
  if (end) lines.push('', '<!-- icons:end -->');
  lines.push('');
  return lines.join('\n');
}

// Builds a fixture root. files maps a repo-relative path to its content. A
// null content skips the file, which tests a missing input.
function makeRoot({ names = ['home', 'search', 'check'], files = {}, doc = null, docOptions = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'check-icons-'));
  const all = { [ICON_REL]: iconSource(names), ...files };
  if (doc !== false) all[DOC_REL] = doc ?? iconDoc(names, docOptions);
  for (const [rel, content] of Object.entries(all)) {
    if (content === null) continue;
    const path = join(root, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  return root;
}

function runCli(root, args = []) {
  return spawnSync(process.execPath, [scriptPath, '--root', root, ...args], { encoding: 'utf8' });
}

function snapshot(dir) {
  const out = new Map();
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const path = join(d, entry.name);
      if (entry.isDirectory()) walk(path);
      else out.set(path.slice(dir.length + 1), createHash('sha256').update(readFileSync(path)).digest('hex'));
    }
  };
  walk(dir);
  return out;
}

function cleanup(root) {
  rmSync(root, { recursive: true, force: true });
}

test('a clean tree prints the name count and exits 0', () => {
  const root = makeRoot();
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.equal(res.stdout, 'icons 3 ok\n');
  } finally {
    cleanup(root);
  }
});

test('the count follows the icon source, not a fixed total', () => {
  const root = makeRoot({ names: ['a', 'b', 'c', 'd', 'e'] });
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.equal(res.stdout, 'icons 5 ok\n');
  } finally {
    cleanup(root);
  }
});

test('every literal form passes when the names exist', () => {
  const root = makeRoot({
    files: {
      'app/frontend/src/lib/Forms.svelte': [
        '<script lang="ts">',
        '\timport Icon from "./ui/Icon.svelte";',
        '\timport type { IconName } from "./ui/Icon.svelte";',
        '\tlet { icon = "home" }: { icon?: IconName } = $props();',
        '\tconst direct: IconName = "search";',
        '\tconst list: IconName[] = ["home", "check"];',
        '\tconst map: Record<string, IconName> = { first: "home", second: "search" };',
        '\tconst cast = "check" as IconName;',
        '\tconst castList = ["home", "search"] as IconName[];',
        '\tconst castMap = { first: "home" } as Record<string, IconName>;',
        '\tconst pick = (k: string): IconName => (k === "a" ? "home" : "search");',
        '\tconst pickMap = (): Record<string, IconName> => ({ [k]: "check" });',
        '\tconst row = { label: "x", icon: "home" };',
        '\tconst nested: { key: string; glyph: IconName } = { key: "k", glyph: "search" };',
        '</script>',
        '',
        '<Icon name="home" />',
        '<Icon name={pick("a")} />',
        '<button icon="search" iconAfter="check">Go</button>',
        '<button icon={icon ?? "home"} />',
        '<button icon={open ? "chevronUp" : "chevronDown"} />',
        '<div data-icon="not-an-icon-form" name="not-an-icon-form"></div>',
        '<div>{row.icon}</div>',
        '',
      ].join('\n'),
      'app/frontend/src/lib/plain.ts': [
        'import type { IconName } from "./ui/Icon.svelte";',
        'export const kinds: { id: string; icon: IconName }[] = [',
        '\t{ id: "a", icon: "home" },',
        '\t{ id: "b", icon: "search" },',
        '];',
        'export const tuple: Record<string, [string, IconName, string]> = { a: ["t", "check", "k"] };',
        '',
      ].join('\n'),
    },
    names: ['home', 'search', 'check', 'chevronUp', 'chevronDown'],
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.equal(res.stdout, 'icons 5 ok\n');
  } finally {
    cleanup(root);
  }
});

test('an unknown name fails in every literal form with file and line', () => {
  const cases = [
    ['markup icon attribute', '<button icon="nope" />'],
    ['markup iconAfter attribute', '<button iconAfter="nope" />'],
    ['Icon name attribute', '<Icon name="nope" />'],
    ['markup expression branch', '<button icon={open ? "nope" : "home"} />'],
    ['markup expression fallback', '<button icon={icon ?? "nope"} />'],
    ['object property in markup expression', '<div options={[{ icon: "nope" }]}></div>'],
    ['record cast in markup expression', '<div options={[{ icon: ({ a: "nope" } as Record<string, IconName>)[k] }]}></div>'],
  ];
  for (const [label, markup] of cases) {
    // The lang="ts" script lets the markup hold TypeScript casts. The markup
    // sits on line 5 of the fixture.
    const content = `<script lang="ts">\n\tlet k = "a";\n</script>\n\n${markup}\n`;
    const root = makeRoot({
      files: { 'app/frontend/src/lib/Forms.svelte': content },
    });
    try {
      const res = runCli(root);
      assert.equal(res.status, 1, `${label}: ${res.stdout}`);
      assert.match(res.stdout, /app\/frontend\/src\/lib\/Forms\.svelte:5: unknown icon "nope"/, label);
      assert.match(res.stdout, /issues 1\n$/, label);
    } finally {
      cleanup(root);
    }
  }
});

test('an unknown name fails in every script form with file and line', () => {
  const cases = [
    ['object property', 'const row = { icon: "nope" };', 2],
    ['iconAfter property', 'const row = { iconAfter: "nope" };', 2],
    ['annotated const', 'const direct: IconName = "nope";', 2],
    ['annotated array', 'const list: IconName[] = ["home", "nope"];', 2],
    ['annotated record', 'const map: Record<string, IconName> = { first: "nope" };', 2],
    ['as cast', 'const cast = "nope" as IconName;', 2],
    ['as array cast', 'const cast = ["home", "nope"] as IconName[];', 2],
    ['as record cast', 'const cast = { first: "nope" } as Record<string, IconName>;', 2],
    ['satisfies cast', 'const cast = "nope" satisfies IconName;', 2],
    ['return type', 'const pick = (k: string): IconName => (k === "a" ? "home" : "nope");', 2],
    ['record return type', 'const pick = (): Record<string, IconName> => ({ key: "nope" });', 2],
    ['object type property', 'const row: { key: string; glyph: IconName } = { key: "k", glyph: "nope" };', 2],
    ['tuple position', 'const row: Record<string, [string, IconName]> = { a: ["t", "nope"] };', 2],
    ['binding default', 'let { icon = "nope" }: { icon?: IconName } = $props();', 2],
  ];
  for (const [label, code, line] of cases) {
    const root = makeRoot({
      files: {
        'app/frontend/src/lib/plain.ts': [
          'import type { IconName } from "./ui/Icon.svelte";',
          code,
          '',
        ].join('\n'),
      },
    });
    try {
      const res = runCli(root);
      assert.equal(res.status, 1, `${label}: ${res.stdout}`);
      assert.match(res.stdout, new RegExp(`app/frontend/src/lib/plain\\.ts:${line}: unknown icon "nope"`), label);
    } finally {
      cleanup(root);
    }
  }
});

test('comparison tests, call arguments, member keys and other values are not icon positions', () => {
  const root = makeRoot({
    files: {
      'app/frontend/src/lib/Forms.svelte': [
        '<script lang="ts">',
        '\tconst pick = (k: string): IconName => (k === "movie" ? "home" : "search");',
        '\tconst label = (k: string) => t("key." + k);',
        '</script>',
        '',
        '<button icon={view === "cards" ? "home" : "search"} />',
        '<button icon={pick(kind || "movie")} />',
        '<button icon={map["home"]} />',
        '<div options={[{ value: "cards", icon: "home" }]}></div>',
        '<div>{cond ? "word" : "other"}</div>',
        '',
      ].join('\n'),
    },
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally {
    cleanup(root);
  }
});

test('record casts read values and skip keys', () => {
  const root = makeRoot({
    files: {
      'app/frontend/src/lib/plain.ts': [
        'import type { IconName } from "./ui/Icon.svelte";',
        'const map = { movies: "home", shows: "search" } as Record<string, IconName>;',
        '',
      ].join('\n'),
    },
    names: ['home', 'search', 'check'],
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally {
    cleanup(root);
  }
});

test('test files are skipped, like the app word test skips them', () => {
  const root = makeRoot({
    files: {
      'app/frontend/src/lib/plain.test.ts': [
        'const boot = { icon: "/brand/favicon.svg" };',
        'const plugin = { icon: "data:image/png;base64,AAAA" };',
        '',
      ].join('\n'),
    },
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally {
    cleanup(root);
  }
});

test('a missing doc row fails at the end marker line', () => {
  const root = makeRoot({ docOptions: { rows: ['home', 'search'] } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    const docLines = readFileSync(join(root, DOC_REL), 'utf8').split('\n');
    const endLine = docLines.findIndex((l) => l.trim() === '<!-- icons:end -->') + 1;
    assert.match(res.stdout, new RegExp(`design-system/assets/icons\\.md:${endLine}: missing row "check"`));
    assert.match(res.stdout, /issues 1\n$/);
  } finally {
    cleanup(root);
  }
});

test('an extra doc row fails at its own line', () => {
  const root = makeRoot({ docOptions: { rows: ['home', 'search', 'check', 'nope'] } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    const docLines = readFileSync(join(root, DOC_REL), 'utf8').split('\n');
    const rowLine = docLines.findIndex((l) => l.includes('`nope`')) + 1;
    assert.match(res.stdout, new RegExp(`design-system/assets/icons\\.md:${rowLine}: extra row "nope"`));
  } finally {
    cleanup(root);
  }
});

test('a duplicate doc row fails at the second row line', () => {
  const root = makeRoot({ docOptions: { rows: ['home', 'search', 'check', 'home'] } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    const docLines = readFileSync(join(root, DOC_REL), 'utf8').split('\n');
    const seen = docLines.map((l, i) => (l.includes('`home`') ? i + 1 : 0)).filter(Boolean);
    assert.match(res.stdout, new RegExp(`design-system/assets/icons\\.md:${seen[1]}: duplicate row "home"`));
  } finally {
    cleanup(root);
  }
});

test('a missing start marker fails', () => {
  const root = makeRoot({ docOptions: { start: false } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /design-system\/assets\/icons\.md:1: missing <!-- icons:start --> marker/);
  } finally {
    cleanup(root);
  }
});

test('a missing end marker fails', () => {
  const root = makeRoot({ docOptions: { end: false } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /missing <!-- icons:end --> marker/);
  } finally {
    cleanup(root);
  }
});

test('markers out of order fail', () => {
  const root = makeRoot({
    doc: ['# Icons', '', '<!-- icons:end -->', '', '<!-- icons:start -->', ''].join('\n'),
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /markers out of order/);
  } finally {
    cleanup(root);
  }
});

test('a marker block without rows fails', () => {
  const root = makeRoot({ docOptions: { rows: [] } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /no icon rows between the markers/);
  } finally {
    cleanup(root);
  }
});

test('an icon source without a paths block fails', () => {
  const root = makeRoot({ files: { [ICON_REL]: '<script lang="ts">\n\tconst x = 1;\n</script>\n' } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /app\/frontend\/src\/lib\/ui\/Icon\.svelte:1: no icon names found/);
  } finally {
    cleanup(root);
  }
});

test('an icon source with an empty paths block fails', () => {
  const root = makeRoot({
    files: { [ICON_REL]: '<script lang="ts" module>\n\tconst paths = {\n\t} as const;\n</script>\n' },
  });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /no icon names found/);
  } finally {
    cleanup(root);
  }
});

test('a missing icon source fails', () => {
  const root = makeRoot({ files: { [ICON_REL]: null } });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /cannot read the icon source/);
  } finally {
    cleanup(root);
  }
});

test('a missing icon list fails', () => {
  const root = makeRoot({ doc: false });
  try {
    const res = runCli(root);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /design-system\/assets\/icons\.md:1: cannot read the icon list/);
  } finally {
    cleanup(root);
  }
});

test('the script writes nothing, with and without --check', () => {
  for (const args of [[], ['--check']]) {
    const root = makeRoot({
      files: { 'app/frontend/src/lib/Forms.svelte': '<button icon="nope" />\n' },
    });
    try {
      const before = snapshot(root);
      const res = runCli(root, args);
      assert.equal(res.status, 1);
      const after = snapshot(root);
      assert.deepEqual([...after.keys()].sort(), [...before.keys()].sort(), 'no file added or removed');
      for (const [rel, hash] of before) assert.equal(after.get(rel), hash, `${rel} changed`);
    } finally {
      cleanup(root);
    }
  }
});

test('a bad flag exits 2 with the usage line', () => {
  const root = makeRoot();
  try {
    const res = runCli(root, ['--apply']);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /usage: node design-system\/scripts\/check-icons\.mjs/);
  } finally {
    cleanup(root);
  }
});

test('a --root without a value exits 2', () => {
  const res = spawnSync(process.execPath, [scriptPath, '--root'], { encoding: 'utf8' });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /usage: node design-system\/scripts\/check-icons\.mjs/);
});
