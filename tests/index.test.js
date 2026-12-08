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
const squash = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
// How many tracks an item covers: "span 2", "1 / span 2" or "span 2" on the end line.
function span(el, axis) {
  const s = getComputedStyle(el);
  const value = `${s[`grid${axis}`] ?? ''} ${s[`grid${axis}End`] ?? ''}`;
  const m = value.match(/span\s+(\d+)/);
  return m ? Number(m[1]) : 1;
}
const items = () => [...document.querySelectorAll('.gallery > .gallery__item')];

describe('Exercise 24.2 — Mosaic Gallery', () => {
  beforeAll(() => loadPage());

  it('turns the gallery into a grid', () => {
    expect(style('.gallery').display).toBe('grid');
  });

  it('splits the gallery into four equal columns', () => {
    expect(style('.gallery').display).toBe('grid');
    const columns = squash(style('.gallery').gridTemplateColumns).replace(/\s*,\s*/g, ', ');
    expect(['repeat(4, 1fr)', '1fr 1fr 1fr 1fr']).toContain(columns);
  });

  it('makes every new row 200px tall', () => {
    expect(style('.gallery').gridAutoRows).toBe('200px');
  });

  it('leaves a gap between the photos', () => {
    expect(style('.gallery').display).toBe('grid');
    const gap = squash(style('.gallery').gap || style('.gallery').rowGap);
    expect(['', '0', '0px', 'normal']).not.toContain(gap);
  });

  it('keeps the gallery at most 1000px wide and centered', () => {
    expect(style('.gallery').maxWidth).toBe('1000px');
    expect(style('.gallery').marginLeft).toBe('auto');
    expect(style('.gallery').marginRight).toBe('auto');
  });

  it('stretches the featured photo over two columns and two rows', () => {
    const featured = document.querySelector('.gallery__item--featured');
    expect(span(featured, 'Column')).toBe(2);
    expect(span(featured, 'Row')).toBe(2);
  });

  it('stretches the tall photo over two rows but one column', () => {
    const tall = document.querySelector('.gallery__item--tall');
    expect(span(tall, 'Row')).toBe(2);
    expect(span(tall, 'Column')).toBe(1);
  });

  it('keeps every other photo in one cell', () => {
    expect(span(document.querySelector('.gallery__item--featured'), 'Column')).toBe(2);
    const plain = items().filter((el) => !/--(featured|tall)/.test(el.className));
    expect(plain).toHaveLength(6);
    for (const el of plain) {
      expect(span(el, 'Column')).toBe(1);
      expect(span(el, 'Row')).toBe(1);
    }
  });

  it('makes every photo fill its cell', () => {
    for (const img of document.querySelectorAll('.gallery__item img')) {
      const s = getComputedStyle(img);
      expect(s.width).toBe('100%');
      expect(s.height).toBe('100%');
      expect(s.display).toBe('block');
    }
  });

  it('crops photos instead of squashing them', () => {
    for (const img of document.querySelectorAll('.gallery__item img')) {
      expect(getComputedStyle(img).objectFit).toBe('cover');
    }
  });
});
