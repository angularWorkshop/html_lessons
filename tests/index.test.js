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
const all = (selector) => [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el));

describe('Exercise 15.1 — Basic Selectors', () => {
  beforeEach(() => loadPage());

  it('every element gets border-box and loses default margins', () => {
    for (const sel of ['body', 'h1', 'p', 'ul', 'li', 'section', '.card', 'input', 'button', 'header']) {
      const s = style(sel);
      expect(s.boxSizing, sel).toBe('border-box');
      expect(s.marginTop, sel).toBe('0px');
    }
  });

  it('body sets the base font, line height and text color', () => {
    const s = style('body');
    expect(s.fontFamily).toContain('system-ui');
    expect(s.lineHeight).toBe('1.6');
    expect(s.color).toBe('#333');
  });

  it('h1, h2 and h3 share Georgia and the dark color, paragraphs do not', () => {
    for (const s of [...all('h1'), ...all('h2'), ...all('h3')]) {
      expect(s.fontFamily).toContain('Georgia');
      expect(s.color).toBe('#1a1a2e');
    }
    expect(style('p').fontFamily).not.toContain('Georgia');
  });

  it('only h1 is large and centered', () => {
    expect(style('h1').fontSize).toBe('40px');
    expect(style('h1').textAlign).toBe('center');
    expect(style('h2').textAlign).not.toBe('center');
  });

  it('every h2 is underlined with a border, h3 is not', () => {
    for (const s of all('h2')) {
      expect(s.borderBottomWidth).toBe('2px');
      expect(s.fontSize).toBe('28.8px');
    }
    expect(style('h3').borderBottomWidth).not.toBe('2px');
  });

  it('every paragraph is limited to 65ch, list items are not', () => {
    for (const s of all('p')) expect(s.maxWidth).toBe('65ch');
    expect(style('li').maxWidth).not.toBe('65ch');
  });

  it('.highlight styles only the marked paragraph', () => {
    const s = style('p.highlight');
    expect(s.backgroundColor).toBe('#fff3cd');
    expect(s.borderLeftWidth).toBe('4px');
    expect(style('#about p:not(.highlight)').backgroundColor).not.toBe('#fff3cd');
  });

  it('every .card gets padding, border and rounded corners', () => {
    const cards = all('.card');
    expect(cards.length).toBe(3);
    for (const s of cards) {
      expect(s.padding).toBe('24px');
      expect(s.border).toBe('1px solid #ddd');
      expect(s.borderRadius).toBe('8px');
    }
    expect(style('#team').borderRadius).not.toBe('8px');
  });

  it('header and footer are dark with white text, main is not', () => {
    for (const sel of ['header', 'footer']) {
      expect(style(sel).backgroundColor, sel).toBe('#1a1a2e');
      expect(style(sel).color, sel).toBe('white');
    }
    expect(style('footer').textAlign).toBe('center');
    expect(style('main').backgroundColor).not.toBe('#1a1a2e');
  });

  it('nav links are white and not underlined', () => {
    for (const s of all('nav a')) {
      expect(s.color).toBe('white');
      expect(s.textDecoration).toBe('none');
    }
  });

  it('footer links get their own light color, not the nav style', () => {
    for (const s of all('footer a')) {
      expect(s.color).toBe('#aaccff');
      expect(s.textDecoration).not.toBe('none');
    }
  });

  it('lists get a left indent and spaced items', () => {
    expect(style('ul').paddingLeft).toBe('32px');
    for (const s of all('li')) expect(s.marginBottom).toBe('8px');
  });
});
