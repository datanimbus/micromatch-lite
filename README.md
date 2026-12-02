# @datanimbus/micromatch-lite

The main `micromatch(list, patterns, options)` function of [micromatch](https://github.com/micromatch/micromatch) 4.0.8, copied unchanged (MIT, Copyright (c) 2014-present, Jon Schlinkert; see `LICENSE`).

```js
const micromatch = require('@datanimbus/micromatch-lite');

micromatch(['/api/a', '/api/b', '/ui'], ['/api/**', '!/api/b']);
// => ['/api/a']
```

## What is different from micromatch

- Only the main function is exported (and its alias `micromatch.match`). The helpers `isMatch`, `matcher`, `not`, `any`, `some`, `every`, `all`, `matchKeys`, `contains`, `capture`, `makeRe`, `scan`, `parse`, `braces`, `braceExpand` are **not** included.
- It depends only on [`picomatch`](https://github.com/micromatch/picomatch). It does **not** depend on [`braces`](https://github.com/micromatch/braces).

## Why it exists

micromatch loads `braces`, but the main `micromatch()` function never calls it; `braces` is used only by `micromatch.parse()`, `micromatch.braces()` and `micromatch.braceExpand()`. `braces` up to and including 3.0.3 is affected by CVE-2026-93687 (stack exhaustion on deeply nested brace patterns) and has no fixed release. This package lets a dependency that only calls `micromatch(list, patterns)` (for example `http-proxy-middleware` 2.x) run without `braces` in the installed tree.

Brace patterns such as `/{api,v1}/**` still work: they are handled by `picomatch`.

## Intended use

Point a dependency at it with an npm override (this keeps the real `micromatch` for everything else in the tree):

```json
"overrides": {
  "http-proxy-middleware": {
    "micromatch": "npm:@datanimbus/micromatch-lite@1.0.0"
  }
}
```

Do not use it as a general replacement for micromatch: code that calls any helper listed above will fail.

## Retiring it

Remove the override once `braces` (or `micromatch` with a patched `braces`) has a fixed release.

## Tests

`npm test` compares the results with fixtures recorded from micromatch 4.0.8 for positive, negated, mixed and brace patterns and for the `nonull`, `nullglob`, `failglob`, `unescape` and `dot` options.
