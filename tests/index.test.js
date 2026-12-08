import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, loaded at a given screen width,
// so getComputedStyle sees the media queries that match that width.
function loadPage(width) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));

// How many equal columns `grid-template-columns` gives: '' / none = 1, repeat(3, 1fr) = 3, '1fr 1fr' = 2.
function columns() {
  const value = style('.cards').gridTemplateColumns.trim();
  if (value === '' || value === 'none') return 1;
  const rep = value.match(/^repeat\(\s*(\d+)\s*,\s*1fr\s*\)$/);
  if (rep) return Number(rep[1]);
  const parts = value.split(/\s+/);
  return parts.every((p) => p === '1fr') ? parts.length : NaN;
}

describe('Card grid at different widths', () => {
  it('phone, 375px: the cards are a grid of one column with a gap', () => {
    loadPage(375);
    expect(style('.cards').display).toBe('grid');
    expect(columns()).toBe(1);
    expect(['', 'normal', '0', '0px']).not.toContain(style('.cards').gap);
  });

  it('tablet, 800px: two equal columns', () => {
    loadPage(800);
    expect(style('.cards').display).toBe('grid');
    expect(columns()).toBe(2);
  });

  it('desktop, 1200px: three equal columns', () => {
    loadPage(1200);
    expect(style('.cards').display).toBe('grid');
    expect(columns()).toBe(3);
  });

  it('switches to two columns exactly at 768px and to three exactly at 1024px', () => {
    loadPage(767);
    expect(columns()).toBe(1);
    loadPage(768);
    expect(columns()).toBe(2);
    loadPage(1023);
    expect(columns()).toBe(2);
    loadPage(1024);
    expect(columns()).toBe(3);
  });

  it('uses only min-width media queries (mobile-first)', () => {
    loadPage(1200);
    const media = [...document.styleSheets[0].cssRules].filter((r) => r.constructor.name === 'CSSMediaRule');
    expect(media.length).toBeGreaterThanOrEqual(2);
    for (const rule of media) {
      expect(rule.conditionText).toMatch(/min-width/);
      expect(rule.conditionText).not.toMatch(/max-width/);
    }
  });
});

describe('Card images', () => {
  it('every image fills the card width and never sticks out of it', () => {
    loadPage(375);
    for (const img of document.querySelectorAll('.card img')) {
      expect(getComputedStyle(img).width).toBe('100%');
      expect(getComputedStyle(img).maxWidth).toBe('100%');
    }
  });

  it('every image keeps a 3:2 frame', () => {
    loadPage(1200);
    for (const img of document.querySelectorAll('.card img')) {
      expect(getComputedStyle(img).aspectRatio.replace(/\s+/g, '')).toBe('3/2');
    }
  });

  it('every image is cropped to the frame instead of being squashed', () => {
    loadPage(1200);
    for (const img of document.querySelectorAll('.card img')) {
      expect(getComputedStyle(img).objectFit).toBe('cover');
    }
  });

  it('every image is a block, with no gap under it', () => {
    loadPage(1200);
    for (const img of document.querySelectorAll('.card img')) {
      expect(getComputedStyle(img).display).toBe('block');
    }
  });
});
