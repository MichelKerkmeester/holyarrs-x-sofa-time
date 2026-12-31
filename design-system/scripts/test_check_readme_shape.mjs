// Tests for design-system/scripts/check-readme-shape.mjs. Run from the root
// of the repository:
//
//   node --test design-system/scripts/test_check_readme_shape.mjs
//
// Every test builds its own temp root under os.tmpdir(), so the tests share
// nothing and run in parallel. Nothing writes into the source tree. The one
// test that reads the real repository reads the banned word source only.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BANNED_WORDS,
  SENTENCE_WORDS,
  PARAGRAPH_MIN,
  PARAGRAPH_MAX,
  BULLET_MIN,
  BULLET_MAX,
  CELL_WORDS,
  LIST_ITEMS,
  HEADING_DEPTH,
  FRONT_MATTER_PAGE_KEYS,
  PART_SECTIONS,
  PART_OPTIONAL,
  PAGE_SECTIONS,
  PAGE_OPTIONAL,
  TOKEN_SECTIONS,
  TOKEN_OPTIONAL,
  main,
  docForm,
  countWords,
  plainText,
  scanText,
  splitSentences,
} from './check-readme-shape.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '../..');
const scriptPath = join(scriptDir, 'check-readme-shape.mjs');

// Runs of the word "word", used to build sentences of an exact length.
function w(n) {
  return Array.from({ length: n }, () => 'word').join(' ');
}

function makeRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'shape-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'design-system'), { recursive: true });
  return dir;
}

