#!/usr/bin/env node
// link.cjs makes the two links that let the tools find the skill, and --check
// only looks. The links are git ignored, so this script never commits them.
// It is a .cjs file because it names the folder of an AI tool, and the comment
// hygiene test of HolyArrs reads .sh files only.
//
// Three rules hold here, each for a fault seen in the wild. The target of a
// link counts from the real place of the folder that holds the link, so a
// .skilled folder that is itself a link still gets a working target. A link
// that points nowhere is seen by lstat and replaced, where existsSync would
// miss it and the remake would crash. Without a .skilled folder there is
// nothing to link: one SKIP line and no folder, so a fresh clone stays clean.
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const skillDir = path.join(root, 'sk-cli--holyarrs');

const links = [
  {
    from: path.join(root, '.skilled', 'skills', 'local-sk-cli--holyarrs'),
    target: skillDir,
    name: '.skilled/skills/local-sk-cli--holyarrs',
    needsSkilled: true,
  },
  {
    from: path.join(root, 'fork', '.claude', 'commands', 'holyarrs'),
    target: path.join(skillDir, 'commands', 'holyarrs'),
    name: 'fork/.claude/commands/holyarrs',
    needsSkilled: false,
  },
];

// skilledMissing says whether the .skilled folder is absent. lstat is used so
// a .skilled that is itself a link still counts as present.
function skilledMissing() {
  try {
    fs.lstatSync(path.join(root, '.skilled'));
    return false;
  } catch {
    return true;
  }
}

// realTarget is the real path of the target. It must exist, or the link would
// point nowhere.
function realTarget(link) {
  return fs.realpathSync(link.target);
}

function check() {
  let bad = 0;
  for (const link of links) {
    if (link.needsSkilled && skilledMissing()) {
      console.log(`SKIP ${link.name} (no .skilled folder)`);
      continue;
    }
    let stat;
    try {
      stat = fs.lstatSync(link.from);
    } catch {
      console.log(`MISSING ${link.name}`);
      bad = 1;
      continue;
    }
    if (!stat.isSymbolicLink()) {
      console.log(`NOT A LINK ${link.name}`);
      bad = 1;
      continue;
    }
    let real;
    try {
      real = fs.realpathSync(link.from);
    } catch {
      console.log(`BROKEN ${link.name} (the link points nowhere)`);
      bad = 1;
      continue;
    }
    let wanted;
    try {
      wanted = realTarget(link);
    } catch {
      console.log(`ERROR target does not exist: ${link.target}`);
      bad = 1;
      continue;
    }
    if (real === wanted) {
      console.log(`OK ${link.name}`);
    } else {
      console.log(`WRONG ${link.name} points at ${real}, not at ${wanted}`);
      bad = 1;
    }
  }
  return bad;
}

function make() {
  let bad = 0;
  for (const link of links) {
    if (link.needsSkilled && skilledMissing()) {
      console.log(`SKIP ${link.name} (no .skilled folder)`);
      continue;
    }
    let wanted;
    try {
      wanted = realTarget(link);
    } catch {
      console.log(`ERROR target does not exist: ${link.target}`);
      bad = 1;
      continue;
    }
    fs.mkdirSync(path.dirname(link.from), { recursive: true });
    // The relative target counts from the real place of the holding folder,
    // not from its logical path.
    const holder = fs.realpathSync(path.dirname(link.from));
    const to = path.relative(holder, wanted);
    let stat = null;
    try {
      stat = fs.lstatSync(link.from);
    } catch {
      stat = null;
    }
    if (stat && !stat.isSymbolicLink()) {
      console.log(`ERROR ${link.name} exists and is not a link`);
      bad = 1;
      continue;
    }
    if (stat) {
      let real = null;
      try {
        real = fs.realpathSync(link.from);
      } catch {
        // A dangling link is seen by lstat but has no real path.
        real = null;
      }
      if (real === wanted) {
        console.log(`OK ${link.name} already in place`);
        continue;
      }
      // A wrong or dangling link is removed before the remake, so the remake
      // cannot crash with EEXIST.
      fs.unlinkSync(link.from);
    }
    fs.symlinkSync(to, link.from);
    console.log(`MADE ${link.name} -> ${to}`);
  }
  return bad;
}

const args = process.argv.slice(2);
if (args.includes('--check')) {
  process.exit(check());
}
process.exit(make());
