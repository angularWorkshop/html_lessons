import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>: getComputedStyle shows the base state,
// the :focus, :focus-visible, :hover and :active rules are read from the stylesheet (CSSOM),
// because nobody clicks or tabs in a test.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}

// The last value of `prop` in a rule whose selector list contains exactly `selector` (e.g. 'input:focus').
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

// A transition that names one of `props` (or all) with a duration above zero.
function animates(el, props) {
  const t = getComputedStyle(el).transition;
  const duration = t.match(/(\d*\.?\d+)(m?s)/);
  return new RegExp(`\\b(${[...props, 'all'].join('|')})\\b`).test(t) && !!duration && Number(duration[1]) > 0;
}

const FIELDS = ['input', 'select', 'textarea'];

describe('Form focus styles', () => {
  beforeEach(() => loadPage());

  for (const field of FIELDS) {
    it(`focused ${field} gets a new border color and a soft ring`, () => {
      const color = ruleValue(`${field}:focus`, 'borderColor');
      expect(color).not.toBe('');
      expect(color).not.toBe(getComputedStyle(document.querySelector(field)).borderColor);
      const shadow = ruleValue(`${field}:focus`, 'boxShadow');
      expect(shadow).not.toBe('');
      expect(shadow).not.toBe('none');
    });
  }

  it('keyboard focus (:focus-visible) draws a visible outline on every field', () => {
    for (const field of FIELDS) {
      const style = ruleValue(`${field}:focus-visible`, 'outlineStyle');
      expect(style, `${field}:focus-visible`).not.toBe('');
      expect(style).not.toBe('none');
      expect(ruleValue(`${field}:focus-visible`, 'outlineWidth')).not.toMatch(/^0(px)?$/);
    }
  });

  it('every field changes border color and shadow smoothly', () => {
    for (const el of document.querySelectorAll('input, select, textarea')) {
      expect(animates(el, ['border-color']), el.tagName).toBe(true);
      expect(animates(el, ['box-shadow']), el.tagName).toBe(true);
    }
  });

  it('submit button gets a darker background on hover', () => {
    const hover = ruleValue('.form__submit:hover', 'backgroundColor') || ruleValue('.form__submit:hover', 'background');
    expect(hover).not.toBe('');
    expect(hover).not.toBe(getComputedStyle(document.querySelector('.form__submit')).backgroundColor);
  });

  it('pressed submit button shrinks a little', () => {
    const scale = ruleValue('.form__submit:active', 'transform').match(/scale\(\s*(\d*\.?\d+)\s*\)/);
    expect(scale).not.toBeNull();
    expect(Number(scale[1])).toBeLessThan(1);
    expect(Number(scale[1])).toBeGreaterThanOrEqual(0.9);
  });

  it('submit button animates its transform', () => {
    expect(animates(document.querySelector('.form__submit'), ['transform'])).toBe(true);
  });
});
