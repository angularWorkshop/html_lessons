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
const badges = () => [...document.querySelectorAll('.badge')].map((el) => getComputedStyle(el));

describe('Exercise 20.1 — Inline-block Gallery', () => {
  beforeEach(() => loadPage());

  it('every badge is inline-block', () => {
    const all = badges();
    expect(all.length).toBe(12);
    for (const s of all) expect(s.display).toBe('inline-block');
  });

  it('every badge has 0.5rem vertical and 1rem horizontal padding', () => {
    for (const s of badges()) {
      expect(s.paddingTop).toBe('8px');
      expect(s.paddingBottom).toBe('8px');
      expect(s.paddingLeft).toBe('16px');
      expect(s.paddingRight).toBe('16px');
    }
  });

  it('every badge has a 0.25rem margin on all sides', () => {
    for (const s of badges()) {
      for (const side of ['Top', 'Right', 'Bottom', 'Left']) expect(s[`margin${side}`], side).toBe('4px');
    }
  });

  it('every badge is pill-shaped with a 20px radius', () => {
    for (const s of badges()) expect(s.borderRadius).toBe('20px');
  });

  it('the container text is zero size, the badges are back to 1rem', () => {
    expect(style('.badge-container').fontSize).toBe('0px');
    for (const s of badges()) expect(s.fontSize).toBe('16px');
    expect(style('h1').fontSize).not.toBe('0px');
  });

  it('the badges are centered inside the container', () => {
    expect(style('.badge-container').textAlign).toBe('center');
  });

  it('the container is at most 600px wide and centered on the page', () => {
    const s = style('.badge-container');
    expect(s.maxWidth).toBe('600px');
    expect(s.marginLeft).toBe('auto');
    expect(s.marginRight).toBe('auto');
  });
});
