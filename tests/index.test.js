import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>. With `checked = true` the Dark Mode checkbox
// is ticked in the markup before the page is parsed, as if the user had clicked the label.
function loadPage(checked = false) {
  window.happyDOM.setViewport({ width: 1024, height: 800 });
  let html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  if (checked) html = html.replace(/(<input[^>]*id="theme-switch")/, '$1 checked');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
const VARS = ['--color-bg', '--color-text', '--color-primary', '--color-surface', '--color-border'];

// Colors of the themed parts of the page, as the browser computes them.
function colors() {
  return {
    bodyBg: style('body').backgroundColor,
    bodyText: style('body').color,
    cardBg: style('.card').backgroundColor,
    cardBorder: style('.card').borderTopColor || style('.card').borderColor,
    title: style('.card h2').color,
    labelBg: style('.theme-toggle__label').backgroundColor,
  };
}
// The value of a custom property as the element sees it: its own, or the nearest ancestor's.
function varValue(el, name) {
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const value = getComputedStyle(node).getPropertyValue(name).trim();
    if (value) return value;
  }
  return '';
}

describe('Light theme (checkbox not ticked)', () => {
  it(':root defines the five color variables', () => {
    loadPage();
    for (const name of VARS) expect(varValue(document.documentElement, name), name).not.toBe('');
  });

  it('page and text colors come from --color-bg and --color-text', () => {
    loadPage();
    const c = colors();
    expect(c.bodyBg).toBe(varValue(document.body, '--color-bg'));
    expect(c.bodyText).toBe(varValue(document.body, '--color-text'));
  });

  it('cards take --color-surface, --color-border and --color-primary', () => {
    loadPage();
    const c = colors();
    const card = document.querySelector('.card');
    expect(c.cardBg).toBe(varValue(card, '--color-surface'));
    expect(c.cardBorder).toBe(varValue(card, '--color-border'));
    expect(c.title).toBe(varValue(card, '--color-primary'));
  });

  it('themed rules use var(--…) for every color instead of a fixed value', () => {
    loadPage();
    const checked = { body: ['background', 'backgroundColor', 'color'], '.card': ['background', 'backgroundColor', 'borderColor', 'border'], '.card h2': ['color'], '.theme-toggle__label': ['background', 'backgroundColor', 'borderColor', 'border'] };
    let used = 0;
    for (const rule of document.styleSheets[0].cssRules) {
      const props = checked[rule.selectorText];
      if (!props) continue;
      for (const p of props) {
        const value = rule.style[p];
        if (!value || !/#|rgb|hsl|\b(white|black)\b|var\(/i.test(value)) continue;
        expect(value, `${rule.selectorText} { ${p} }`).toMatch(/var\(--/);
        used += 1;
      }
    }
    expect(used).toBeGreaterThanOrEqual(5);
  });
});

describe('Dark theme (checkbox ticked)', () => {
  it('ticking the checkbox changes the page background and text color', () => {
    loadPage();
    const light = colors();
    loadPage(true);
    const dark = colors();
    expect(dark.bodyBg).not.toBe(light.bodyBg);
    expect(dark.bodyText).not.toBe(light.bodyText);
    expect(dark.bodyBg).toBe(varValue(document.body, '--color-bg'));
  });

  it('ticking the checkbox recolors the cards, their titles and the toggle', () => {
    loadPage();
    const light = colors();
    loadPage(true);
    const dark = colors();
    for (const key of ['cardBg', 'cardBorder', 'title', 'labelBg']) expect(dark[key], key).not.toBe(light[key]);
  });

  it('the dark values are set by overriding the variables, not by new rules for each element', () => {
    loadPage(true);
    const changed = VARS.filter((name) => varValue(document.body, name) !== varValue(document.documentElement, name));
    expect(changed.length).toBeGreaterThanOrEqual(4);
  });
});

describe('System dark mode', () => {
  it('@media (prefers-color-scheme: dark) gives :root dark values for the variables', () => {
    loadPage();
    const media = [...document.styleSheets[0].cssRules].filter((r) => r.constructor.name === 'CSSMediaRule' && /prefers-color-scheme:\s*dark/.test(r.conditionText));
    expect(media.length).toBeGreaterThan(0);
    const light = Object.fromEntries(VARS.map((n) => [n, varValue(document.documentElement, n)]));
    const overridden = new Set();
    for (const m of media) {
      for (const r of m.cssRules) {
        if (!/^(:root|html)$/.test(r.selectorText)) continue;
        for (const n of VARS) {
          const v = r.style.getPropertyValue(n).trim();
          if (v && v !== light[n]) overridden.add(n);
        }
      }
    }
    expect(overridden.has('--color-bg')).toBe(true);
    expect(overridden.has('--color-text')).toBe(true);
  });
});
