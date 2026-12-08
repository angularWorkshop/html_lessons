import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 5.1 — Anchor Navigation', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const SECTIONS = ['Introduction', 'HTML Basics', 'CSS Basics', 'JavaScript Basics', 'Resources'];
  const tocLinks = () => [...doc.body.querySelectorAll('nav ul li a')];
  const target = (a) => {
    const id = decodeURIComponent((a.getAttribute('href') ?? '').slice(1));
    return id ? doc.getElementById(id) : null;
  };
  const backLinks = () => [...doc.body.querySelectorAll('a')].filter((a) => text(a) === 'Back to top');

  it('lists the five sections in nav > ul > li > a, in page order', () => {
    expect(tocLinks().map(text)).toEqual(SECTIONS);
  });

  it('points every contents link at the h2 of its section', () => {
    const links = tocLinks();
    expect(links.length).toBe(5);
    for (const a of links) {
      expect(a.getAttribute('href'), text(a)).toMatch(/^#\S+$/);
      const h = target(a);
      expect(h?.tagName, text(a)).toBe('H2');
      expect(text(h)).toBe(text(a));
    }
  });

  it('gives every section heading a unique id without spaces', () => {
    const ids = [...doc.body.querySelectorAll('h2')].map((h) => h.getAttribute('id') ?? '');
    expect(ids.length).toBe(5);
    for (const id of ids) expect(id).toMatch(/^[^\s#]+$/);
    expect(new Set(ids).size).toBe(5);
  });

  it('leaves no in-page link pointing to a missing id', () => {
    const anchors = [...doc.body.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute('href') !== '#');
    expect(anchors.length).toBeGreaterThanOrEqual(5);
    const broken = anchors.filter((a) => !target(a)).map((a) => a.getAttribute('href'));
    expect(broken).toEqual([]);
  });

  it('ends every section with a "Back to top" link to the top of the page', () => {
    const links = backLinks();
    expect(links.length).toBe(5);
    for (const a of links) {
      const href = a.getAttribute('href');
      const top = href === '#' || href === '#top' || target(a) === doc.body.querySelector('h1');
      expect(top, href).toBe(true);
    }
    const headings = [...doc.body.querySelectorAll('h2')];
    const all = [...doc.body.querySelectorAll('*')];
    headings.forEach((h, i) => {
      const start = all.indexOf(h);
      const end = i + 1 < headings.length ? all.indexOf(headings[i + 1]) : all.length;
      const inside = links.filter((a) => all.indexOf(a) > start && all.indexOf(a) < end);
      expect(inside.length, text(h)).toBe(1);
    });
  });

  it('opens MDN Web Docs in a new tab', () => {
    const ext = doc.body.querySelector('a[href^="https://developer.mozilla.org"]');
    expect(ext).not.toBeNull();
    expect(text(ext)).toBe('MDN Web Docs');
    expect(ext.getAttribute('target')).toBe('_blank');
  });

  it('protects the opener page with rel="noopener"', () => {
    const ext = doc.body.querySelector('a[target="_blank"]');
    expect(ext).not.toBeNull();
    expect((ext.getAttribute('rel') ?? '').split(/\s+/)).toContain('noopener');
  });

  it('links the contact email with mailto:', () => {
    const link = doc.body.querySelector('a[href^="mailto:"]');
    expect(link?.getAttribute('href').trim()).toBe('mailto:contact@webguide.example.com');
  });

  it('links the phone with tel: and digits only', () => {
    const link = doc.body.querySelector('a[href^="tel:"]');
    expect(link).not.toBeNull();
    expect(link.getAttribute('href').trim()).toMatch(/^tel:\+?[\d-]+$/);
    expect(link.getAttribute('href').replace(/\D/g, '')).toBe('15559876543');
  });
});
