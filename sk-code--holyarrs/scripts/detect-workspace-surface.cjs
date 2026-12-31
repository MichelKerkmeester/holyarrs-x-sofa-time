#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function skip(message) {
  console.error(`SKIP: ${message}`);
  process.exit(3);
}

function main() {
  const projectArg = process.argv[2];
  if (!projectArg) {
    console.error('usage: node detect-workspace-surface.cjs <project-dir>');
    process.exit(2);
  }
  const projectDir = path.resolve(projectArg);
  if (!fs.existsSync(projectDir) || !fs.statSync(projectDir).isDirectory()) {
    console.error(`not a project directory: ${projectArg}`);
    process.exit(2);
  }
  // The hub contract names the workspace root in SKILLED_ROOT. The probe reads
  // only its own metadata, so it refuses to run when the caller named no root.
  const skilledRoot = process.env.SKILLED_ROOT;
  if (!skilledRoot) skip('SKILLED_ROOT is not set');
  const skillRoot = path.resolve(__dirname, '..');
  const metadata = JSON.parse(
    fs.readFileSync(path.join(skillRoot, 'graph-metadata.json'), 'utf8'),
  );
  const block = metadata.surface_detection;
  if (!block || typeof block.label !== 'string') {
    throw new Error('graph-metadata.json has no surface_detection label');
  }
  const pathMarkers = Array.isArray(block.pathMarkers) ? block.pathMarkers : [];
  const fileMarkers = Array.isArray(block.fileMarkers) ? block.fileMarkers : [];
  // A path marker names a folder or file under the project directory. A file
  // marker names a file directly in it. Content markers are not read here, so
  // this probe needs no plugin and no file text.
  const hit = pathMarkers.some((marker) => fs.existsSync(path.join(projectDir, marker)))
    || fileMarkers.some((marker) => {
      const candidate = path.join(projectDir, marker);
      return fs.existsSync(candidate) && fs.statSync(candidate).isFile();
    });
  console.log(hit ? block.label : 'null');
}

try {
  main();
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
}
