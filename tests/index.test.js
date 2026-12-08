import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>: getComputedStyle gives the result of the cascade.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));

// happy-dom drops gradients with hsl() colors from the computed style,
// so gradients are read from the text of the rule for that exact selector.
function declarations(selector) {
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`, 'g');
  return [...css.matchAll(re)].map((m) => m[1]).join(';');
}
const background = (selector) =>
  [...declarations(selector).matchAll(/background(?:-image)?\s*:\s*([^;]+)/gi)].map((m) => m[1]).join(' ');
const hslCount = (text) => (text.match(/hsla?\(/gi) ?? []).length;

describe('Exercise 18.1 — Gradient Cards', () => {
  beforeEach(() => loadPage());

  it('every gradient card has a 2px solid border in currentColor', () => {
    for (const sel of ['.card--linear', '.card--radial', '.card--overlay']) {
      const s = style(sel);
      expect(s.borderTopWidth, sel).toBe('2px');
      expect(s.borderTopStyle, sel).toBe('solid');
      expect(s.borderTopColor.toLowerCase(), sel).toBe('currentcolor');
    }
  });

  it('the linear card has light HSL text and a 135deg linear-gradient of two HSL colors', () => {
    expect(style('.card--linear').color).toMatch(/^hsl\(/);
    const bg = background('.card--linear');
    expect(bg).toMatch(/linear-gradient\(\s*135deg\s*,/);
    expect(hslCount(bg)).toBeGreaterThanOrEqual(2);
  });

  it('the radial card has HSL text and a circle radial-gradient of two HSL colors', () => {
    expect(style('.card--radial').color).toMatch(/^hsl\(/);
    const bg = background('.card--radial');
    expect(bg).toMatch(/radial-gradient\(\s*circle/);
    expect(hslCount(bg)).toBeGreaterThanOrEqual(2);
  });

  it('the overlay card has white text and a semi-transparent gradient layered over a photo', () => {
    expect(style('.card--overlay').color).toBe('white');
    const bg = background('.card--overlay');
    expect(bg).toMatch(/linear-gradient\(\s*to bottom[\s\S]*\)\s*,\s*url\(/);
    expect((bg.match(/hsla\(|\/\s*0?\.\d+\s*\)/gi) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(bg).toContain('https://picsum.photos/600/400');
  });

  it('the overlay photo is centered and covers the card', () => {
    const bg = background('.card--overlay');
    expect(bg).toMatch(/url\([^)]*\)\s*center\s*\/\s*cover/);
  });

  it('gradients sit on their own cards, not on the shared .card rule', () => {
    expect(background('.card--linear')).toContain('gradient');
    expect(background('.card')).not.toContain('gradient');
  });

  it('the glass card has a 25% white background and blurs what is behind it', () => {
    const s = style('.card--glass');
    expect(s.backgroundColor.replace(/\s/g, '')).toMatch(/^hsla\(0,0%,100%,0?\.25\)$/);
    expect(s.backdropFilter).toBe('blur(10px)');
    expect(s.color).toMatch(/^hsl\(/);
  });

  it('the glass card swaps the 2px border for a 1px semi-transparent white one', () => {
    const s = style('.card--glass');
    expect(s.borderTopWidth).toBe('1px');
    expect(s.borderTopColor.replace(/\s/g, '')).toMatch(/^hsla\(0,0%,100%,0?\.3\)$/);
  });
});
