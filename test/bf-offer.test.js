'use strict';

var assert = require('assert');
var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function walk(dir, acc) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name === '.git' || name === 'node_modules') return;
    var p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(html|js|css|txt|xml|md)$/i.test(name)) acc.push(p);
  });
  return acc;
}

var files = walk(root, []);
var forbidden = [
  /Black Friday/i,
  /blackfriday/i,
  /BF2026/,
  /bf2026/i,
  /bf-offer/,
  /nitivaBlackFriday/,
  /data-bf(?:-hide|-spots)?(?![\w-])/
];

files.forEach(function (p) {
  var rel = path.relative(root, p);
  if (rel === 'test/bf-offer.test.js') return;
  var text = fs.readFileSync(p, 'utf8');
  forbidden.forEach(function (re) {
    assert.ok(!re.test(text), rel + ' still contains ' + re);
  });
});

var index = read('index.html');
assert.ok(index.indexOf('4&nbsp;900') !== -1, 'homepage keeps 4 900 Kč');
assert.ok(index.indexOf('1&nbsp;490') !== -1, 'homepage keeps 1 490 Kč');
assert.ok(index.indexOf('2&nbsp;450') === -1 && index.indexOf('2 450') === -1, 'homepage has no sale price');

var ponuka = read('ponuka/index.html');
assert.ok(ponuka.indexOf('4&nbsp;900') !== -1, 'ponuka keeps 4 900 Kč');
assert.ok(ponuka.indexOf('1&nbsp;490') !== -1, 'ponuka keeps 1 490 Kč');
assert.ok(ponuka.indexOf('2&nbsp;450') === -1 && ponuka.indexOf('2 450') === -1, 'ponuka has no sale price');

var sk = read('sk/index.html');
assert.ok(sk.indexOf('195') !== -1, 'sk keeps 195 €');
assert.ok(/60\s*€/.test(sk), 'sk keeps 60 €');
assert.ok(!/97\s*&nbsp;€/.test(sk) && !/97\s*€/.test(sk), 'sk has no 97 € sale price');

var objednat = read('objednat/index.html');
assert.ok(objednat.indexOf('MCGKTSP2LCCA8') !== -1, 'regular 2 450 Kč PayPal button stays');
assert.ok(objednat.replace(/&nbsp;|\u00a0/g, ' ').indexOf('Zaplatit zálohu 2 450 Kč') !== -1, 'regular deposit button label stays');
assert.ok(objednat.indexOf('Balíček První dotaz') !== -1, 'regular package stays');

var llms = read('llms.txt') + read('llms-full.txt');
assert.ok(llms.indexOf('2 450') === -1 && llms.indexOf('2450') === -1 && llms.indexOf('BF2026') === -1, 'llms files must not contain the sale');

console.log('black friday removal tests ok');
