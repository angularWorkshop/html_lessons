import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const PAGES = ['index.html', 'projects.html', 'contacts.html'];

function load(file) {
  const html = readFileSync(resolve(process.cwd(), file), 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

const navHrefs = (doc) => [...doc.querySelectorAll('header nav ul li a')].map((a) => a.getAttribute('href'));

describe('Exercise 14.1 — HTML Portfolio', () => {
  it('every page has header, main and footer', () => {
    for (const file of PAGES) {
      const doc = load(file);
      expect(doc.querySelector('body > header'), file).not.toBeNull();
      expect(doc.querySelector('body > main'), file).not.toBeNull();
      expect(doc.querySelector('body > footer'), file).not.toBeNull();
    }
  });

  it('every page starts with a skip link that leads to main', () => {
    for (const file of PAGES) {
      const doc = load(file);
      const first = doc.querySelector('a');
      expect(first, file).not.toBeNull();
      expect(first.getAttribute('href'), file).toBe('#main');
      expect(first.textContent.trim().length, file).toBeGreaterThan(0);
      expect(doc.querySelector('main#main'), file).not.toBeNull();
    }
  });

  it('header has the name as h1 and a nav list with links to all three pages', () => {
    for (const file of PAGES) {
      const doc = load(file);
      expect(doc.querySelector('header h1')?.textContent.trim(), file).toBe('Anna Smith');
      expect(doc.querySelector('header nav[aria-label]')?.getAttribute('aria-label').trim().length, file).toBeGreaterThan(0);
      expect(navHrefs(doc), file).toEqual(PAGES);
    }
  });

  it('navigation is the same on all three pages', () => {
    const texts = PAGES.map((file) => [...load(file).querySelectorAll('header nav a')].map((a) => a.textContent.trim()).join('|'));
    expect(texts[0]).not.toBe('');
    expect(texts[1]).toBe(texts[0]);
    expect(texts[2]).toBe(texts[0]);
  });

  it('only the link to the current page has aria-current="page"', () => {
    for (const file of PAGES) {
      const current = [...load(file).querySelectorAll('[aria-current]')];
      expect(current.length, file).toBe(1);
      expect(current[0].getAttribute('aria-current'), file).toBe('page');
      expect(current[0].getAttribute('href'), file).toBe(file);
    }
  });

  it('every footer has a mailto link', () => {
    for (const file of PAGES) {
      const link = load(file).querySelector('footer a[href^="mailto:"]');
      expect(link, file).not.toBeNull();
      expect(link.getAttribute('href').length, file).toBeGreaterThan('mailto:'.length);
    }
  });

  it('home page has a photo with alt, size and caption inside figure', () => {
    const doc = load('index.html');
    const img = doc.querySelector('main section figure img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(0);
    expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(img.getAttribute('height'))).toBeGreaterThan(0);
    expect(img.closest('figure').querySelector('figcaption')?.textContent.trim().length).toBeGreaterThan(0);
  });

  it('home page has two sections with h2, one of them a list of at least 5 skills', () => {
    const doc = load('index.html');
    const sections = [...doc.querySelectorAll('main > section')];
    expect(sections.length).toBeGreaterThanOrEqual(2);
    for (const s of sections) expect(s.querySelector('h2')?.textContent.trim().length).toBeGreaterThan(0);
    const lists = sections.map((s) => s.querySelectorAll('ul > li').length);
    expect(Math.max(...lists)).toBeGreaterThanOrEqual(5);
  });

  it('projects page has at least 3 article cards with h3, lazy image, text and link', () => {
    const articles = [...load('projects.html').querySelectorAll('main article')];
    expect(articles.length).toBeGreaterThanOrEqual(3);
    for (const a of articles) {
      expect(a.querySelector('h3')?.textContent.trim().length).toBeGreaterThan(0);
      const img = a.querySelector('figure img');
      expect(img?.getAttribute('alt')?.trim().length).toBeGreaterThan(0);
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(a.querySelector('figure figcaption')).not.toBeNull();
      expect(a.querySelector('p')?.textContent.trim().length).toBeGreaterThan(0);
      expect(a.querySelector('a[href]')).not.toBeNull();
    }
  });

  it('contact form fields sit in a fieldset with legend and each has its label', () => {
    const doc = load('contacts.html');
    const form = doc.querySelector('main form');
    expect(form).not.toBeNull();
    expect(form.querySelector('fieldset > legend')?.textContent.trim().length).toBeGreaterThan(0);
    const fields = [...form.querySelectorAll('input, textarea')];
    expect(fields.length).toBeGreaterThanOrEqual(4);
    for (const f of fields) {
      const id = f.getAttribute('id');
      expect(id, f.outerHTML).toBeTruthy();
      expect(form.querySelector(`label[for="${id}"]`), id).not.toBeNull();
      expect(f.getAttribute('name'), id).toBeTruthy();
      expect(f.hasAttribute('required'), id).toBe(true);
    }
  });

  it('contact form checks email and message length and has a submit button', () => {
    const form = load('contacts.html').querySelector('main form');
    expect(form?.querySelector('input[type="email"]')).not.toBeNull();
    expect(Number(form.querySelector('textarea')?.getAttribute('minlength'))).toBe(20);
    expect(form.querySelector('button[type="submit"]')).not.toBeNull();
  });

  it('contacts page lists mailto, tel and an external link that opens in a new tab', () => {
    const doc = load('contacts.html');
    const links = [...doc.querySelectorAll('main section ul li a')];
    expect(links.some((a) => a.getAttribute('href').startsWith('mailto:'))).toBe(true);
    expect(links.some((a) => a.getAttribute('href').startsWith('tel:'))).toBe(true);
    const external = links.filter((a) => a.getAttribute('href').startsWith('https://'));
    expect(external.length).toBeGreaterThanOrEqual(1);
    for (const a of external) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel') ?? '').toContain('noopener');
    }
  });
});