// Writes a document under <root>/design-system and returns its absolute path.
function writeDoc(root, rel, text) {
  const full = join(root, 'design-system', rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
  return full;
}

// Writes any file under <root>/design-system, for picture targets.
function writeAsset(root, rel, text = '') {
  return writeDoc(root, rel, text);
}

function run(root, args = []) {
  const out = [];
  const err = [];
  const code = main(args, { root, stdout: (s) => out.push(s), stderr: (s) => err.push(s) });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

// Asserts the run fails with exactly the given fault messages, in any order.
function expectFaults(root, messages) {
  const r = run(root);
  assert.equal(r.code, 1, `expected exit 1, got ${r.code}\nout:\n${r.out}\nerr:\n${r.err}`);
  const lines = r.out.split('\n').filter((l) => l.includes(': ') && !l.startsWith('documents '));
  assert.equal(lines.length, messages.length, `expected ${messages.length} faults, got:\n${r.out}`);
  for (const message of messages) {
    assert.ok(r.out.includes(message), `missing fault "${message}" in:\n${r.out}`);
  }
  return r;
}

function expectClean(root, documents) {
  const r = run(root);
  assert.equal(r.code, 0, `expected exit 0, got ${r.code}\nout:\n${r.out}\nerr:\n${r.err}`);
  assert.ok(
    r.out.includes(`documents ${documents} with faults 0 issues 0`),
    `missing clean summary for ${documents} documents in:\n${r.out}`,
  );
  return r;
}

// A valid part doc. The picture target must exist next to it.
function partDoc(intro = 'A short intro line for the part.') {
  return `---
title: "Button"
description: "A button part."
layer: "atoms"
component: "Button"
file: "app/frontend/src/lib/ui/Button.svelte"
---

# Button

${intro}

![Button gallery](button.png)

| Fact | Value |
|------|-------|
| Layer | Atom |
| Code | \`../../../../app/frontend/src/lib/ui/Button.svelte\` |

## When to use it

Use it for actions.

## Anatomy

Not written yet.

## States

Not written yet.

## Keyboard and screen reader

Not written yet.

## Properties

Hand prose here.

## Tokens

Hand prose here.

## Where it is used

Hand prose here.
`;
}

function writeValidPart(root) {
  writeDoc(root, 'components/atoms/button/README.md', partDoc());
  writeAsset(root, 'components/atoms/button/button.png');
}

// A valid page doc with the required sections only.
function pageDoc(frontMatter = 'title: "Settings"\ndescription: "The settings page."\nroute: "/settings"') {
  return `---
${frontMatter}
---

# Settings

A short intro line for the page.

![Settings gallery](settings.png)

## What you can do

Change the settings here.

## Layout

One column of cards.

## Window width

Full width on phones.

## States

Not written yet.
`;
}

function writeValidPage(root) {
  writeDoc(root, 'pages/settings/README.md', pageDoc());
  writeAsset(root, 'pages/settings/settings.png');
}

function tokenDoc() {
  return `# Tokens

This folder holds the token files.

## When to use it

Read this when a token changes.

## What it holds

The exported token file.

## Rules

Do not edit by hand.

## Change it safely

Run the export command.
`;
}

test('check-readme-shape', { concurrency: true }, async (t) => {
  await t.test('banned words match the Go source word for word', () => {
    const go = readFileSync(join(repoRoot, 'app/backend/cmd/holyarrs/words_test.go'), 'utf8');
    const block = go.match(/var bannedWords = \[\]string\{([\s\S]*?)\}/);
    assert.ok(block, 'bannedWords declaration not found in words_test.go');
    const parsed = [...block[1].matchAll(/"([^"]*)"/g)].map((m) => m[1]);
    assert.equal(parsed.length, 14, 'the Go source holds 14 words');
    assert.deepEqual(BANNED_WORDS, parsed);
  });

  await t.test('rule constants hold the frozen limits', () => {
    assert.equal(SENTENCE_WORDS, 22);
    assert.equal(PARAGRAPH_MIN, 2);
    assert.equal(PARAGRAPH_MAX, 40);
    assert.equal(BULLET_MIN, 2);
    assert.equal(BULLET_MAX, 35);
    assert.equal(CELL_WORDS, 25);
    assert.equal(LIST_ITEMS, 8);
    assert.equal(HEADING_DEPTH, 3);
    assert.deepEqual(FRONT_MATTER_PAGE_KEYS, ['title', 'description', 'route']);
    assert.deepEqual(PART_OPTIONAL, ['Variants', 'Sizes', 'Behaviour', 'Notes for engineers']);
    assert.deepEqual(PAGE_OPTIONAL, ['Rules', 'Keyboard and screen reader', 'Change this page', 'More about this page']);
    assert.deepEqual(TOKEN_OPTIONAL, ['Rules', 'Change it safely']);
    assert.equal(PART_SECTIONS.length, 11);
    assert.equal(PAGE_SECTIONS.length, 8);
    assert.equal(TOKEN_SECTIONS.length, 4);
    for (const optional of [...PART_OPTIONAL, ...PAGE_OPTIONAL, ...TOKEN_OPTIONAL]) {
      const all = PART_SECTIONS.includes(optional) ? PART_SECTIONS : PAGE_SECTIONS.includes(optional) ? PAGE_SECTIONS : TOKEN_SECTIONS;
      assert.ok(all.includes(optional), `optional section ${optional} stands in its full list`);
    }
  });

  await t.test('docForm classifies every document form', () => {
    assert.equal(docForm('README.md'), 'root');
    assert.equal(docForm('components/atoms/button/README.md'), 'part');
    assert.equal(docForm('components/skeletons/sk-card/README.md'), 'part');
    assert.equal(docForm('components/atoms/README.md'), 'text');
    assert.equal(docForm('components/README.md'), 'text');
    assert.equal(docForm('components/tokens/README.md'), 'text');
    assert.equal(docForm('components/tokens/colour/README.md'), 'token');
    assert.equal(docForm('tokens/README.md'), 'token');
    assert.equal(docForm('pages/settings/README.md'), 'page');
    assert.equal(docForm('pages/settings/profile/README.md'), 'page');
    assert.equal(docForm('pages/README.md'), 'text');
    assert.equal(docForm('pages/settings/code/README.md'), 'text');
    assert.equal(docForm('pages/settings/screenshots/README.md'), 'text');
    assert.equal(docForm('guides/tokens.md'), 'text');
    assert.equal(docForm('scripts/README.md'), 'text');
  });

  await t.test('word counting follows the counting rules', () => {
    assert.equal(countWords(plainText('a `b c` d')), 3, 'a code span counts as one word');
    assert.equal(countWords(plainText('see [the guide](x.md) now')), 4, 'a link counts as the words of its text');
    assert.equal(countWords(plainText('a ![alt text](x.png) b')), 2, 'an image counts as none');
    assert.equal(countWords(plainText('--- | ---')), 0, 'runs without a letter or digit are not words');
    assert.equal(countWords(plainText('Release 1.4.26 today')), 3, 'a version string is one word');
  });

  await t.test('sentence splitting follows the terminator rules', () => {
    assert.deepEqual(splitSentences(plainText('Use Button.svelte today. Next one.')), ['Use Button.svelte today.', 'Next one.']);
    assert.deepEqual(splitSentences(plainText('Release 1.4.26 is out. Next.')), ['Release 1.4.26 is out.', 'Next.']);
    assert.deepEqual(splitSentences(plainText('Note: see the guide.')), ['Note:', 'see the guide.']);
    assert.deepEqual(splitSentences(plainText('One line without a stop')), ['One line without a stop']);
  });

  await t.test('scanText keeps prose and drops code and targets', () => {
    assert.equal(scanText('Use `Wanted` here').includes('Wanted'), false, 'inline code is dropped');
    assert.equal(scanText('See [the guide](Wanted.md) now').includes('Wanted'), false, 'link targets are dropped');
    assert.equal(scanText('See [the guide](x.md) now').includes('guide'), true, 'link text is kept');
    assert.equal(scanText('An ![Wanted](x.png) here').includes('Wanted'), false, 'images are dropped');
  });

  await t.test('a valid part doc passes', (t2) => {
    const root = makeRoot(t2);
    writeValidPart(root);
    expectClean(root, 1);
  });

  await t.test('a part doc needs no front matter keys', (t2) => {
    const root = makeRoot(t2);
    const noFront = partDoc().replace(/^---\n[\s\S]*?\n---\n\n/, '');
    writeDoc(root, 'components/atoms/button/README.md', noFront);
    writeAsset(root, 'components/atoms/button/button.png');
    expectClean(root, 1);
  });

  await t.test('a valid page doc passes', (t2) => {
    const root = makeRoot(t2);
    writeValidPage(root);
    expectClean(root, 1);
  });

  await t.test('a page doc with every optional section in order passes', (t2) => {
    const root = makeRoot(t2);
    const extra = `
## Rules

Keep the rules short.

## Keyboard and screen reader

Not written yet.

## Change this page

Edit this file.

## More about this page

See the guide.
`;
    writeDoc(root, 'pages/settings/README.md', pageDoc() + extra);
    writeAsset(root, 'pages/settings/settings.png');
    expectClean(root, 1);
  });

  await t.test('a valid token doc passes at both token paths', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'tokens/README.md', tokenDoc());
    writeDoc(root, 'components/tokens/colour/README.md', tokenDoc());
    expectClean(root, 2);
  });

  await t.test('a valid text doc passes', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'guides/sample.md',
      `# Sample guide

This guide holds a short paragraph.

## First section

Another short paragraph here.

- One bullet point here.
- Another bullet point here.
`,
    );
    expectClean(root, 1);
  });

  await t.test('a sentence over 22 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

${w(23)}.
`);
    expectFaults(root, [`sentence has 23 words (max ${SENTENCE_WORDS})`]);
  });

  await t.test('a paragraph under 2 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

Hi.
`);
    expectFaults(root, [`paragraph has 1 words (min ${PARAGRAPH_MIN})`]);
  });

  await t.test('a paragraph over 40 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

${w(21)}. ${w(20)}.
`);
    expectFaults(root, [`paragraph has 41 words (max ${PARAGRAPH_MAX})`]);
  });

  await t.test('a bullet under 2 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

- Hi.
`);
    expectFaults(root, [`bullet has 1 words (min ${BULLET_MIN})`]);
  });

  await t.test('a bullet over 35 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

- ${w(18)}. ${w(18)}.
`);
    expectFaults(root, [`bullet has 36 words (max ${BULLET_MAX})`]);
  });

  await t.test('a table cell over 25 words fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

| Head |
| --- |
| ${w(26)} |
`);
    expectFaults(root, [`table cell has 26 words (max ${CELL_WORDS})`]);
  });

  await t.test('nine bullets under one heading fail', (t2) => {
    const root = makeRoot(t2);
    const bullets = Array.from({ length: 9 }, (_, i) => `- Bullet point number ${i + 1} here.`).join('\n');
    writeDoc(root, 'guides/fault.md', `# T

## Section

${bullets}
`);
    expectFaults(root, [`heading has 9 bullets (max ${LIST_ITEMS})`]);
  });

  await t.test('a heading deeper than 3 fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

#### Deep heading here
`);
    expectFaults(root, [`heading depth 4 (max ${HEADING_DEPTH})`]);
  });

  await t.test('a semicolon in hand text fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

A prose line with a semicolon; here.
`);
    expectFaults(root, ['hand text holds a semicolon']);
  });

  await t.test('an em dash in hand text fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

A prose line with an em dash—here.
`);
    expectFaults(root, ['hand text holds an em dash']);
  });

  await t.test('a semicolon in inline code, a fence or a generated block passes', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'guides/fault.md',
      `# T

Run \`a; b\` now please.

\`\`\`
let a = 1; let b = 2;
\`\`\`

<!-- component-pages:properties:start -->
| \`a\` | \`{ x: 1; y: 2 }\` |
<!-- component-pages:properties:end -->
`,
    );
    expectClean(root, 1);
  });

  await t.test('a part doc missing a required section fails', (t2) => {
    const root = makeRoot(t2);
    const doc = partDoc().replace('## States\n\nNot written yet.\n\n', '');
    writeDoc(root, 'components/atoms/button/README.md', doc);
    writeAsset(root, 'components/atoms/button/button.png');
    expectFaults(root, ['missing required section "States"']);
  });

  await t.test('a part doc with sections out of order fails', (t2) => {
    const root = makeRoot(t2);
    const swapped = partDoc()
      .replace('## Properties\n\nHand prose here.\n\n## Tokens\n\nHand prose here.\n', '## Tokens\n\nHand prose here.\n\n## Properties\n\nHand prose here.\n');
    writeDoc(root, 'components/atoms/button/README.md', swapped);
    writeAsset(root, 'components/atoms/button/button.png');
    expectFaults(root, ['section "Properties" is out of order']);
  });

  await t.test('a part doc with an unknown section fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'components/atoms/button/README.md', partDoc() + '\n## Colours\n\nSome prose here.\n');
    writeAsset(root, 'components/atoms/button/button.png');
    expectFaults(root, ['unknown section "Colours"']);
  });

  await t.test('a part doc without a picture fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'components/atoms/button/README.md', partDoc().replace('![Button gallery](button.png)\n\n', ''));
    writeAsset(root, 'components/atoms/button/button.png');
    expectFaults(root, ['no picture before the first section']);
  });

  await t.test('a picture after the first section fails', (t2) => {
    const root = makeRoot(t2);
    const moved = partDoc().replace(
      '![Button gallery](button.png)\n\n| Fact',
      '| Fact',
    ).replace('Use it for actions.\n', 'Use it for actions.\n\n![Button gallery](button.png)\n');
    writeDoc(root, 'components/atoms/button/README.md', moved);
    writeAsset(root, 'components/atoms/button/button.png');
    expectFaults(root, ['no picture before the first section']);
  });

  await t.test('a part doc with a dead picture target fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'components/atoms/button/README.md', partDoc());
    expectFaults(root, ['image target does not exist: button.png']);
  });

  await t.test('a page doc missing a front matter key fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'pages/settings/README.md', pageDoc('title: "Settings"\ndescription: "The settings page."'));
    writeAsset(root, 'pages/settings/settings.png');
    expectFaults(root, ['page front matter needs a non-empty "route"']);
  });

  await t.test('a page doc with an empty front matter value fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'pages/settings/README.md', pageDoc('title: "Settings"\ndescription: ""\nroute: "/settings"'));
    writeAsset(root, 'pages/settings/settings.png');
    expectFaults(root, ['page front matter needs a non-empty "description"']);
  });

  await t.test('a page doc without a picture fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'pages/settings/README.md', pageDoc().replace('![Settings gallery](settings.png)\n\n', ''));
    writeAsset(root, 'pages/settings/settings.png');
    expectFaults(root, ['no picture before the first section']);
  });

  await t.test('a token doc missing a required section fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'tokens/README.md', tokenDoc().replace('## What it holds\n\nThe exported token file.\n\n', ''));
    expectFaults(root, ['missing required section "What it holds"']);
  });

  await t.test('a dead link in hand text fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

See [the guide](nope.md) here.
`);
    expectFaults(root, ['link target does not exist: nope.md']);
  });

  await t.test('a valid relative link passes', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/real.md', `# Real

A short paragraph here.
`);
    writeDoc(root, 'guides/fault.md', `# T

See [the guide](real.md) here.
`);
    expectClean(root, 2);
  });

  await t.test('a dead link in a generated block fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'components/atoms/README.md',
      `# Atoms

This layer holds the small parts.

## Parts

<!-- component-pages:folder-list:start -->
- [Gone](gone/README.md): \`Gone\` in \`app/Gone.svelte\`.
<!-- component-pages:folder-list:end -->
`,
    );
    expectFaults(root, ['link target does not exist: gone/README.md']);
  });

  await t.test('a link in a fence, an external url or an anchor passes', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'guides/fault.md',
      `# T

See [one](https://example.com/a) and [two](mailto:a@b.c) and [three](#anchor) here.

\`\`\`
[not a link](gone.md)
\`\`\`
`,
    );
    expectClean(root, 1);
  });

  await t.test('a link fragment and query are stripped before resolving', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/real.md', `# Real

A short paragraph here.
`);
    writeDoc(root, 'guides/fault.md', `# T

See [one](real.md#section) and [two](real.md?a=1) here.
`);
    expectClean(root, 2);
  });

  await t.test('a link that leaves the repository root fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

See [the outside](../../../../outside.md) here.
`);
    expectFaults(root, ['link target leaves the repository root: ../../../../outside.md']);
  });

  await t.test('a path in inline code is not checked as a link', (t2) => {
    const root = makeRoot(t2);
    writeValidPart(root);
    // The Code row of the fact table names a path that does not exist in the
    // temp root. It stands in inline code, so it is not a link.
    expectClean(root, 1);
  });

  await t.test('a banned word in prose fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

Go to Wanted now please.
`);
    expectFaults(root, ['banned word "Wanted"']);
  });

  await t.test('a multi word banned phrase fails', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

The Quality Profile setting here.
`);
    expectFaults(root, ['banned word "Quality Profile"']);
  });

  await t.test('a banned word in a fence, inline code, a generated block or front matter passes', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'guides/fault.md',
      `# T

Use \`Wanted\` here now.

\`\`\`
Wanted people here.
\`\`\`

<!-- component-pages:tokens:start -->
Wanted people here.
<!-- component-pages:tokens:end -->
`,
    );
    writeDoc(root, 'components/atoms/button/README.md', partDoc().replace('description: "A button part."', 'description: "Wanted things."'));
    writeAsset(root, 'components/atoms/button/button.png');
    expectClean(root, 2);
  });

  await t.test('banned words are case sensitive and use word boundaries', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/fault.md', `# T

An Unwanted state and a wanted state here.
`);
    expectClean(root, 1);
  });

  await t.test('front matter skips the shape checks', (t2) => {
    const root = makeRoot(t2);
    const longDescription = 'description: "' + w(50) + '"';
    writeDoc(root, 'components/atoms/button/README.md', partDoc().replace('description: "A button part."', longDescription));
    writeAsset(root, 'components/atoms/button/button.png');
    expectClean(root, 1);
  });

  await t.test('generated blocks skip the shape checks', (t2) => {
    const root = makeRoot(t2);
    const bullets = Array.from({ length: 12 }, (_, i) => `- Generated bullet number ${i + 1} here.`).join('\n');
    writeDoc(
      root,
      'guides/fault.md',
      `# T

A short paragraph here.

<!-- component-pages:where-used:start -->
${w(60)}.
${bullets}
<!-- component-pages:where-used:end -->
`,
    );
    expectClean(root, 1);
  });

  await t.test('the top README checks links and banned words only', (t2) => {
    const root = makeRoot(t2);
    writeDoc(
      root,
      'README.md',
      `# Title

${w(50)}.

A line; with a semicolon.

See [gone](nope.md) here.
`,
    );
    expectFaults(root, ['link target does not exist: nope.md']);
  });

  await t.test('the top README still checks banned words', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'README.md', `# Title

Go to Wanted now.
`);
    expectFaults(root, ['banned word "Wanted"']);
  });

  await t.test('the summary counts documents, faulty files and issues', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/one.md', `# One

A short paragraph here.
`);
    writeDoc(root, 'guides/two.md', `# Two

Hi.
`);
    const r = run(root);
    assert.equal(r.code, 1);
    assert.ok(r.out.includes('documents 2 with faults 1 issues 1'), `unexpected summary:\n${r.out}`);
  });

  await t.test('a bad flag exits 2', (t2) => {
    const root = makeRoot(t2);
    const r = run(root, ['--nope']);
    assert.equal(r.code, 2);
    assert.ok(r.err.includes('usage:'), `missing usage in:\n${r.err}`);
  });

  await t.test('a --root without a value exits 2', (t2) => {
    const root = makeRoot(t2);
    const r = run(root, ['--root']);
    assert.equal(r.code, 2);
    assert.ok(r.err.includes('usage:'), `missing usage in:\n${r.err}`);
  });

  await t.test('a missing explicit path exits 2', (t2) => {
    const root = makeRoot(t2);
    const r = run(root, ['design-system/nope.md']);
    assert.equal(r.code, 2);
    assert.ok(r.err.includes('no such path'), `missing message in:\n${r.err}`);
  });

  await t.test('a root that is not a folder exits 2', (t2) => {
    const root = makeRoot(t2);
    const r = run(join(root, 'nope'));
    assert.equal(r.code, 2);
    assert.ok(r.err.includes('root is not a folder'), `missing message in:\n${r.err}`);
  });

  await t.test('a walk that finds no document fails', (t2) => {
    const root = makeRoot(t2);
    const r = run(root);
    assert.equal(r.code, 1);
    assert.ok(r.err.includes('no documents found'), `missing message in:\n${r.err}`);
  });

  await t.test('an explicit path checks one document', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/one.md', `# One

A short paragraph here.
`);
    writeDoc(root, 'guides/two.md', `# Two

Hi.
`);
    const r = run(root, ['design-system/guides/one.md']);
    assert.equal(r.code, 0, `expected exit 0:\n${r.out}\n${r.err}`);
    assert.ok(r.out.includes('documents 1 with faults 0 issues 0'), `unexpected summary:\n${r.out}`);
  });

  await t.test('the CLI exits 0 with a clean summary line', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/one.md', `# One

A short paragraph here.
`);
    const r = spawnSync(process.execPath, [scriptPath, '--root', root], { encoding: 'utf8' });
    assert.equal(r.status, 0, `expected exit 0:\n${r.stdout}\n${r.stderr}`);
    const lines = r.stdout.trim().split('\n');
    assert.equal(lines[lines.length - 1], 'documents 1 with faults 0 issues 0');
  });

  await t.test('the CLI exits 1 and names the fault', (t2) => {
    const root = makeRoot(t2);
    writeDoc(root, 'guides/one.md', `# One

Hi.
`);
    const r = spawnSync(process.execPath, [scriptPath, '--root', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.ok(r.stdout.includes('design-system/guides/one.md:3: paragraph has 1 words (min 2)'), `unexpected output:\n${r.stdout}`);
    assert.ok(r.stdout.includes('documents 1 with faults 1 issues 1'), `unexpected summary:\n${r.stdout}`);
  });

  await t.test('the CLI exits 2 on a bad flag', (t2) => {
    const root = makeRoot(t2);
    const r = spawnSync(process.execPath, [scriptPath, '--root', root, '--nope'], { encoding: 'utf8' });
    assert.equal(r.status, 2);
    assert.ok(r.stderr.includes('usage:'), `missing usage in:\n${r.stderr}`);
  });

  await t.test('an unclosed block cannot hide the rest of a document', (t2) => {
    for (const [name, opener] of [
      ['code fence', '```text'],
      ['generated block', '<!-- component-pages:facts:start -->'],
      ['front matter', null],
    ]) {
      const root = makeRoot(t2);
      const text = opener ? `# One\n\nTwo words.\n\n${opener}\nHi; there\n` : '---\ntitle: "One"\n\nHi; there\n';
      writeDoc(root, 'guides/one.md', text);
      const r = run(root);
      assert.equal(r.code, 1, `${name} stayed silent:\n${r.out}`);
      assert.ok(r.out.includes(`${name} is not closed`), r.out);
    }
  });
});
