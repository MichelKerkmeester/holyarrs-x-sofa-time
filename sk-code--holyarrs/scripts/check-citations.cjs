#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// The banned list is the case-sensitive whole-word list of
// app/backend/cmd/holyarrs/words_test.go:14-15, matched as at :30-36.
// It stays inside this script so the check does not move with the app tree.
const BANNED_WORDS = [
  'Monitored', 'Activity', 'Wanted', 'Cutoff', 'Quality Profile', 'Root Folder',
  'Download Client', 'Interactive Search', 'Manual Import', 'Grabbed',
  'Connections', 'Discover', 'Collections', 'Series',
];

// The topics the skill docs must cover. The corpus must name every one.
const REQUIRED_TOPICS = [
  '-tags structure', 'make test', 'precompress', 'phone-audit', 'repin.sh',
  'server-words', 'held_features', 'RoutePerms', 'RouteScopes', 'ReadRoutes',
  'tableOwner', 'store_delete_person', 'baseline-migrations', 'routeOwners',
  'routePackages', 'openapi.json',
];

// The recipes live under sk-code-app/references/recipes, because the leaf
// contract admits no top-level recipes root, so the references walk reads them
// too. The catalog stands at the hub root in references/feature-catalog/ and its
// category files, so that walk reads it too. The playbook stays at the hub root
// and is scanned like the other doc folders. The sk-code-frontend pinned copy is
// never scanned.
const SCAN_DIRS = ['sk-code-app/references', 'sk-code-app/assets', 'manual-testing-playbook', 'references/feature-catalog'];
const ROOT_DOCS = ['SKILL.md', 'ROUTER.md', 'README.md'];
// Only these folders must carry a source tag in every markdown file. The
// recipes under sk-code-app/references/recipes are covered by the references prefix.
// The catalog files in references/feature-catalog/ are exempt, like the
// old feature-catalog/ folder was.
const TAG_REQUIRED_DIRS = ['sk-code-app/references'];

const EM_DASH = '\u2014';
const BANNED_RE = new RegExp(
  '\\b(' + BANNED_WORDS.map(escapeRegExp).join('|') + ')\\b',
);

// A tag reads [SOURCE: <path>:<line>] or [SOURCE: <path>:<line>-<line>].
// The path may hold a bracket segment such as [id], so the path part allows
// bracket groups and ends at the last :<line>] of the tag.
const TAG_RE = /\[SOURCE: ((?:[^\[\]]|\[[^\]]*\])+):([0-9]+)(?:-([0-9]+))?\]/y;
const FENCE_RE = /^\s*(```|~~~)/;

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Line count the way awk END{print NR} reports it, so the checker and the
// shell checks agree on the bound of a citation.
function countLines(text) {
  if (text.length === 0) return 0;
  const parts = text.split('\n');
  if (parts[parts.length - 1] === '') parts.pop();
  return parts.length;
}

function listScanFiles(skillRoot) {
  const files = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
    }
  };
  for (const dir of SCAN_DIRS) walk(path.join(skillRoot, dir));
  for (const doc of ROOT_DOCS) {
    const full = path.join(skillRoot, doc);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) files.push(full);
  }
  return files;
}

// Inline code is removed before tags are read, so a doc can show the tag
// form in backticks without the checker reading it as a citation.
function stripInlineCode(line) {
  return line.replace(/``.*?``/g, '').replace(/`[^`]*`/g, '');
}

function findTags(line) {
  const tags = [];
  const malformed = [];
  let idx = line.indexOf('[SOURCE:');
  while (idx !== -1) {
    TAG_RE.lastIndex = idx;
    const match = TAG_RE.exec(line);
    if (match) {
      const start = parseInt(match[2], 10);
      tags.push({
        raw: match[0],
        path: match[1],
        start,
        end: match[3] === undefined ? start : parseInt(match[3], 10),
      });
      idx = line.indexOf('[SOURCE:', idx + match[0].length);
    } else {
      const close = line.indexOf(']', idx);
      const raw = close === -1 ? line.slice(idx) : line.slice(idx, close + 1);
      malformed.push(raw.length > 120 ? `${raw.slice(0, 120)}...` : raw);
      idx = line.indexOf('[SOURCE:', close === -1 ? idx + raw.length : close + 1);
    }
  }
  return { tags, malformed };
}

