'use strict';
// Compares micromatch-lite with fixtures recorded from micromatch 4.0.8 (test/golden.json: list, patterns, options -> result or error message).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const micromatch = require('..');
const golden = require('./golden.json');

test('matches the results recorded from micromatch 4.0.8', () => {
	assert.ok(golden.length > 50, 'fixtures are present');
	for (const g of golden) {
		let actual;
		try {
			actual = { ok: true, v: micromatch(g.list, g.patterns, g.options === null ? undefined : g.options) };
		} catch (e) {
			actual = { ok: false, err: String(e.message).slice(0, 120) };
		}
		assert.deepStrictEqual(actual, g.expected, JSON.stringify({ patterns: g.patterns, options: g.options }));
	}
});

test('plain paths, globs, braces and negation', () => {
	const list = ['/api/a', '/api/b', '/dms', '/dms/files/x.pdf', '/ui'];
	assert.deepStrictEqual(micromatch(list, '/dms'), ['/dms']);
	assert.deepStrictEqual(micromatch(list, '/api/**'), ['/api/a', '/api/b']);
	assert.deepStrictEqual(micromatch(list, '/{api,dms}/**'), ['/api/a', '/api/b', '/dms', '/dms/files/x.pdf']);
	assert.deepStrictEqual(micromatch(list, ['/api/**', '!/api/b']), ['/api/a']);
	assert.deepStrictEqual(micromatch(list, '/nothing/**'), []);
});

test('the main function is also available as .match', () => {
	assert.strictEqual(micromatch.match, micromatch);
});

test('does not depend on braces', () => {
	const pkg = require('../package.json');
	assert.deepStrictEqual(Object.keys(pkg.dependencies), ['picomatch']);
	const source = fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8');
	assert.ok(!/require\(['"]braces['"]\)/.test(source));
});

test('failglob, nonull and nullglob behave as in micromatch', () => {
	assert.throws(() => micromatch(['/a'], '/b', { failglob: true }), /No matches found for "\/b"/);
	assert.deepStrictEqual(micromatch(['/a'], '/b', { nonull: true }), ['/b']);
	assert.deepStrictEqual(micromatch(['/a'], '/b', { nullglob: true }), ['/b']);
});
