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

describe('Exercise 23.1 — Holy Grail Layout', () => {
  beforeEach(() => loadPage());

  it('makes the body a flex container', () => {
    expect(style('body').display).toBe('flex');
  });

  it('stacks header, middle and footer in a column', () => {
    expect(style('body').display).toBe('flex');
    expect(style('body').flexDirection).toBe('column');
  });

  it('makes the page at least as tall as the screen', () => {
    expect(['100vh', `${window.innerHeight}px`]).toContain(style('body').minHeight);
  });

  it('lets the middle part take all the height left over', () => {
    expect(style('body').flexDirection).toBe('column');
    expect(Number(style('.middle').flexGrow)).toBeGreaterThan(0);
    expect(Number(style('.header').flexGrow || 0)).toBe(0);
    expect(Number(style('.footer').flexGrow || 0)).toBe(0);
  });

  it('puts the sidebars and the content side by side', () => {
    expect(style('.middle').display).toBe('flex');
    expect(['', 'row']).toContain(style('.middle').flexDirection);
  });

  it('gives both sidebars a starting width of 200px', () => {
    for (const sel of ['.sidebar--left', '.sidebar--right']) expect(style(sel).flexBasis, sel).toBe('200px');
  });

  it('keeps the sidebars from growing or shrinking', () => {
    for (const sel of ['.sidebar--left', '.sidebar--right']) {
      expect(style(sel).flexBasis, sel).toBe('200px');
      expect(Number(style(sel).flexGrow), sel).toBe(0);
      expect(Number(style(sel).flexShrink), sel).toBe(0);
    }
  });

  it('lets the content take the width between the sidebars', () => {
    expect(style('.middle').display).toBe('flex');
    expect(Number(style('.content').flexGrow)).toBeGreaterThan(0);
  });
});
