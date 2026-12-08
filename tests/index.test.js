import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, so getComputedStyle sees the cascade.
function loadPage(width = 1024, height = 800) {
  window.happyDOM.setViewport({ width, height });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
const squash = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
// "header" or "header / header / header / header" -> "header"
function areaName(selector) {
  const parts = squash(style(selector).gridArea).split('/').map((p) => p.trim());
  return parts.every((p) => p === parts[0]) ? parts[0] : parts.join(' / ');
}

describe('Exercise 24.1 — Grid Areas Layout', () => {
  beforeAll(() => loadPage());

  it('turns .layout into a grid', () => {
    expect(style('.layout').display).toBe('grid');
  });

  it('draws the page map with three rows of named areas', () => {
    expect(style('.layout').display).toBe('grid');
    const rows = squash(style('.layout').gridTemplateAreas).match(/"[^"]*"/g) ?? [];
    expect(rows.map((row) => squash(row.slice(1, -1)))).toEqual([
      'header header',
      'sidebar content',
      'footer footer',
    ]);
  });

  it('makes the sidebar column 250px and gives the rest to the content', () => {
    expect(style('.layout').display).toBe('grid');
    expect(squash(style('.layout').gridTemplateColumns)).toBe('250px 1fr');
  });

  it('lets the middle row take the free height', () => {
    expect(style('.layout').display).toBe('grid');
    expect(squash(style('.layout').gridTemplateRows)).toBe('auto 1fr auto');
  });

  it('stretches the layout to at least the screen height', () => {
    expect(['100vh', '800px']).toContain(style('.layout').minHeight);
  });

  it('places the header in the header area', () => {
    expect(areaName('.layout__header')).toBe('header');
  });

  it('places the sidebar in the sidebar area', () => {
    expect(areaName('.layout__sidebar')).toBe('sidebar');
  });

  it('places the main content in the content area', () => {
    expect(areaName('.layout__content')).toBe('content');
  });

  it('places the footer in the footer area', () => {
    expect(areaName('.layout__footer')).toBe('footer');
  });
});
