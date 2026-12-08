import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>. Structural pseudo-classes (:nth-child) show up in
// getComputedStyle; pseudo-elements and states (::before, ::placeholder, ::selection, :hover, :focus-visible)
// are read from the stylesheet (CSSOM).
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}

// The last value of `prop` in a rule whose selector list contains one of `selectors` exactly.
function ruleValue(selectors, prop) {
  let value = '';
  const wanted = [].concat(selectors);
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.cssRules) walk(rule.cssRules);
      if (!rule.selectorText) continue;
      const list = rule.selectorText.split(',').map((s) => s.trim().replace(/\s+/g, ' '));
      if (list.some((s) => wanted.includes(s)) && rule.style[prop]) value = rule.style[prop];
    }
  };
  walk(document.styleSheets[0].cssRules);
  return value;
}
const EMPTY_BG = ['', 'transparent', 'rgba(0, 0, 0, 0)', 'initial', 'none'];
const rowBg = (row) => getComputedStyle(row).backgroundColor || getComputedStyle(row).background;

describe('Decorative list', () => {
  beforeEach(() => loadPage());

  it('the list has no default bullets and every item is a positioning parent', () => {
    expect(getComputedStyle(document.querySelector('.custom-list')).listStyleType || getComputedStyle(document.querySelector('.custom-list')).listStyle).toMatch(/none/);
    for (const li of document.querySelectorAll('.custom-list li')) expect(getComputedStyle(li).position).toBe('relative');
  });

  it('every item gets a ::before marker with its own text', () => {
    const content = ruleValue('.custom-list li::before', 'content');
    expect(content).not.toBe('');
    expect(content).not.toMatch(/^(none|normal|""|'')$/);
  });

  it('the ::before marker is placed absolutely at the left edge and has its own color', () => {
    expect(ruleValue('.custom-list li::before', 'position')).toBe('absolute');
    expect(ruleValue('.custom-list li::before', 'left')).toMatch(/^0(px|rem)?$/);
    expect(ruleValue('.custom-list li::before', 'color')).not.toBe('');
  });
});

describe('Zebra table', () => {
  beforeEach(() => loadPage());

  it('even body rows have a background, odd rows do not', () => {
    const rows = [...document.querySelectorAll('.zebra-table tbody tr')];
    expect(rows).toHaveLength(5);
    const even = [rows[1], rows[3]].map(rowBg);
    const odd = [rows[0], rows[2], rows[4]].map(rowBg);
    for (const bg of even) expect(EMPTY_BG).not.toContain(bg);
    expect(even[0]).toBe(even[1]);
    for (const bg of odd) expect(EMPTY_BG).toContain(bg);
  });

  it('the header row is not striped', () => {
    const rows = [...document.querySelectorAll('.zebra-table tbody tr')];
    expect(EMPTY_BG).not.toContain(rowBg(rows[1]));
    expect(EMPTY_BG).toContain(rowBg(document.querySelector('.zebra-table thead tr')));
  });

  it('a body row under the mouse gets its own highlight', () => {
    const hover = ruleValue('.zebra-table tbody tr:hover', 'background') || ruleValue('.zebra-table tbody tr:hover', 'backgroundColor');
    expect(EMPTY_BG).not.toContain(hover);
    expect(hover).not.toBe(rowBg(document.querySelectorAll('.zebra-table tbody tr')[1]));
  });
});

describe('Form and selection', () => {
  beforeEach(() => loadPage());

  it('placeholder text is styled: own color and italic', () => {
    expect(ruleValue('input::placeholder', 'color')).not.toBe('');
    expect(ruleValue('input::placeholder', 'fontStyle')).toBe('italic');
  });

  it('keyboard focus on a field draws a visible outline', () => {
    const style = ruleValue('input:focus-visible', 'outlineStyle');
    expect(style).not.toBe('');
    expect(style).not.toBe('none');
    expect(ruleValue('input:focus-visible', 'outlineWidth')).not.toMatch(/^0(px)?$/);
  });

  it('selected text on the page gets its own background and color', () => {
    expect(ruleValue(['::selection', '*::selection'], 'background') || ruleValue(['::selection', '*::selection'], 'backgroundColor')).not.toBe('');
    expect(ruleValue(['::selection', '*::selection'], 'color')).not.toBe('');
  });
});
