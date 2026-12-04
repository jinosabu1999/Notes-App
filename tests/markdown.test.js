const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractFunction(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Could not find function ${name} in index.html`);
  let depth = 0;
  let inBody = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') {
      depth++;
      inBody = true;
    } else if (ch === '}') {
      depth--;
      if (inBody && depth === 0) {
        return source.slice(start, i + 1);
      }
    }
  }
  throw new Error(`Unclosed function ${name}`);
}

const context = vm.createContext({});
const clReMatch = html.match(/const CL_RE = [^;]+;/);
if (clReMatch) vm.runInContext(clReMatch[0], context);
const fnNames = ['escapeHtml', 'mdInline', 'renderMarkdownRich', 'linkifyHtml', 'highlightHtml'];
for (const name of fnNames) {
  vm.runInContext(extractFunction(html, name), context);
}

const { escapeHtml, renderMarkdownRich, linkifyHtml, highlightHtml } = context;

test('escapeHtml escapes angle brackets', () => {
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('renderMarkdownRich escapes HTML in headings and blockquotes (XSS prevention)', () => {
  const heading = renderMarkdownRich('# <img src=x onerror=alert(1)>');
  assert.ok(!heading.includes('<img'), 'Heading should not contain raw <img> tag');
  assert.ok(heading.includes('&lt;img src=x onerror=alert(1)&gt;'));

  const quote = renderMarkdownRich('> <svg onload=alert(1)>');
  assert.ok(!quote.includes('<svg'), 'Blockquote should not contain raw <svg> tag');
  assert.ok(quote.includes('&lt;svg onload=alert(1)&gt;'));
});

test('renderMarkdownRich formats headings, blockquotes, and horizontal rules', () => {
  const out = renderMarkdownRich('# Title\n> Quote\n---');
  assert.ok(out.includes('<div class="rp-h1">Title</div>'));
  assert.ok(out.includes('<div class="rp-quote">Quote</div>'));
  assert.ok(out.includes('<div class="rp-hr"></div>'));
});

test('linkifyHtml converts URLs to safe external links', () => {
  const out = linkifyHtml('Visit https://example.com and www.example.org');
  assert.ok(out.includes('<a href="https://example.com" target="_blank" rel="noopener noreferrer">https://example.com</a>'));
  assert.ok(out.includes('<a href="https://www.example.org" target="_blank" rel="noopener noreferrer">www.example.org</a>'));
});

test('highlightHtml wraps matching query text in <mark> without breaking HTML tags', () => {
  const out = highlightHtml('<span class="md-h1">Hello world</span>', 'world');
  assert.equal(out, '<span class="md-h1">Hello <mark>world</mark></span>');
});
