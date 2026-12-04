// Run with: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const { escapeHtml, safeUrl } = require('../sanitize.js');

test('escapeHtml neutralises an image onerror payload', () => {
    const out = escapeHtml('<img src=x onerror=alert(1)>');
    assert.equal(out, '&lt;img src=x onerror=alert(1)&gt;');
    assert.ok(!out.includes('<'));
});

test('escapeHtml escapes quotes so a title cannot leave an attribute', () => {
    const out = escapeHtml('" onmouseover="alert(1)" x=\'');
    assert.ok(!out.includes('"'));
    assert.ok(!out.includes("'"));
    assert.equal(out, '&quot; onmouseover=&quot;alert(1)&quot; x=&#39;');
});

test('escapeHtml escapes the ampersand first and only once', () => {
    assert.equal(escapeHtml('a & b &amp; c'), 'a &amp; b &amp;amp; c');
});

test('escapeHtml turns null and undefined into an empty string and numbers into text', () => {
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(42), '42');
});

test('safeUrl rejects javascript: and other non-http schemes', () => {
    for (const bad of [
        'javascript:alert(1)',
        'JavaScript:alert(1)',
        '  javascript:alert(1)',
        'java\tscript:alert(1)',
        'java\nscript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'vbscript:msgbox(1)',
        'file:///etc/passwd',
    ]) {
        assert.equal(safeUrl(bad), '#', bad);
    }
});

test('safeUrl keeps http(s) and relative URLs', () => {
    assert.equal(safeUrl('https://www.youtube.com/watch?v=abc'), 'https://www.youtube.com/watch?v=abc');
    assert.equal(safeUrl('http://example.org/a b'), 'http://example.org/a%20b');
    assert.equal(safeUrl('/audiolibro/x/'), '/audiolibro/x/');
    assert.equal(safeUrl('page.html?q=1'), 'page.html?q=1');
    assert.equal(safeUrl('//cdn.example.org/a.mp3'), '//cdn.example.org/a.mp3');
});

test('safeUrl returns # for empty input', () => {
    assert.equal(safeUrl(''), '#');
    assert.equal(safeUrl(null), '#');
    assert.equal(safeUrl(undefined), '#');
});
