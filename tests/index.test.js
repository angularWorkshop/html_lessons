import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 5.2 — Navigation Menu', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const kids = (el, tag) => [...(el?.children ?? [])].filter((c) => c.tagName === tag);
  const items = () => kids(kids(doc.body.querySelector('nav'), 'UL')[0], 'LI');
  const links = () => items().map((li) => kids(li, 'A')[0]).filter(Boolean);

  it('builds the menu as nav > ul > li > a with five links in order', () => {
    expect(links().map(text)).toEqual(['Home', 'About', 'Projects', 'Blog', 'Contact']);
  });

  it('keeps exactly one link and no loose text in every li', () => {
    const lis = items();
    expect(lis.length).toBe(5);
    for (const li of lis) {
      expect(li.querySelectorAll('a').length, text(li)).toBe(1);
      expect(text(li)).toBe(text(li.querySelector('a')));
    }
  });

  it('gives every link its own page address in href', () => {
    const hrefs = links().map((a) => (a.getAttribute('href') ?? '').trim());
    expect(hrefs.length).toBe(5);
    for (const href of hrefs) expect(href).toMatch(/^[^#\s]\S*$/);
    expect(new Set(hrefs).size).toBe(5);
  });

  it('marks exactly one element on the page with aria-current="page"', () => {
    expect(doc.querySelectorAll('[aria-current="page"]').length).toBe(1);
  });

  it('marks the Home link as the current page', () => {
    const current = doc.querySelector('[aria-current="page"]');
    expect(current?.tagName).toBe('A');
    expect(text(current)).toBe('Home');
  });

  it('names the menu for screen readers with aria-label', () => {
    const nav = doc.body.querySelector('nav');
    expect(nav).not.toBeNull();
    expect((nav.getAttribute('aria-label') ?? '').trim().length).toBeGreaterThan(0);
  });

  it('replaces the plain div with nav placed before main', () => {
    expect(doc.body.querySelectorAll('div').length).toBe(0);
    expect(doc.body.querySelector('nav')?.nextElementSibling?.tagName).toBe('MAIN');
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
