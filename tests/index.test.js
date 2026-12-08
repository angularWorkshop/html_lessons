import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

// '#444', '#ccc', 'rgb(68, 68, 68)' -> [r, g, b]
function parseColor(value) {
  const v = String(value).trim().toLowerCase();
  if (v === 'white') return [255, 255, 255];
  if (v === 'black') return [0, 0, 0];
  let m = v.match(/^#([0-9a-f]{3})$/);
  if (m) return [...m[1]].map((c) => parseInt(c + c, 16));
  m = v.match(/^#([0-9a-f]{6})$/);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return m.slice(1, 4).map(Number);
  return null;
}
function luminance([r, g, b]) {
  const c = [r, g, b].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// All CSS rules from the <style> tags of the page.
const rules = () => [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]);
const isNone = (v) => ['none', '0', '0px'].includes(String(v).trim());

describe('Exercise 13.1 — Accessibility Audit', () => {
  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
  });

  it('tells the screen reader the page language', () => {
    expect(document.documentElement.getAttribute('lang') ?? '').toMatch(/^[a-z]{2,3}(-[a-z0-9]+)*$/i);
  });

  it('describes every product image in its own alt text', () => {
    const imgs = [...document.querySelectorAll('main img')];
    expect(imgs.length).toBeGreaterThanOrEqual(2);
    const alts = imgs.map((img) => (img.getAttribute('alt') ?? '').trim());
    for (const alt of alts) expect(alt.length, 'an image without a description').toBeGreaterThan(5);
    expect(new Set(alts).size).toBe(alts.length);
  });

  it('makes "Add to Cart" a real button', () => {
    const control = [...document.querySelectorAll('main *')].find(
      (el) => text(el) === 'Add to Cart' && el.children.length === 0,
    );
    expect(control?.tagName).toBe('BUTTON');
    expect(document.querySelectorAll('div[onclick], span[onclick], p[onclick]')).toHaveLength(0);
  });

  it('gives the newsletter email field a label', () => {
    const input = document.querySelector('form input[type="email"]');
    expect(input).not.toBeNull();
    const label = [...document.querySelectorAll('label')].find((l) => l.control === input);
    expect(label, 'no <label for> tied to the email field').toBeDefined();
    expect(text(label)).not.toBe('');
  });

  it('keeps a visible outline on focus', () => {
    const focusRules = rules().filter((r) => /:focus(-visible)?\b/.test(r.selectorText ?? ''));
    expect(focusRules.length).toBeGreaterThan(0);
    for (const rule of focusRules) {
      expect(isNone(rule.style.outline), `${rule.selectorText} hides the outline`).toBe(false);
      expect(isNone(rule.style.outlineStyle), `${rule.selectorText} hides the outline`).toBe(false);
    }
    const visible = focusRules.some(
      (r) => (r.style.outline && !isNone(r.style.outline)) || (r.style.outlineStyle && !isNone(r.style.outlineStyle)),
    );
    expect(visible, 'no :focus rule draws an outline').toBe(true);
  });

  it('makes product descriptions readable: contrast at least 4.5:1', () => {
    const description = document.querySelector('.description');
    expect(description).not.toBeNull();
    const style = getComputedStyle(description);
    const fg = parseColor(style.color);
    const bg = parseColor(style.backgroundColor) ?? [255, 255, 255];
    expect(fg, `cannot read the color "${style.color}"`).not.toBeNull();
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('starts the page with a link that skips to main', () => {
    const first = document.body.querySelector('a');
    expect(first).not.toBeNull();
    expect(first.closest('header, nav'), 'the first link is still in the menu').toBeNull();
    const href = first.getAttribute('href') ?? '';
    expect(href).toMatch(/^#.+/);
    expect(document.getElementById(href.slice(1))?.tagName).toBe('MAIN');
    expect(text(first)).not.toBe('');
  });

  it('does not skip heading levels', () => {
    const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i], `h${levels[i - 1]} is followed by h${levels[i]}`).toBeLessThanOrEqual(levels[i - 1] + 1);
    }
  });

  it('keeps the section headings in main as h2', () => {
    const headings = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')];
    expect(headings.map((h) => [h.tagName, text(h)])).toEqual([
      ['H2', 'Featured Products'],
      ['H2', 'Newsletter Signup'],
    ]);
  });

  it('says where each link leads instead of "click here"', () => {
    const link = document.querySelector('a[href="/product/2"]');
    expect(link).not.toBeNull();
    const vague = /^(click here|here|read more|more|link|this)$/i;
    for (const a of document.querySelectorAll('a')) {
      expect(text(a)).not.toMatch(vague);
      expect(text(a)).not.toBe('');
    }
    expect(text(link).split(' ').length).toBeGreaterThanOrEqual(3);
  });
});