function runChecks(skillRoot, repoRoot) {
  const problems = [];
  const add = (file, line, reason) => problems.push({ file, line, reason });
  const relative = (full) => path.relative(skillRoot, full).split(path.sep).join('/');
  const files = listScanFiles(skillRoot);

  if (files.length === 0) {
    add('.', 1, `no skill docs found under ${skillRoot}`);
    return { files: 0, tags: 0, problems };
  }

  const lineCountCache = new Map();
  const lineCountOf = (full) => {
    if (!lineCountCache.has(full)) {
      lineCountCache.set(full, countLines(fs.readFileSync(full, 'utf8')));
    }
    return lineCountCache.get(full);
  };

  const checkTag = (tag, rel, lineNo) => {
    const resolved = path.resolve(repoRoot, tag.path);
    const outside = path.relative(repoRoot, resolved);
    if (outside.startsWith('..') || path.isAbsolute(outside)) {
      add(rel, lineNo, `source path leaves the repo root: ${tag.path}`);
      return;
    }
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      add(rel, lineNo, `source file not found: ${tag.path}`);
      return;
    }
    if (tag.start < 1) {
      add(rel, lineNo, `start line below 1: ${tag.raw}`);
      return;
    }
    if (tag.end < tag.start) {
      add(rel, lineNo, `reversed range ${tag.start}-${tag.end}: ${tag.path}`);
      return;
    }
    const count = lineCountOf(resolved);
    if (tag.end > count) {
      add(rel, lineNo, `line ${tag.end} beyond end of ${tag.path} (${count} lines)`);
    }
  };

  let tagCount = 0;
  const corpus = [];

  for (const full of files) {
    const rel = relative(full);
    const text = fs.readFileSync(full, 'utf8');
    corpus.push(text);
    // Catalog files stand in references/ at the hub root but never needed a source tag, so they stay exempt.
    const tagRequired = TAG_REQUIRED_DIRS.some((dir) => rel.startsWith(`${dir}/`))
      && !/^references\/feature-catalog\//.test(rel);
    let fileTags = 0;
    let inFence = false;

    text.split('\n').forEach((line, index) => {
      const lineNo = index + 1;
      if (FENCE_RE.test(line)) {
        inFence = !inFence;
      } else if (!inFence) {
        const { tags, malformed } = findTags(stripInlineCode(line));
        for (const raw of malformed) {
          add(rel, lineNo, `malformed source tag ${raw}`);
        }
        for (const tag of tags) {
          fileTags += 1;
          tagCount += 1;
          checkTag(tag, rel, lineNo);
        }
      }
      if (line.includes(EM_DASH)) add(rel, lineNo, 'em dash');
      const banned = BANNED_RE.exec(line);
      if (banned) add(rel, lineNo, `banned word: ${banned[1]}`);
    });

    if (tagRequired && fileTags === 0) add(rel, 1, 'no source tag');
  }

  const corpusText = corpus.join('\n');
  for (const topic of REQUIRED_TOPICS) {
    if (!corpusText.includes(topic)) {
      add('.', 1, `missing required topic: ${topic}`);
    }
  }
  // A scan that read no tag at all proves nothing, so it cannot pass.
  if (tagCount === 0) add('.', 1, 'no source tags found');

  return { files: files.length, tags: tagCount, problems };
}

