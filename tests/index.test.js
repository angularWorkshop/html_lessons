import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// happy-dom drops declarations with clamp() and min(), so getComputedStyle cannot see them.
// The tests read the rules of styles.css themselves and compute the values the way a browser would:
// 1rem = 16px, 1vw = 1% of the screen width, % in `width` = % of the screen width.

function parseRules(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{([\s\S]*?\})\s*\}/g, '');
  const rules = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = m[1].split(',').map((s) => s.trim().replace(/\s+/g, ' '));
    const decls = {};
    for (const d of m[2].split(';')) {
      const i = d.indexOf(':');
      if (i > 0) decls[d.slice(0, i).trim().toLowerCase()] = d.slice(i + 1).trim().replace(/\s*!important$/, '');
    }
    rules.push({ selectors, decls });
  }
  return rules;
}

// The last value of `prop` in a rule whose selector list contains exactly `selector`.
function decl(rules, selector, prop) {
  let value;
  for (const r of rules) if (r.selectors.includes(selector) && prop in r.decls) value = r.decls[prop];
  return value;
}

// Evaluates a length such as `clamp(2rem, 1rem + 3vw, 3.5rem)` or `min(90%, 720px)` in px.
function toPx(value, width) {
  const src = String(value ?? '').toLowerCase();
  let pos = 0;
  const peek = () => src.slice(pos).match(/^\s*/)[0].length + pos;
  const unit = { px: 1, rem: 16, em: 16, vw: width / 100, vh: 8, '%': width / 100, '': 1 };
  function primary() {
    pos = peek();
    const fn = src.slice(pos).match(/^(clamp|min|max|calc)\(/);
    if (fn) {
      pos += fn[0].length;
      const args = [expr()];
      while (src[peek()] === ',') { pos = peek() + 1; args.push(expr()); }
      pos = peek();
      if (src[pos] !== ')') throw new Error('bad value');
      pos += 1;
      if (fn[1] === 'calc') return args[0];
      if (fn[1] === 'min') return Math.min(...args);
      if (fn[1] === 'max') return Math.max(...args);
      return Math.max(args[0], Math.min(args[1], args[2]));
    }
    if (src[pos] === '(') { pos += 1; const v = expr(); pos = peek() + 1; return v; }
    const num = src.slice(pos).match(/^(-?\d*\.?\d+)(px|rem|em|vw|vh|%)?/);
    if (!num) throw new Error('bad value');
    pos += num[0].length;
    return Number(num[1]) * unit[num[2] ?? ''];
  }
  function term() {
    let v = primary();
    while ('*/'.includes(src[peek()]) && src[peek()]) { const op = src[peek()]; pos = peek() + 1; const r = primary(); v = op === '*' ? v * r : v / r; }
    return v;
  }
  function expr() {
    let v = term();
    while (/^\s+[+-]\s+/.test(src.slice(pos))) { const op = src.slice(pos).trim()[0]; pos = peek() + 1; const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  try {
    const v = expr();
    return src.slice(peek()) === '' ? v : NaN;
  } catch {
    return NaN;
  }
}

const fluid = /^clamp\(/i;
const TEXT = ['h1', 'h2', 'h3', '.lead'];

describe('Fluid typography', () => {
  let rules;
  const size = (selector, width) => toPx(decl(rules, selector, 'font-size'), width);

  beforeAll(() => {
    rules = parseRules(readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8'));
  });

  for (const selector of TEXT) {
    it(`${selector} font size is a clamp() that grows with the screen`, () => {
      const value = decl(rules, selector, 'font-size');
      expect(value, `no font-size in a "${selector}" rule`).toMatch(fluid);
      expect(value).toMatch(/vw/);
      expect(size(selector, 1400)).toBeGreaterThan(size(selector, 375));
    });
  }

  it('heading sizes have a minimum and a maximum in rem', () => {
    for (const selector of TEXT) {
      const value = decl(rules, selector, 'font-size') ?? '';
      const parts = value.replace(/^clamp\(|\)$/gi, '').split(',').map((p) => p.trim());
      expect(parts, `${selector}: clamp() needs three values`).toHaveLength(3);
      expect(parts[0], `${selector}: minimum`).toMatch(/^[\d.]+rem$/);
      expect(parts[2], `${selector}: maximum`).toMatch(/^[\d.]+rem$/);
    }
  });

  it('h1 > h2 > h3 > body text on a phone and on a wide monitor', () => {
    for (const selector of TEXT) expect(decl(rules, selector, 'font-size') ?? '', selector).toMatch(fluid);
    for (const width of [375, 1400]) {
      const base = toPx(decl(rules, 'body', 'font-size'), width);
      expect(size('h1', width)).toBeGreaterThan(size('h2', width));
      expect(size('h2', width)).toBeGreaterThan(size('h3', width));
      expect(size('h3', width)).toBeGreaterThan(base);
    }
  });

  it('body text is 1rem and no font size anywhere is in px', () => {
    expect(decl(rules, 'body', 'font-size')).toBe('1rem');
    for (const r of rules) expect(r.decls['font-size'] ?? '').not.toMatch(/\dpx/);
  });

  it('.container width is a min(): narrower than a phone screen, capped on a wide monitor', () => {
    const value = decl(rules, '.container', 'width');
    expect(value).toMatch(/^min\(/i);
    expect(toPx(value, 375)).toBeLessThan(375);
    expect(toPx(value, 375)).toBeGreaterThan(300);
    expect(toPx(value, 1400)).toBeLessThanOrEqual(800);
    expect(toPx(value, 2000)).toBe(toPx(value, 1400));
  });
});
