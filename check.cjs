'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = __dirname;
const indexPath = path.join(root, 'index.html');
const buf = fs.readFileSync(indexPath);
assert.ok(!(buf[0] === 0xff && buf[1] === 0xfe), 'index.html has UTF-16LE BOM');
const html = buf.toString('utf8');

assert.ok(/<!doctype html>/i.test(html), 'index.html missing <!DOCTYPE html>');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
assert.ok(scriptMatch, 'index.html missing inline script');
new Function(scriptMatch[1]);

const expectedLinks = [
  'https://claude.ai/artifact/P11SMrK2MvP36g8GncLQSt',
  'https://claude.ai/artifact/2Q6Fcgfe9ftZ1LdjT8HYMi',
  'https://claude.ai/artifact/YboLrtTWS1CNhGegjFoyWc',
  'https://the-night-ferry.minimatch65.chatgpt.site/',
  'https://diehardbattery.github.io/the-moons-night-off/',
  'https://diehardbattery.github.io/solstice-orrery/'
];

for (const url of expectedLinks) {
  assert.ok(html.includes(`href="${url}"`), `Missing expected link: ${url}`);
}

const bad = html.match(/C:\\Users|C:\/Users|personal-tech-ops|pto-canon|dhrdbttry|192\.168\./gi);
assert.ok(!bad, `index.html contains private string(s): ${bad}`);
assert.ok(fs.existsSync(path.join(root, '.nojekyll')), 'Missing .nojekyll');

console.log('RESULT PASS — hub index.html valid UTF-8 HTML/JS, all 6 canonical links verified, privacy scan clean.');
