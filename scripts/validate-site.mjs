// Dependency-free checks for the existing GitHub Pages source tree.
// Static regression checks, not a browser or WCAG conformance audit.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://www.starlightdaemon.dev';
const errors = [];

function requireCheck(condition, message) {
    if (!condition) errors.push(message);
}

function read(relativePath) {
    const fullPath = path.join(root, relativePath);
    if (!fs.existsSync(fullPath)) {
        errors.push('Missing file: ' + relativePath);
        return '';
    }
    const text = fs.readFileSync(fullPath, 'utf8');
    return relativePath.endsWith('.html') ? text.replace(/<!--[\s\S]*?(?:-->|$)/g, '') : text;
}

function attribute(tag, name) {
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        if (match[1].toLowerCase() === name) return match[2] ?? match[3];
    }
    return null;
}

// This site's _config.yml uses a flat list of literal paths under exclude.
const exclusions = read('_config.yml').match(/^exclude:\s*\n((?:[ \t]+- .+\r?\n?)+)/m)?.[1];
requireCheck(exclusions, '_config.yml: expected a Pages exclude list');
const excluded = (exclusions ?? '').trim().split(/\r?\n/).filter(Boolean)
    .map(line => line.trim().slice(2).replace(/\/$/, ''));

function checkReference(file, value) {
    if (!value || value.startsWith('#')) return;
    if (file === '404.html' && !/^(?:\/|https?:\/\/|mailto:|tel:|data:)/i.test(value)) {
        errors.push(file + ': use a root-relative URL for nested error pages: ' + value);
        return;
    }
    let local;
    try {
        if (/(?:^|\/)\.\.(?:\/|$)/.test(decodeURIComponent(value.split(/[?#]/, 1)[0]))) {
            errors.push(file + ': reference escapes site root: ' + value);
            return;
        }
        const url = new URL(value, origin);
        if (url.origin !== origin) return;
        local = decodeURIComponent(url.pathname.slice(1)) || 'index.html';
    } catch {
        errors.push(file + ': invalid URL ' + value);
        return;
    }
    if (local.split('/').some(part => /^[._]/.test(part)) || /[\\:\0]/.test(local)
        || excluded.some(entry => local === entry || local.startsWith(entry + '/'))) {
        errors.push(file + ': path excluded from Pages: ' + value);
        return;
    }
    const target = path.resolve(root, local);
    const relative = path.relative(root, target);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
        errors.push(file + ': reference escapes site root: ' + value);
        return;
    }
    requireCheck(fs.statSync(target, { throwIfNoEntry: false })?.isFile(), file + ': missing local asset ' + value);
}

// Keep the existing security policy explicit so edits to any production page
// are reviewed when they change which resources a browser may load.
const requiredPolicy = [
    "default-src 'self'", "style-src 'self'", "script-src 'self'", "img-src 'self' data:",
    "connect-src 'none'", "object-src 'none'", "frame-src 'none'", "form-action 'none'", "base-uri 'none'",
].sort();

for (const file of ['index.html', '404.html', 'homelab.html']) {
    const html = read(file);
    // Read the attribute itself so xml:lang or data-lang can't stand in for lang.
    requireCheck(attribute(html.match(/<html\b[^>]*>/i)?.[0] ?? '', 'lang') === 'en', file + ': missing document language');
    requireCheck(html.match(/<title>([^<]*)<\/title>/i)?.[1].trim(), file + ': missing page title');

    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    const headTags = head.match(/<[a-z][^>]*>/gi) ?? [];
    const metas = headTags.filter(tag => /^<meta\b/i.test(tag));
    const refresh = metas.filter(tag => attribute(tag, 'http-equiv')?.toLowerCase() === 'refresh');
    if (file === 'homelab.html') {
        const destination = 'https://homelab.starlightdaemon.dev/';
        requireCheck(refresh.length === 1 && attribute(refresh[0], 'content') === '0; url=' + destination,
            file + ': unexpected redirect target');
        requireCheck(headTags.some(tag => /^<link\b/i.test(tag) && attribute(tag, 'rel') === 'canonical'
            && attribute(tag, 'href') === destination), file + ': incorrect redirect canonical');
        requireCheck((html.match(/<a\b[^>]*>/gi) ?? []).some(tag => attribute(tag, 'href') === destination),
            file + ': missing manual redirect link');
    } else {
        requireCheck(!refresh.length, file + ': unexpected refresh');
    }
    if (file !== 'index.html') {
        requireCheck(metas.some(tag => attribute(tag, 'name') === 'robots'
            && /(?:^|[\s,])noindex(?:$|[\s,])/i.test(attribute(tag, 'content'))), file + ': missing noindex');
    }
    const policyIndex = headTags.findIndex(tag => /^<meta\b/i.test(tag)
        && attribute(tag, 'http-equiv')?.toLowerCase() === 'content-security-policy');
    const policy = attribute(headTags[policyIndex] ?? '', 'content') ?? '';
    const directives = policy.split(';').map(value => value.trim().replace(/\s+/g, ' ')).filter(Boolean).sort();
    requireCheck(isDeepStrictEqual(directives, requiredPolicy), file + ': missing or changed content security policy');
    requireCheck(!headTags.slice(0, policyIndex).some(tag => /^<(?:script|link|style)\b/i.test(tag)),
        file + ': content security policy must precede page resources');

    if (file !== 'homelab.html') {
        requireCheck(/<main\b/i.test(html), file + ': missing main landmark');
        requireCheck(/<a\b[^>]*href=["']#main-content["']/i.test(html), file + ': missing skip link');
        requireCheck(/<[a-z][^>]*\sid=["']main-content["']/i.test(html), file + ': skip link target #main-content not found');
    }

    for (const img of html.match(/<img\b[^>]*>/gi) ?? []) {
        requireCheck(attribute(img, 'alt') !== null, file + ': image missing alt attribute');
    }

    // Check locally referenced assets without following external links.
    for (const tag of html.match(/<(?:a|img|link|script|source)\b[^>]*>/gi) ?? []) {
        for (const name of ['href', 'src']) {
            checkReference(file, attribute(tag, name));
        }
        // The portfolio uses comma-separated file URLs with optional width or density descriptors.
        const srcset = attribute(tag, 'srcset');
        if (srcset) {
            for (const candidate of srcset.split(',')) checkReference(file, candidate.trim().split(/\s+/)[0]);
        }
    }
}

const home = read('index.html');
const homeMeta = home.match(/<meta\b[^>]*>/gi) ?? [];
const homeLinks = home.match(/<link\b[^>]*>/gi) ?? [];
requireCheck(homeMeta.some(tag => attribute(tag, 'name') === 'description' && attribute(tag, 'content')?.trim()),
    'index.html: missing meta description');
for (const [key, name] of [['property', 'og:image'], ['name', 'twitter:image']]) {
    const image = homeMeta.find(tag => attribute(tag, key) === name);
    const content = attribute(image ?? '', 'content');
    requireCheck(content?.startsWith(origin + '/'), 'index.html: expected same-site URL for ' + name);
    checkReference('index.html', content);
}
requireCheck(homeLinks.some(tag => attribute(tag, 'rel') === 'icon' && attribute(tag, 'href')),
    'index.html: missing favicon');
requireCheck(homeLinks.some(tag => attribute(tag, 'rel') === 'canonical' && attribute(tag, 'href') === origin + '/'),
    'index.html: missing canonical URL');

const notFound = read('404.html');
requireCheck(/href=["']\/["']/.test(notFound), '404.html: missing home recovery link');

requireCheck(read('CNAME').trim() === 'www.starlightdaemon.dev', 'CNAME: unexpected custom domain');
requireCheck(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'), 'robots.txt: incorrect sitemap declaration');
requireCheck(read('sitemap.xml').includes('<loc>' + origin + '/</loc>'), 'sitemap.xml: missing canonical homepage');

if (errors.length) {
    console.error('Portfolio site checks failed (' + errors.length + '):');
    for (const error of errors) console.error('  - ' + error);
    process.exitCode = 1;
} else {
    console.log('Portfolio site static checks passed.');
}
