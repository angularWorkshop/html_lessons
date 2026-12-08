import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, so getComputedStyle sees the cascade.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
// "repeat(auto-fill, minmax(280px, 1fr))" with any spacing
const columns = () => String(style('.grid').gridTemplateColumns ?? '').replace(/\s+/g, '');
const images = () => [...document.querySelectorAll('.card img')];

describe('Exercise 25.1 — Responsive Card Grid', () => {
  beforeAll(() => loadPage());

  it('turns .grid into a grid', () => {
    expect(style('.grid').display).toBe('grid');
  });

  it('lets the browser decide how many columns fit with auto-fill', () => {
    expect(columns()).toMatch(/^repeat\(auto-(fill|fit),/);
  });

  it('keeps every column at least 280px wide and shares the rest equally', () => {
    expect(columns()).toMatch(/,minmax\(280px,1fr\)\)$/);
  });

  it('leaves a gap between the cards', () => {
    expect(style('.grid').display).toBe('grid');
    expect(['', '0', '0px', 'normal']).not.toContain(String(style('.grid').gap).trim());
  });

  it('keeps the grid at most 1200px wide and centered', () => {
    expect(style('.grid').maxWidth).toBe('1200px');
    expect(style('.grid').marginLeft).toBe('auto');
    expect(style('.grid').marginRight).toBe('auto');
  });

  it('adapts to the screen without media queries', () => {
    expect(columns()).toMatch(/^repeat\(auto-(fill|fit),/);
    const media = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((rule) => rule.media);
    expect(media).toHaveLength(0);
  });

  it('stretches every card photo to the card width as a block', () => {
    expect(images()).toHaveLength(10);
    for (const img of images()) {
      expect(getComputedStyle(img).width).toBe('100%');
      expect(getComputedStyle(img).display).toBe('block');
    }
  });

  it('gives every card photo the 4:3 shape', () => {
    expect(images()).toHaveLength(10);
    for (const img of images()) {
      expect(String(getComputedStyle(img).aspectRatio).replace(/\s+/g, '')).toBe('4/3');
    }
  });

  it('crops the photos instead of squashing them', () => {
    expect(images()).toHaveLength(10);
    for (const img of images()) expect(getComputedStyle(img).objectFit).toBe('cover');
  });
});
