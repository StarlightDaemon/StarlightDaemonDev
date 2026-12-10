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
    return fs.readFileSync(fullPath, 'utf8');
}

function attribute(tag, name) {
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        if (match[1].toLowerCase() === name) return match[2] ?? match[3];
    }
    return null;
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
    requireCheck(/<title>[^<]+<\/title>/i.test(html), file + ': missing page title');

    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    const tokens = head.match(/<!--[\s\S]*?(?:-->|$)|<[a-z][^>]*>/gi) ?? [];
    const headTags = tokens.filter(token => !token.startsWith('<!--'));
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
            const value = attribute(tag, name);
            if (!value || value.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) continue;
            const clean = value.split(/[?#]/, 1)[0];
            if (!clean) continue;
            const target = path.resolve(root, clean.startsWith('/') ? clean.slice(1) : clean);
            const relative = path.relative(root, target);
            const safe = !relative.startsWith('..') && !path.isAbsolute(relative);
            requireCheck(safe, file + ': reference escapes site root: ' + value);
            if (safe) requireCheck(fs.existsSync(target), file + ': missing local asset ' + value);
        }
    }
}

const home = read('index.html');
requireCheck(/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(home), 'index.html: missing meta description');
requireCheck(/<meta\b[^>]*property=["']og:image["']/i.test(home), 'index.html: missing social image metadata');
requireCheck(/<link\b[^>]*rel=["']icon["']/i.test(home), 'index.html: missing favicon');
const homeLinks = home.match(/<link\b[^>]*>/gi) ?? [];
requireCheck(homeLinks.some(tag => attribute(tag, 'rel') === 'canonical' && attribute(tag, 'href') === origin + '/'),
    'index.html: missing canonical URL');

const notFound = read('404.html');
requireCheck(/<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex/i.test(notFound), '404.html: missing noindex');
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
