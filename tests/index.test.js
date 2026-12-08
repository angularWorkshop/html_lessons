import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>: getComputedStyle shows the base state,
// the :hover and :active rules are read from the stylesheet (CSSOM), because nobody hovers in a test.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));

// The last value of `prop` in a rule whose selector list contains exactly `selector` (e.g. '.btn:hover').
function ruleValue(selector, prop) {
  let value = '';
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.cssRules) walk(rule.cssRules);
      if (!rule.selectorText) continue;
      const list = rule.selectorText.split(',').map((s) => s.trim().replace(/\s+/g, ' '));
      if (list.includes(selector) && rule.style[prop]) value = rule.style[prop];
    }
  };
  walk(document.styleSheets[0].cssRules);
  return value;
}

// The base rule animates `transform`: transition names transform (or all) with a duration above zero.
function animatesTransform(el) {
  const t = getComputedStyle(el).transition;
  const duration = t.match(/(\d*\.?\d+)(m?s)/);
  return /\b(transform|all)\b/.test(t) && !!duration && Number(duration[1]) > 0;
}

describe('Hover effects', () => {
  beforeEach(() => loadPage());

  it('button lifts up on hover', () => {
    expect(ruleValue('.btn:hover', 'transform')).toMatch(/translateY\(\s*-\d/);
  });

  it('button gets a shadow on hover', () => {
    const shadow = ruleValue('.btn:hover', 'boxShadow');
    expect(shadow).not.toBe('');
    expect(shadow).not.toBe('none');
  });

  it('pressed button goes back down', () => {
    expect(ruleValue('.btn:active', 'transform')).toMatch(/^(none|translateY\(\s*0(px)?\s*\))$/);
  });

  it('card grows a little on hover', () => {
    const scale = ruleValue('.card:hover', 'transform').match(/scale\(\s*(\d*\.?\d+)\s*\)/);
    expect(scale).not.toBeNull();
    expect(Number(scale[1])).toBeGreaterThan(1);
    expect(Number(scale[1])).toBeLessThanOrEqual(1.1);
  });

  it('icon turns and grows on hover', () => {
    const transform = ruleValue('.icon:hover', 'transform');
    expect(transform).toMatch(/rotate\(\s*-?\d*\.?\d+deg\s*\)/);
    expect(transform).not.toMatch(/rotate\(\s*0deg/);
    expect(transform).toMatch(/scale\(/);
  });

  it('icon is an inline-block, so transform applies to it', () => {
    for (const icon of document.querySelectorAll('.icon')) {
      expect(getComputedStyle(icon).display).toBe('inline-block');
    }
  });

  for (const [selector, name] of [['.btn', 'button'], ['.card', 'card'], ['.icon', 'icon']]) {
    it(`every ${name} animates its transform in the base state, not only on hover`, () => {
      const items = document.querySelectorAll(selector);
      expect(items.length).toBeGreaterThanOrEqual(2);
      for (const el of items) expect(animatesTransform(el)).toBe(true);
    });
  }
});
