import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, at a given window width.
// With `dark = true` the "Dark" checkbox is ticked in the markup before the page is parsed.
function loadPage(width = 1024, dark = false) {
  window.happyDOM.setViewport({ width, height: 800 });
  let html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  if (dark) html = html.replace(/(<input[^>]*id="theme-switch")/, '$1 checked');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (el) => getComputedStyle(typeof el === 'string' ? document.querySelector(el) : el);
const px = (value) => parseFloat(value) || 0;
const allRules = () => [...document.styleSheets[0].cssRules];
const mediaRules = (pattern) => allRules().filter((r) => r.constructor.name === 'CSSMediaRule' && pattern.test(r.conditionText));
// Column tracks of grid-template-columns; repeat(3, 1fr) counts as three.
const columns = (value) => value.trim()
  .replace(/repeat\(\s*(\d+)\s*,\s*([^)]+?)\s*\)/g, (m, n, track) => Array(Number(n)).fill(track).join(' '))
  .split(/\s+(?![^(]*\))/).filter(Boolean);

// The value of a custom property as the element sees it: its own, or the nearest ancestor's.
function varValue(el, name) {
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const value = getComputedStyle(node).getPropertyValue(name).trim();
    if (value) return value;
  }
  return '';
}
const VARS = ['--color-bg', '--color-surface', '--color-text', '--color-muted', '--color-primary', '--color-border', '--color-sidebar-bg', '--color-sidebar-text'];

function themeColors() {
  return {
    bodyBg: style('body').backgroundColor,
    bodyText: style('body').color,
    cardBg: style('.kpi-card').backgroundColor,
    headerBg: style('.header').backgroundColor,
    sidebarBg: style('.sidebar').backgroundColor,
  };
}

describe('Theme', () => {
  it(':root defines the color variables the page uses', () => {
    loadPage();
    for (const name of VARS) expect(varValue(document.documentElement, name), name).not.toBe('');
  });

  it('the page, the header, the KPI cards and the sidebar take their colors from the variables', () => {
    loadPage();
    const c = themeColors();
    expect(c.bodyBg).not.toBe('');
    expect(c.bodyBg).toBe(varValue(document.body, '--color-bg'));
    expect(c.bodyText).toBe(varValue(document.body, '--color-text'));
    expect(c.headerBg).toBe(varValue(document.body, '--color-surface'));
    expect(c.cardBg).toBe(varValue(document.body, '--color-surface'));
    expect(c.sidebarBg).toBe(varValue(document.body, '--color-sidebar-bg'));
  });

  it('ticking "Dark" switches the colors by overriding the variables on body', () => {
    loadPage();
    const light = themeColors();
    loadPage(1024, true);
    const dark = themeColors();
    for (const key of ['bodyBg', 'bodyText', 'cardBg', 'headerBg']) expect(dark[key], key).not.toBe(light[key]);
    expect(dark.bodyBg).toBe(varValue(document.body, '--color-bg'));
    const changed = VARS.filter((name) => varValue(document.body, name) !== varValue(document.documentElement, name));
    expect(changed.length).toBeGreaterThanOrEqual(4);
  });

  it('@media (prefers-color-scheme: dark) gives :root dark values for --color-bg and --color-text', () => {
    loadPage();
    const light = { bg: varValue(document.documentElement, '--color-bg'), text: varValue(document.documentElement, '--color-text') };
    const overridden = new Set();
    for (const m of mediaRules(/prefers-color-scheme:\s*dark/)) {
      for (const r of m.cssRules) {
        if (!/^(:root|html)$/.test(r.selectorText)) continue;
        const bg = r.style.getPropertyValue('--color-bg').trim();
        const text = r.style.getPropertyValue('--color-text').trim();
        if (bg && bg !== light.bg) overridden.add('bg');
        if (text && text !== light.text) overridden.add('text');
      }
    }
    expect([...overridden].sort()).toEqual(['bg', 'text']);
  });
});

