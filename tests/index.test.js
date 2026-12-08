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

describe('Exercise 19.1 — Product Card', () => {
  beforeEach(() => loadPage());

  it('every element uses border-box sizing', () => {
    for (const sel of ['body', '.product-card', '.product-card__image', '.product-card__body', '.product-card__button']) {
      expect(style(sel).boxSizing, sel).toBe('border-box');
    }
  });

  it('the card is 300px wide and centered with auto side margins', () => {
    const s = style('.product-card');
    expect(s.width).toBe('300px');
    expect(s.marginLeft).toBe('auto');
    expect(s.marginRight).toBe('auto');
    expect(s.marginTop).toBe('0px');
  });

  it('the card has a 1px solid #ddd border and 12px rounded corners', () => {
    const s = style('.product-card');
    expect(s.borderTopWidth).toBe('1px');
    expect(s.borderTopStyle).toBe('solid');
    expect(s.borderTopColor).toBe('#ddd');
    expect(s.borderRadius).toBe('12px');
  });

  it('the card clips the photo at its rounded corners', () => {
    expect(style('.product-card').overflow).toBe('hidden');
  });

  it('the photo is a full-width block', () => {
    const s = style('.product-card__image');
    expect(s.width).toBe('100%');
    expect(s.display).toBe('block');
  });

  it('the card body has 1.5rem padding on every side', () => {
    const s = style('.product-card__body');
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) expect(s[`padding${side}`], side).toBe('24px');
  });

  it('title, description and price are spaced with bottom margins', () => {
    expect(style('.product-card__title').marginBottom).toBe('8px');
    expect(style('.product-card__description').marginBottom).toBe('16px');
    expect(style('.product-card__price').marginBottom).toBe('16px');
  });

  it('the button is full width with 0.75rem padding', () => {
    const s = style('.product-card__button');
    expect(s.width).toBe('100%');
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) expect(s[`padding${side}`], side).toBe('12px');
  });

  it('the button has no border and 8px rounded corners', () => {
    const s = style('.product-card__button');
    expect(s.borderTopStyle).toBe('none');
    expect(s.borderRadius).toBe('8px');
  });
});
