const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

// The scripts find their elements by id, class and data attribute. These checks
// keep index.html, the stylesheets and the scripts agreeing on those names.
const root = join(__dirname, '..');
const read = file => readFileSync(join(root, file), 'utf8');
const home = read('index.html');
const styles = read('styles.css');

function attribute(tag, name) {
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        if (match[1].toLowerCase() === name) return match[2] ?? match[3];
    }
    return null;
}

const hasClass = (tag, name) => (attribute(tag, 'class') ?? '').split(/\s+/).includes(name);
const startTags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const byId = id => startTags(home, '[a-z]+').find(tag => attribute(tag, 'id') === id);

test('index.html loads both page scripts, deferred', () => {
    for (const script of ['script.js', 'js/theme-toggle.js']) {
        const tag = startTags(home, 'script').find(tag => attribute(tag, 'src')?.split('?')[0] === script);
        assert.ok(tag, `missing <script> for ${script}`);
        assert.match(tag, /\sdefer(?=[\s>=])/, `${script} should load with defer`);
    }
});

test('settings button starts hidden and controls the settings panel', () => {
    const button = byId('toggleTheme');
    assert.ok(button, 'missing #toggleTheme');
    assert.match(button, /\shidden(?=[\s>=])/, '#toggleTheme must start hidden until the script reveals it');
    assert.equal(attribute(button, 'aria-controls'), 'themePanel');
    assert.equal(attribute(button, 'aria-expanded'), 'false');
    assert.ok(byId('themePanel'), 'missing #themePanel');
});

test('every theme button has a matching theme in styles.css', () => {
    const themes = startTags(home, 'button').filter(tag => hasClass(tag, 'theme-option'))
        .map(tag => attribute(tag, 'data-theme'));
    assert.ok(themes.includes('p1-matrix'), 'default theme p1-matrix has no button');
    for (const theme of themes) {
        assert.ok(styles.includes(`body[data-theme="${theme}"]`), `no body[data-theme="${theme}"] rule`);
    }
});

test('every font button sits in .font-options and has a matching font rule', () => {
    const group = home.match(/<div\b[^>]*class="[^"]*\bfont-options\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    assert.ok(group, 'missing .font-options group');
    const fonts = startTags(group[1], 'button').filter(tag => hasClass(tag, 'theme-btn'))
        .map(tag => attribute(tag, 'data-font'));
    assert.ok(fonts.includes('ibm'), 'default font ibm has no button');
    for (const font of fonts) {
        assert.ok(styles.includes(`[data-font="${font}"]`), `no [data-font="${font}"] rule`);
    }
});

test('script.js updates the footer copyright year and leaves the rest alone', () => {
    assert.match(home, /<footer\b[^>]*class="footer"[^>]*>\s*<p>&copy; \d{4} /, 'footer copyright line not found');
    const TEXT_NODE = 3;
    const text = { nodeType: TEXT_NODE, textContent: '© 2020 StarlightDaemon. Built with ♥ and hosted on ' };
    const link = { nodeType: 1, textContent: '© 1999 elsewhere' };
    const listeners = {};
    const document = {
        addEventListener: (name, handler) => { listeners[name] = handler; },
        querySelector: selector => selector === '.footer p' ? { childNodes: [text, link] } : null,
    };
    runInNewContext(read('script.js'), { document, Node: { TEXT_NODE }, Date });
    listeners.DOMContentLoaded();
    assert.equal(text.textContent, `© ${new Date().getFullYear()} StarlightDaemon. Built with ♥ and hosted on `);
    assert.equal(link.textContent, '© 1999 elsewhere');
});
