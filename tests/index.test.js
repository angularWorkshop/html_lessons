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
const layer = (selector) => Number(style(selector).zIndex);

// `inset: 0` or all four sides set to 0.
function coversWindow(s) {
  const inset = s.getPropertyValue('inset').trim();
  if (inset === '0' || inset === '0px') return true;
  return ['top', 'right', 'bottom', 'left'].every((side) => ['0', '0px'].includes(s.getPropertyValue(side).trim()));
}

describe('Exercise 21.1 — Sticky Header & Modal', () => {
  beforeEach(() => loadPage());

  it('the header is sticky at the very top', () => {
    const s = style('.header');
    expect(s.position).toBe('sticky');
    expect(s.top).toBe('0px');
  });

  it('the card is relative and stays in the flow', () => {
    const s = style('.card');
    expect(s.position).toBe('relative');
    expect(s.top === '' || s.top === 'auto' || s.top === '0px').toBe(true);
  });

  it('the badge is absolute and sticks out 10px past the top right corner of the card', () => {
    const s = style('.card__badge');
    expect(s.position).toBe('absolute');
    expect(s.top).toBe('-10px');
    expect(s.right).toBe('-10px');
  });

  it('the back-to-top button is fixed 2rem from the bottom right corner of the window', () => {
    const s = style('.back-to-top');
    expect(s.position).toBe('fixed');
    expect(s.bottom).toBe('32px');
    expect(s.right).toBe('32px');
  });

  it('the overlay is fixed and covers the whole window', () => {
    const s = style('.modal-overlay');
    expect(s.position).toBe('fixed');
    expect(coversWindow(s)).toBe(true);
  });

  it('the header and the button lie above the content, the button under the header', () => {
    expect(layer('.header')).toBeGreaterThan(0);
    expect(layer('.back-to-top')).toBeGreaterThan(0);
    expect(layer('.back-to-top')).toBeLessThan(layer('.header'));
  });

  it('the overlay lies above everything, with a sensible z-index below 9999', () => {
    const overlay = layer('.modal-overlay');
    expect(overlay).toBeGreaterThan(layer('.header'));
    expect(overlay).toBeGreaterThan(layer('.back-to-top'));
    expect(overlay).toBeLessThan(9999);
  });
});
