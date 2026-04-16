#!/usr/bin/env node
/**
 * Copies xterm.js and the fit addon from node_modules into public/vendor
 * so they can be served from the same origin as the app (keeps CSP simple
 * and avoids relying on a CDN).
 *
 * Runs automatically after `npm install` via the "postinstall" script.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'vendor');

const files = [
  {
    from: path.join(ROOT, 'node_modules', 'xterm', 'lib', 'xterm.js'),
    to: path.join(OUT, 'xterm.js'),
  },
  {
    from: path.join(ROOT, 'node_modules', 'xterm', 'css', 'xterm.css'),
    to: path.join(OUT, 'xterm.css'),
  },
  {
    from: path.join(
      ROOT,
      'node_modules',
      'xterm-addon-fit',
      'lib',
      'xterm-addon-fit.js'
    ),
    to: path.join(OUT, 'xterm-addon-fit.js'),
  },
];

fs.mkdirSync(OUT, { recursive: true });

let ok = 0;
for (const f of files) {
  try {
    fs.copyFileSync(f.from, f.to);
    ok++;
  } catch (err) {
    console.warn(
      '[copy-vendor] could not copy ' + f.from + ': ' + err.message
    );
  }
}
console.log(
  '[copy-vendor] copied ' + ok + '/' + files.length + ' files to public/vendor'
);