function writeFixture(root, relative, content) {
  const full = path.join(root, relative);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

function buildFixture(dir, overrides) {
  const repoRoot = path.join(dir, 'repo');
  const skillRoot = path.join(dir, 'skill');
  const options = overrides || {};
  writeFixture(repoRoot, 'app/backend/main.go', 'package main\n\nfunc main() {}\n');
  writeFixture(
    repoRoot,
    'app/frontend/src/routes/downloads/[id]/+page.svelte',
    '<h1>hi</h1>\n',
  );
  writeFixture(
    skillRoot,
    'SKILL.md',
    '---\nname: sk-code-holyarrs\n---\n\n# Skill\n\nTopics: '
      + (options.topics || REQUIRED_TOPICS.join(' '))
      + '\n\nEvidence [SOURCE: app/backend/main.go:1].\n',
  );
  writeFixture(skillRoot, 'ROUTER.md', options.router || '# Router\n');
  writeFixture(skillRoot, 'README.md', options.readme || '# Readme\n');
  writeFixture(
    skillRoot,
    'sk-code-app/references/note.md',
    options.note || 'See [SOURCE: app/backend/main.go:1-3].\n',
  );
  return { skillRoot, repoRoot };
}

function selfTestCases() {
  const oneProblem = (needle) => (problems) => (
    problems.length === 1 && problems[0].reason.includes(needle)
  );
  return [
    {
      name: 'valid tag with [id] path beside an inline placeholder',
      build: (dir) => buildFixture(dir, {
        note: 'See [SOURCE: app/frontend/src/routes/downloads/[id]/+page.svelte:1]'
          + ' and the form `[SOURCE: <path>:<line>]`.\n',
      }),
      expect: (problems) => problems.length === 0,
    },
    {
      name: 'missing file',
      build: (dir) => buildFixture(dir, {
        note: 'See [SOURCE: app/backend/missing.go:1].\n',
      }),
      expect: oneProblem('not found'),
    },
    {
      name: 'line beyond the file end',
      build: (dir) => buildFixture(dir, {
        note: 'See [SOURCE: app/backend/main.go:2-99].\n',
      }),
      expect: oneProblem('beyond end'),
    },
    {
      name: 'reversed range',
      build: (dir) => buildFixture(dir, {
        note: 'See [SOURCE: app/backend/main.go:3-1].\n',
      }),
      expect: oneProblem('reversed'),
    },
    {
      name: 'malformed tag',
      build: (dir) => buildFixture(dir, {
        readme: '# Readme\n\nBad [SOURCE: app/backend/main.go] tag.\n',
      }),
      expect: oneProblem('malformed'),
    },
    {
      name: 'missing required topic',
      build: (dir) => buildFixture(dir, {
        topics: REQUIRED_TOPICS.filter((topic) => topic !== 'openapi.json').join(' '),
      }),
      expect: oneProblem('missing required topic'),
    },
    {
      name: 'banned word',
      build: (dir) => buildFixture(dir, {
        router: '# Router\n\nGrabbed rows stay.\n',
      }),
      expect: oneProblem('banned word'),
    },
    {
      name: 'em dash',
      build: (dir) => buildFixture(dir, {
        router: '# Router\n\na \u2014 b\n',
      }),
      expect: oneProblem('em dash'),
    },
    {
      name: 'reference file without a tag',
      build: (dir) => buildFixture(dir, {
        note: 'No citation here.\n',
      }),
      expect: (problems) => (
        problems.length === 1 && problems[0].reason === 'no source tag'
      ),
    },
    {
      name: 'catalog category file with a bad tag',
      build: (dir) => {
        const { skillRoot, repoRoot } = buildFixture(dir);
        writeFixture(
          skillRoot,
          'references/feature-catalog/greetings.md',
          'See [SOURCE: app/backend/missing.go:1].\n',
        );
        return { skillRoot, repoRoot };
      },
      expect: oneProblem('not found'),
    },
  ];
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'holyarrs-citations-'));
  let failed = null;
  try {
    for (const testCase of selfTestCases()) {
      const { skillRoot, repoRoot } = testCase.build(path.join(tmp, testCase.name));
      const result = runChecks(skillRoot, repoRoot);
      if (!testCase.expect(result.problems)) {
        failed = `${testCase.name}: ${JSON.stringify(result.problems)}`;
        break;
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  if (failed) {
    console.log(`self-test: fail ${failed}`);
    process.exitCode = 1;
    return;
  }
  console.log(`self-test: ok (${selfTestCases().length} cases)`);
}

function usage() {
  console.error('usage: node check-citations.cjs <repo-root>');
  console.error('       node check-citations.cjs --self-test');
}

function main() {
  const arg = process.argv[2];
  if (arg === '--self-test') {
    runSelfTest();
    return;
  }
  if (!arg || arg.startsWith('--')) {
    usage();
    process.exit(2);
  }
  const repoRoot = path.resolve(arg);
  if (!fs.existsSync(repoRoot) || !fs.statSync(repoRoot).isDirectory()) {
    console.error(`not a directory: ${arg}`);
    usage();
    process.exit(2);
  }
  const skillRoot = path.resolve(__dirname, '..');
  const result = runChecks(skillRoot, repoRoot);
  if (result.problems.length === 0) {
    console.log(`citations: ok files=${result.files} tags=${result.tags}`);
    return;
  }
  for (const problem of result.problems) {
    console.log(`FAIL ${problem.file}:${problem.line} ${problem.reason}`);
  }
  console.log(`citations: ${result.problems.length} problem(s)`);
  process.exitCode = 1;
}

try {
  main();
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
}
