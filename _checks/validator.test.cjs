const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { after, test } = require('node:test');

// Exercise the actual CLI against a disposable copy of the public inputs.
const root = join(__dirname, '..');
const fixture = mkdtempSync(join(tmpdir(), 'portfolio-validator-'));
after(() => rmSync(fixture, { recursive: true, force: true }));
for (const item of ['index.html', '404.html', 'homelab.html', 'assets', 'css', 'js', 'styles.css',
    'script.js', 'scripts/validate-site.mjs', 'CNAME', 'robots.txt', 'sitemap.xml', '_config.yml', 'README.md']) {
    cpSync(join(root, item), join(fixture, item), { recursive: true });
}

function checkEdit(page, before, after, diagnostic) {
    const file = join(fixture, page);
    const original = readFileSync(file, 'utf8');
    const changed = original.replace(before, after);
    assert.notEqual(changed, original, 'fixture must exercise the edit');
    writeFileSync(file, changed);
    try {
        const result = spawnSync(process.execPath, ['scripts/validate-site.mjs'], { cwd: fixture, encoding: 'utf8' });
        assert.ifError(result.error);
        assert.equal(result.status, diagnostic ? 1 : 0, result.stderr);
        if (diagnostic) assert.match(result.stderr, diagnostic);
    } finally {
        writeFileSync(file, original);
    }
}

test('nested 404 pages need root-relative resources, including srcset', () => {
    checkEdit('404.html', 'srcset="/assets/', 'srcset="assets/', /root-relative URL/);
    checkEdit('404.html', 'href="/styles.css', 'href="styles.css', /root-relative URL/);
});

test('existing files excluded by Pages cannot serve as link targets', () => {
    checkEdit('index.html', '</main>', '<a href="README.md">Read</a></main>', /excluded from Pages/);
    checkEdit('index.html', '</main>', '<a href="scripts/validate-site.mjs">Read</a></main>', /excluded from Pages/);
});

test('social preview URLs resolve on disk', () => {
    checkEdit('index.html', 'assets/social-preview.png', 'assets/missing.png', /missing local asset/);
});

test('each image candidate is checked independently', () => {
    checkEdit('index.html', 'thinker-logo.webp', 'thinker-logo.webp 1x, assets/thinker-logo.png 2x');
    checkEdit('index.html', 'thinker-logo.webp', 'thinker-logo.webp 1x, missing.webp 2x', /missing local asset/);
});

test('comments and blank titles cannot satisfy required markup', () => {
    checkEdit('index.html', /<title>.*?<\/title>/, '<!--$&--><title> </title>', /missing page title/);
    checkEdit('404.html', /<meta name="robots"[^>]*>/, '<!--$&-->', /missing noindex/);
});

test('the homelab redirect, canonical link and manual fallback must agree', () => {
    for (const [prefix, error] of [['url=', /redirect target/], ['canonical" href="', /redirect canonical/],
        ['<a href="', /manual redirect link/]]) {
        checkEdit('homelab.html', prefix + 'https:', prefix + 'http:', error);
    }
});

test('the homepage cannot acquire an automatic redirect', () => {
    checkEdit('index.html', '</head>', '<meta http-equiv="refresh" content="0; url=/"></head>', /unexpected refresh/);
});
