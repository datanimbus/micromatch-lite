'use strict';
// Compares micromatch-lite with fixtures recorded from micromatch 4.0.8 (test/golden.json: list, patterns, options -> result or error message).
// Every fixture sets options.windows explicitly: without it picomatch treats backslashes in input paths differently on Windows and on
// Linux/macOS, so a fixture recorded on one system would fail on another.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const micromatch = require('..');
const golden = require('./golden.json');

const runFixtures = () => {
	for (const g of golden) {
		let actual;
		try {
			actual = { ok: true, v: micromatch(g.list, g.patterns, g.options) };
		} catch (e) {
			actual = { ok: false, err: String(e.message).slice(0, 120) };
		}
		assert.deepStrictEqual(actual, g.expected, JSON.stringify({ patterns: g.patterns, options: g.options }));
	}
};

test('matches the results recorded from micromatch 4.0.8', () => {
	assert.ok(golden.length > 50, 'fixtures are present');
	runFixtures();
});

test('every fixture sets the windows option, so results do not depend on the machine', () => {
	for (const g of golden) assert.strictEqual(typeof g.options.windows, 'boolean', JSON.stringify(g.patterns));
});

test('the fixtures pass whatever platform picomatch believes it runs on', () => {
	// picomatch reads navigator.platform (Node 21+) or process.platform at call time
	const processDesc = Object.getOwnPropertyDescriptor(process, 'platform');
	const nav = typeof navigator !== 'undefined' ? navigator : null;
	const navDesc = nav ? Object.getOwnPropertyDescriptor(nav, 'platform') : undefined;
	try {
		for (const platform of ['win32', 'linux', 'darwin']) {
			Object.defineProperty(process, 'platform', { value: platform, configurable: true });
			if (nav) Object.defineProperty(nav, 'platform', { value: platform, configurable: true });
			runFixtures();
		}
	} finally {
		Object.defineProperty(process, 'platform', processDesc);
		if (nav) { if (navDesc) Object.defineProperty(nav, 'platform', navDesc); else delete nav.platform; }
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
