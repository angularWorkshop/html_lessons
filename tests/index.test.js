import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The file without HTML comments: the TODO notes must not count as markup.
const stripComments = (text) => text.replace(/<!--[\s\S]*?-->/g, '');

describe('Exercise 1.1 — First HTML Page', () => {
  let html, code, doc;

  beforeAll(() => {
    html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    code = stripComments(html);
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  it('starts with the HTML5 doctype before any tag', () => {
    expect(code.trim().toLowerCase().startsWith('<!doctype html>')).toBe(true);
  });

  it('writes the html, head and body tags explicitly and closes them', () => {
    for (const tag of ['html', 'head', 'body']) {
      expect(code, `<${tag}> is missing`).toMatch(new RegExp(`<${tag}[\\s>]`, 'i'));
      expect(code, `</${tag}> is missing`).toMatch(new RegExp(`</${tag}\\s*>`, 'i'));
    }
  });

  it('sets the page language on the html element', () => {
    const lang = doc.documentElement.getAttribute('lang') ?? '';
    expect(lang).toMatch(/^[a-z]{2,3}(-[a-z0-9]+)*$/i);
  });

  it('declares the UTF-8 encoding inside head', () => {
    const meta = doc.head.querySelector('meta[charset]');
    expect(meta).not.toBeNull();
    expect(meta.getAttribute('charset').trim().toUpperCase()).toBe('UTF-8');
  });

  it('declares the encoding before the title', () => {
    const items = [...doc.head.children];
    const charsetAt = items.findIndex((el) => el.matches('meta[charset]'));
    const titleAt = items.findIndex((el) => el.matches('title'));
    expect(charsetAt).toBeGreaterThanOrEqual(0);
    expect(titleAt).toBeGreaterThan(charsetAt);
  });

  it('fits the page to the phone screen with the viewport meta tag', () => {
    const meta = doc.head.querySelector('meta[name="viewport"]');
    expect(meta).not.toBeNull();
    const settings = Object.fromEntries(
      (meta.getAttribute('content') ?? '')
        .split(',')
        .map((pair) => pair.split('=').map((s) => s.trim().toLowerCase())),
    );
    expect(settings.width).toBe('device-width');
    expect(Number(settings['initial-scale'])).toBe(1);
  });

  it('gives the tab a non-empty title', () => {
    const title = doc.head.querySelector('title');
    expect(title).not.toBeNull();
    expect(title.textContent.trim().length).toBeGreaterThan(0);
  });

  it('shows exactly one h1 with text', () => {
    const h1s = doc.body.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent.trim().length).toBeGreaterThan(0);
  });

  it('shows at least two paragraphs with text', () => {
    const ps = [...doc.body.querySelectorAll('p')].filter((p) => p.textContent.trim().length > 0);
    expect(ps.length).toBeGreaterThanOrEqual(2);
  });

  it('keeps service tags in head and visible text in body', () => {
    expect(doc.head.querySelector('title')).not.toBeNull();
    expect(doc.body.querySelectorAll('title, meta').length).toBe(0);
    expect(doc.head.querySelectorAll('h1, p').length).toBe(0);
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
