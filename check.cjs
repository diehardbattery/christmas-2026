'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = __dirname;
const pages = [
  'index.html',
  'snow-bells-light/index.html',
  'the-night-ferry/index.html',
  'solstice-orrery/index.html'
];

// 1. Check all pages exist, are UTF-8 (no UTF-16 BOM), and have valid inline scripts
for (const rel of pages) {
  const full = path.join(root, rel);
  assert.ok(fs.existsSync(full), `Missing ${rel}`);
  const buf = fs.readFileSync(full);
  assert.ok(buf.length > 500, `${rel} looks unexpectedly small (${buf.length} bytes)`);
  assert.ok(!(buf[0] === 0xff && buf[1] === 0xfe), `${rel} has UTF-16LE BOM`);
  const html = buf.toString('utf8');
  assert.ok(/<!doctype html>/i.test(html), `${rel} missing <!DOCTYPE html>`);

  const scriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  let count = 0;
  while ((m = scriptRegex.exec(html)) !== null) {
    new Function(m[1]);
    count++;
  }
  assert.ok(count >= 1, `${rel} expected at least one inline <script>`);

  // Privacy check: no local Windows paths, usernames, private hosts, or PTO repos
  const bad = html.match(/C:\\Users|C:\/Users|personal-tech-ops|pto-canon|dhrdbttry|claude\.ai|192\.168\./gi);
  assert.ok(!bad, `${rel} contains private string(s): ${bad}`);
}

// 2. Check gallery links resolve to real subdirectories with index.html
const galleryHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const dir of ['snow-bells-light', 'the-night-ferry', 'solstice-orrery']) {
  assert.ok(galleryHtml.includes(`href="./${dir}/"`), `Gallery missing link to ./${dir}/`);
  assert.ok(fs.existsSync(path.join(root, dir, 'index.html')), `Missing ${dir}/index.html`);
}

assert.ok(fs.existsSync(path.join(root, '.nojekyll')), 'Missing .nojekyll');

console.log('RESULT PASS — all 4 pages valid UTF-8 HTML/JS, gallery links verified, privacy scan clean.');
