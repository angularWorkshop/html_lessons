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
const hasGap = (selector) => !['', 'normal', '0', '0px'].includes(style(selector).gap);
const rules = () => [...(document.styleSheets[0]?.cssRules ?? [])];
const noUnderline = (el) => getComputedStyle(el).textDecoration.split(' ').includes('none') || getComputedStyle(el).textDecorationLine === 'none';

describe('Exercise 22.1 — Flex Navbar', () => {
  beforeEach(() => loadPage());

  it('lays the navbar out as a flex row', () => {
    expect(style('.navbar').display).toBe('flex');
    expect(['', 'row']).toContain(style('.navbar').flexDirection);
  });

  it('pushes the logo left and the button right with space-between', () => {
    expect(style('.navbar').display).toBe('flex');
    expect(style('.navbar').justifyContent).toBe('space-between');
  });

  it('centers the logo, links and button vertically', () => {
    expect(style('.navbar').display).toBe('flex');
    expect(style('.navbar').alignItems).toBe('center');
  });

  it('puts the links in one row of their own', () => {
    expect(style('.navbar__links').display).toBe('flex');
    expect(['', 'row']).toContain(style('.navbar__links').flexDirection);
  });

  it('separates the links with a gap', () => {
    expect(style('.navbar__links').display).toBe('flex');
    expect(hasGap('.navbar__links')).toBe(true);
  });

  it('removes the underline from the logo and every menu link', () => {
    const links = [...document.querySelectorAll('.navbar__logo a, .navbar__links a')];
    expect(links.length).toBe(6);
    for (const a of links) expect(noUnderline(a), a.textContent).toBe(true);
  });

  it('changes the link color on hover', () => {
    const hover = rules().find((r) => r.selectorText?.replace(/\s+/g, ' ').trim() === '.navbar__links a:hover');
    expect(hover).toBeTruthy();
    expect(hover.style.color).not.toBe('');
    expect(hover.style.color).not.toBe(style('.navbar__links a').color);
  });
});