describe('Layout on a wide screen', () => {
  it('.dashboard puts the sidebar and the main area side by side, at least as tall as the window', () => {
    loadPage(1200);
    const d = style('.dashboard');
    expect(d.display).toBe('flex');
    expect(d.flexDirection === '' || d.flexDirection === 'row').toBe(true);
    expect(['100vh', '800px']).toContain(d.minHeight);
    const side = style('.sidebar');
    expect(side.display).toBe('flex');
    expect(side.flexDirection).toBe('column');
    expect(px(side.width)).toBeGreaterThan(0);
  });

  it('.dashboard__main takes the rest of the width; .header is a row with the search left and actions right', () => {
    loadPage(1200);
    const main = style('.dashboard__main');
    expect(px(main.flexGrow)).toBeGreaterThan(0);
    expect(main.display).toBe('flex');
    expect(main.flexDirection).toBe('column');
    const header = style('.header');
    expect(header.display).toBe('flex');
    expect(header.flexDirection === '' || header.flexDirection === 'row').toBe(true);
    expect(header.justifyContent).toBe('space-between');
    expect(header.alignItems).toBe('center');
  });

  it('.kpi-grid is a grid that fills the row with as many columns as fit (auto-fill and minmax)', () => {
    loadPage(1200);
    const g = style('.kpi-grid');
    expect(g.display).toBe('grid');
    expect(g.gridTemplateColumns).toMatch(/repeat\(\s*auto-(fill|fit)\s*,\s*minmax\(/);
    expect(px(g.gap) || px(g.columnGap)).toBeGreaterThan(0);
  });
});

describe('Narrow screens', () => {
  it('up to 768px the sidebar is hidden and the KPI cards stand in two columns', () => {
    for (const width of [768, 600]) {
      loadPage(width);
      expect(style('.sidebar').display, `${width}px: sidebar`).toBe('none');
      expect(columns(style('.kpi-grid').gridTemplateColumns).length, `${width}px: KPI columns`).toBe(2);
    }
    loadPage(769);
    expect(style('.sidebar').display, '769px: sidebar').not.toBe('none');
  });

  it('up to 480px the header stacks into a column, the search is full width and the cards stand in one column', () => {
    for (const width of [480, 375]) {
      loadPage(width);
      expect(style('.header').flexDirection, `${width}px: header`).toBe('column');
      expect(style('.header__input').width, `${width}px: search`).toBe('100%');
      expect(columns(style('.kpi-grid').gridTemplateColumns).length, `${width}px: KPI columns`).toBe(1);
    }
    loadPage(481);
    expect(style('.header').flexDirection, '481px: header').not.toBe('column');
  });
});

describe('Table', () => {
  it('the table spans the width, scrolls sideways inside .table-wrapper and has single borders', () => {
    loadPage();
    expect(['auto', 'scroll']).toContain(style('.table-wrapper').overflowX);
    expect(style('.data-table').width).toBe('100%');
    expect(style('.data-table').borderCollapse).toBe('collapse');
  });

  it('every even row of the table body is striped with --color-surface, the odd rows are not', () => {
    loadPage();
    const surface = varValue(document.body, '--color-surface');
    expect(surface).not.toBe('');
    document.querySelectorAll('.data-table tbody tr').forEach((row, i) => {
      const bg = style(row).backgroundColor;
      if (i % 2 === 1) expect(bg, `row ${i + 1}`).toBe(surface);
      else expect(bg, `row ${i + 1}`).not.toBe(surface);
    });
  });
});

describe('Skeleton and accessibility', () => {
  it('@keyframes shimmer moves the background and every .skeleton runs it forever', () => {
    loadPage();
    const frames = allRules().find((r) => r.constructor.name === 'CSSKeyframesRule' && r.name === 'shimmer');
    expect(frames, '@keyframes shimmer').toBeTruthy();
    const positions = [...frames.cssRules].map((f) => f.style.backgroundPosition).filter(Boolean);
    expect(new Set(positions).size).toBeGreaterThanOrEqual(2);
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBe(4);
    skeletons.forEach((el, i) => {
      const s = style(el);
      const animation = `${s.animation} ${s.animationName} ${s.animationIterationCount}`;
      expect(animation, `skeleton ${i + 1}`).toMatch(/shimmer/);
      expect(animation, `skeleton ${i + 1}`).toMatch(/infinite/);
    });
  });

  it('@media (prefers-reduced-motion: reduce) turns the skeleton animation off', () => {
    loadPage();
    const off = mediaRules(/prefers-reduced-motion:\s*reduce/).flatMap((m) => [...m.cssRules])
      .filter((r) => /\.skeleton\b/.test(r.selectorText || ''))
      .some((r) => /^none\b/.test(r.style.animation || r.style.animationName || ''));
    expect(off).toBe(true);
  });

  it('the skip link is hidden above the window and comes down on :focus', () => {
    loadPage();
    const s = style('.skip-link');
    expect(s.position).toBe('absolute');
    expect(px(s.top)).toBeLessThan(0);
    const focus = allRules().filter((r) => /\.skip-link:focus\b/.test(r.selectorText || ''));
    expect(focus.some((r) => r.style.top !== '' && px(r.style.top) >= 0)).toBe(true);
  });
});
