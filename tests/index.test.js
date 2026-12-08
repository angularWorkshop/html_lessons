import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 3.1 — Article with Quotes', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const texts = (selector) => [...doc.body.querySelectorAll(selector)].map(text);
  const wraps = (selector, words) => texts(selector).includes(words);

  it('shows the article title as the only h1', () => {
    expect(texts('h1')).toEqual(['The Rise of the World Wide Web']);
  });

  it('marks the three sections with h2 in order', () => {
    expect(texts('h2')).toEqual(['The Beginning', 'How It Works', 'Impact on Society']);
  });

  it('nests the subsection h3 under an h2 without skipping a level', () => {
    expect(texts('h3')).toEqual(['The First Proposal']);
    const headings = [...doc.body.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    headings.forEach((h, i) => {
      if (i === 0) return;
      const level = Number(h.tagName[1]);
      const prev = Number(headings[i - 1].tagName[1]);
      expect(level, `${h.tagName} after ${headings[i - 1].tagName}`).toBeLessThanOrEqual(prev + 1);
    });
    const h3 = doc.body.querySelector('h3');
    expect(headings[headings.indexOf(h3) - 1].tagName).toBe('H2');
  });

  it('puts the quote in a paragraph inside blockquote', () => {
    const p = doc.body.querySelector('blockquote > p');
    expect(p).not.toBeNull();
    expect(text(p)).toContain('This proposal concerns the management of general information');
  });

  it('names the quote source with cite inside or right after blockquote', () => {
    const quote = doc.body.querySelector('blockquote');
    expect(quote).not.toBeNull();
    const cite = quote.querySelector('cite') ?? (quote.nextElementSibling?.matches('cite') ? quote.nextElementSibling : quote.nextElementSibling?.querySelector('cite'));
    expect(cite).toBeTruthy();
    expect(text(cite)).toContain('Tim Berners-Lee');
  });

  it('expands WWW with abbr and its title', () => {
    const abbr = [...doc.body.querySelectorAll('abbr[title]')].find((el) => text(el) === 'WWW');
    expect(abbr).toBeTruthy();
    expect(abbr.getAttribute('title').trim()).toBe('World Wide Web');
  });

  it('expands HTML with abbr and its title', () => {
    const abbr = [...doc.body.querySelectorAll('abbr[title]')].find((el) => text(el) === 'HTML');
    expect(abbr).toBeTruthy();
    expect(abbr.getAttribute('title').trim()).toBe('HyperText Markup Language');
  });

  it('marks the important phrases with strong', () => {
    expect(wraps('p strong', 'Tim Berners-Lee')).toBe(true);
    expect(wraps('p strong', 'democratized access to information')).toBe(true);
  });

  it('stresses words with em and highlights the key term with mark', () => {
    expect(wraps('p em', 'information management')).toBe(true);
    expect(wraps('p em', 'billions')).toBe(true);
    expect(wraps('p mark', 'hyperlinks')).toBe(true);
  });

  it('shows the code sample as text in pre > code', () => {
    const code = doc.body.querySelector('pre > code');
    expect(code).not.toBeNull();
    expect(code.textContent).toContain('<a href="https://example.com">Visit Example</a>');
    expect(code.querySelector('a')).toBeNull();
  });

  it('leaves no loose text directly in body', () => {
    expect(doc.body.querySelectorAll('p').length).toBeGreaterThanOrEqual(3);
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
