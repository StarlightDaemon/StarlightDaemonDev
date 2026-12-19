const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const { dirname, join, relative, resolve, sep } = require('node:path');
const { test } = require('node:test');

const root = resolve(__dirname, '..');
const pages = ['index.html', '404.html', 'homelab.html'];

function localFile(reference, from) {
    const clean = reference.split(/[?#]/)[0];
    if (!clean || /^(?:[a-z]+:|\/\/)/i.test(clean)) return null;
    return resolve(clean.startsWith('/') ? root : dirname(from), `.${clean.startsWith('/') ? '' : '/'}${clean}`);
}

function assertExactFile(file) {
    const path = relative(root, file);
    assert.ok(!path.startsWith('..'), `Reference escapes site root: ${file}`);
    let directory = root;
    for (const part of path.split(sep)) {
        assert.ok(readdirSync(directory).includes(part), `Missing or wrong-case asset: ${path}`);
        directory = join(directory, part);
    }
    assert.ok(statSync(file).isFile(), `Expected file: ${path}`);
}

for (const page of pages) {
    const file = join(root, page);
    const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?(?:-->|$)/g, '');
    test(`${page}: local assets and links resolve with exact filename case`, () => {
        for (const [, name, , value] of html.matchAll(/\s(src|href|srcset)\s*=\s*(["'])(.*?)\2/gi)) {
            const references = name.toLowerCase() === 'srcset'
                ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
            for (const reference of references) {
                const target = localFile(reference, file);
                if (target) assertExactFile(target === root ? join(root, 'index.html') : target);
            }
        }
    });
    test(`${page}: stylesheet integrity matches the actual bytes`, () => {
        const fonts = join(root, 'css', 'fonts.css');
        let fontLinks = 0;
        for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
            const attributes = Object.fromEntries(Array.from(
                tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g),
                match => [match[1].toLowerCase(), match[2] ?? match[3]],
            ));
            if (!attributes.rel?.toLowerCase().split(/\s+/).includes('stylesheet')) continue;
            const target = localFile(attributes.href, file);
            if (target === fonts) fontLinks++;
            if (target !== fonts && !attributes.integrity) continue;
            assertExactFile(target);
            const hash = createHash('sha384').update(readFileSync(target)).digest('base64');
            assert.equal(attributes.integrity, `sha384-${hash}`, `${page}: missing or stale integrity for ${attributes.href}`);
        }
        if (page !== 'homelab.html') assert.ok(fontLinks, `${page}: missing font stylesheet`);
    });
}

for (const stylesheet of ['styles.css', 'css/theme-toggle.css', 'css/fonts.css']) {
    test(`${stylesheet}: local resources resolve with exact filename case`, () => {
        const file = join(root, stylesheet);
        for (const match of readFileSync(file, 'utf8').matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) {
            const target = localFile(match[1], file);
            if (target) assertExactFile(target);
        }
    });
}
