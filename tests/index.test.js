import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>: getComputedStyle gives the result of the cascade.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  // Other <link> tags (the Google Font) are dropped: the checks run without network.
  const page = html.replace(/<link(?![^>]*styles\.css)[^>]*>/g, '');
  document.write(page.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
const rules = () => [...document.querySelector('style').sheet.cssRules].filter((r) => r.style);

describe('Exercise 17.1 — Article Typography', () => {
  beforeEach(() => loadPage());

  it('body uses the system font stack with a unitless line height of 1.6', () => {
    const s = style('body');
    expect(s.fontFamily).toContain('system-ui');
    expect(s.fontFamily).toMatch(/sans-serif\s*$/);
    expect(s.lineHeight).toBe('1.6');
  });

  it('the article column is at most 720px wide', () => {
    expect(style('.container').maxWidth).toBe('720px');
  });

  it('h1, h2 and h3 use Playfair Display with Georgia and serif fallbacks and line height 1.2', () => {
    for (const sel of ['h1', 'h2', 'h3']) {
      const s = style(sel);
      expect(s.fontFamily, sel).toMatch(/^["']?Playfair Display["']?,\s*Georgia,\s*serif$/);
      expect(s.lineHeight, sel).toBe('1.2');
    }
  });

  it('headings get sizes 2.75rem, 2rem and 1.5rem', () => {
    expect(style('h1').fontSize).toBe('44px');
    for (const el of document.querySelectorAll('h2')) expect(getComputedStyle(el).fontSize).toBe('32px');
    for (const el of document.querySelectorAll('h3')) expect(getComputedStyle(el).fontSize).toBe('24px');
  });

  it('the lead paragraph is 1.25rem with line height 1.7', () => {
    expect(style('.lead').fontSize).toBe('20px');
    expect(style('.lead').lineHeight).toBe('1.7');
  });

  it('meta, cite and the article footer are small print of 0.875rem', () => {
    for (const sel of ['.meta', 'cite', 'article footer']) expect(style(sel).fontSize, sel).toBe('14px');
  });

  it('every font size in styles.css is set in rem', () => {
    const sizes = rules().map((r) => r.style.fontSize).filter(Boolean);
    expect(sizes.length).toBeGreaterThanOrEqual(6);
    for (const size of sizes) expect(size).toMatch(/^[\d.]+rem$/);
  });

  it('paragraphs except .truncate are limited to 65ch', () => {
    for (const p of document.querySelectorAll('p:not(.truncate)')) expect(getComputedStyle(p).maxWidth).toBe('65ch');
  });

  it('the quote is italic, but its cite is not', () => {
    expect(style('blockquote').fontStyle).toBe('italic');
    expect(style('blockquote p').fontStyle).toBe('italic');
    expect(style('cite').fontStyle).toBe('normal');
  });

  it('.truncate stays on one line and cuts the overflow with an ellipsis', () => {
    const s = style('.truncate');
    expect(s.whiteSpace).toBe('nowrap');
    expect(s.overflow).toBe('hidden');
    expect(s.textOverflow).toBe('ellipsis');
  });
});
