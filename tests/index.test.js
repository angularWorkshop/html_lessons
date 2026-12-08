import { describe, it, expect, beforeEach } from 'vitest';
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
const hasGap = (selector) => !['', 'normal', '0', '0px'].includes(style(selector).gap);
const percentOf = (basis) => Number((basis.match(/(\d+(?:\.\d+)?)%/) ?? [])[1]);

describe('Exercise 22.2 — Flex Cards with Wrap', () => {
  beforeEach(() => loadPage());

  it('lays the cards container out with flex', () => {
    expect(style('.cards').display).toBe('flex');
  });

  it('keeps the cards in rows, not a column', () => {
    expect(style('.cards').display).toBe('flex');
    expect(['', 'row']).toContain(style('.cards').flexDirection);
  });

  it('makes all six cards flex items of that container', () => {
    const cards = [...document.querySelectorAll('.cards > .card')];
    expect(cards).toHaveLength(6);
    expect(getComputedStyle(cards[0].parentElement).display).toBe('flex');
  });

  it('lets the cards wrap to the next line', () => {
    expect(style('.cards').flexWrap).toBe('wrap');
  });

  it('separates the cards with a gap', () => {
    expect(style('.cards').display).toBe('flex');
    expect(hasGap('.cards')).toBe(true);
  });

  it('gives each card a starting width set in percent', () => {
    const basis = style('.card').flexBasis;
    expect(basis).toMatch(/%/);
  });

  it('sizes the starting width for three cards per row', () => {
    const percent = percentOf(style('.card').flexBasis);
    expect(percent).toBeGreaterThan(25);
    expect(percent).toBeLessThanOrEqual(100 / 3 + 0.01);
  });

  it('lets the cards grow to fill the leftover space in a row', () => {
    expect(Number(style('.card').flexGrow)).toBeGreaterThan(0);
  });
});
