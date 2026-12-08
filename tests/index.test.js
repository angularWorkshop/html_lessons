import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, loaded at a given screen width,
// so getComputedStyle sees the media queries that match that width.
function loadPage(width) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
const mediaRules = () => [...document.styleSheets[0].cssRules].filter((r) => r.constructor.name === 'CSSMediaRule');

describe('Responsive navigation: phone, 375px wide', () => {
  it('logo, links and button stack, and the call-to-action button is hidden', () => {
    loadPage(375);
    expect(style('.nav').display).not.toBe('flex');
    expect(style('.nav__links').display).not.toBe('flex');
    expect(style('.nav__cta').display).toBe('none');
  });
});

describe('Responsive navigation: tablet, 800px wide', () => {
  it('nav becomes one flex row: logo left, links right, centered vertically', () => {
    loadPage(800);
    expect(style('.nav').display).toBe('flex');
    expect(style('.nav').justifyContent).toBe('space-between');
    expect(style('.nav').alignItems).toBe('center');
  });

  it('links stand in a flex row with a gap', () => {
    loadPage(800);
    expect(style('.nav__links').display).toBe('flex');
    expect(['', 'normal', '0', '0px']).not.toContain(style('.nav__links').gap);
  });

  it('call-to-action button is still hidden', () => {
    loadPage(800);
    expect(style('.nav').display).toBe('flex');
    expect(style('.nav__cta').display).toBe('none');
  });
});

describe('Responsive navigation: desktop, 1200px wide', () => {
  it('nav stays a flex row and the call-to-action button is visible', () => {
    loadPage(1200);
    expect(style('.nav').display).toBe('flex');
    expect(style('.nav__links').display).toBe('flex');
    expect(style('.nav__cta').display).not.toBe('none');
  });
});

describe('Responsive navigation: mobile-first breakpoints', () => {
  it('has min-width media queries at 768px and 1024px and none with max-width', () => {
    loadPage(1200);
    const conditions = mediaRules().map((r) => r.conditionText.replace(/\s+/g, '').replace(':', ': '));
    expect(conditions).toContain('(min-width: 768px)');
    expect(conditions).toContain('(min-width: 1024px)');
    expect(conditions.some((c) => c.includes('max-width'))).toBe(false);
  });

  it('the button appears exactly at 1024px, not before', () => {
    loadPage(1023);
    expect(style('.nav__cta').display).toBe('none');
    loadPage(1024);
    expect(style('.nav__cta').display).not.toBe('none');
  });

  it('the row starts exactly at 768px, not before', () => {
    loadPage(767);
    expect(style('.nav').display).not.toBe('flex');
    loadPage(768);
    expect(style('.nav').display).toBe('flex');
  });
});
