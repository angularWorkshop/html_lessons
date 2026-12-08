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
const links = () => [...document.querySelectorAll('#resources a')];

describe('Exercise 15.2 — Advanced Selectors', () => {
  beforeEach(() => loadPage());

  it('only the paragraph right after each h2 is italic and larger', () => {
    for (const p of document.querySelectorAll('h2 + p')) {
      const s = getComputedStyle(p);
      expect(s.fontStyle).toBe('italic');
      expect(s.fontSize).toBe('17.6px');
      expect(s.color).toBe('#555');
    }
    const [, second, third] = document.querySelectorAll('#intro p');
    for (const p of [second, third]) {
      expect(getComputedStyle(p).fontStyle).not.toBe('italic');
      expect(getComputedStyle(p).fontSize).toBe('16px');
    }
  });

  it('only links that start with http get the external color and padding', () => {
    const external = links().filter((a) => a.getAttribute('href').startsWith('http'));
    expect(external.length).toBe(3);
    for (const a of external) {
      expect(getComputedStyle(a).color).toBe('#cc3300');
      expect(getComputedStyle(a).paddingRight).toBe('16px');
    }
    const local = links().filter((a) => a.getAttribute('href').startsWith('/'));
    expect(local.length).toBe(3);
    for (const a of local) expect(getComputedStyle(a).color).not.toBe('#cc3300');
  });

  it('links that end with .pdf are red and bold, other links are not red', () => {
    for (const a of links()) {
      const isPdf = a.getAttribute('href').endsWith('.pdf');
      expect(getComputedStyle(a).color === '#cc0000', a.getAttribute('href')).toBe(isPdf);
      if (isPdf) expect(getComputedStyle(a).fontWeight).toBe('bold');
    }
  });

  it('the ::after rule adds [PDF] to exactly the pdf links', () => {
    const rule = [...document.styleSheets[0].cssRules].find(
      (r) => r.selectorText?.endsWith('::after') && r.style.content.includes('[PDF]'),
    );
    expect(rule).toBeDefined();
    const base = rule.selectorText.replace(/::after$/, '');
    const matched = links().filter((a) => a.matches(base)).map((a) => a.getAttribute('href'));
    expect(matched).toEqual(['/files/guide.pdf', '/files/cheatsheet.pdf']);
  });

  it('required fields get a 2px blue border, optional ones keep 1px', () => {
    for (const id of ['#fullname', '#email']) {
      expect(style(id).borderTopWidth, id).toBe('2px');
      expect(style(id).borderColor, id).toBe('#0066cc');
    }
    for (const id of ['#phone', '#website']) expect(style(id).borderTopWidth, id).toBe('1px');
  });

  it('only the list directly inside nav is a flex row without bullets', () => {
    const s = style('nav > ul');
    expect(s.display).toBe('flex');
    expect(s.listStyle).toBe('none');
    expect(s.paddingLeft).toBe('0px');
    const other = style('#resources ul');
    expect(other.display).not.toBe('flex');
    expect(other.paddingLeft).toBe('32px');
  });

  it('only even sections get the gray background', () => {
    expect(style('#resources').backgroundColor).toBe('#f5f5f5');
    expect(style('#resources').borderRadius).toBe('8px');
    expect(style('#intro').backgroundColor).not.toBe('#f5f5f5');
    expect(style('#form').backgroundColor).not.toBe('#f5f5f5');
  });

  it('the first item of every list is bold, the second is not', () => {
    for (const ul of document.querySelectorAll('ul')) {
      const [first, second] = ul.children;
      expect(getComputedStyle(first).fontWeight).toBe('bold');
      expect(getComputedStyle(second).fontWeight).not.toBe('bold');
    }
  });

  it('the last item of every list has no bottom margin', () => {
    for (const ul of document.querySelectorAll('ul')) {
      const items = [...ul.children];
      expect(getComputedStyle(items.at(-1)).marginBottom).toBe('0px');
      expect(getComputedStyle(items[0]).marginBottom).toBe('4px');
    }
  });
});
