import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, so getComputedStyle shows what really applies.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const style = (el) => getComputedStyle(el);
const classes = (el) => [...el.classList].sort().join(' ');

// Every selector of every rule in styles.css, one entry per comma-separated part.
function selectors() {
  const list = [];
  for (const rule of document.styleSheets[0].cssRules) {
    if (!rule.selectorText) continue;
    for (const s of rule.selectorText.split(',')) list.push(s.trim().replace(/\s+/g, ' '));
  }
  return list;
}

const OLD_CLASSES = ['sidebar-title', 'sidebar-nav', 'sidebar-nav-item', 'active', 'featured', 'card-title', 'card-text', 'btn-primary-lg', 'btn-secondary-sm'];

describe('BEM class names in index.html', () => {
  beforeEach(() => loadPage());

  it('the sidebar uses sidebar__title, sidebar__nav, sidebar__item and sidebar__link', () => {
    expect($('h2.sidebar__title')?.textContent.trim()).toBe('Navigation');
    expect($('.sidebar > ul.sidebar__nav')).not.toBeNull();
    const items = $$('.sidebar__nav > li');
    expect(items).toHaveLength(3);
    for (const li of items) {
      expect(li.classList.contains('sidebar__item')).toBe(true);
      expect(li.querySelectorAll('a.sidebar__link')).toHaveLength(1);
    }
  });

  it('only the Dashboard item carries the sidebar__item--active modifier', () => {
    const active = $$('.sidebar__item--active');
    expect(active).toHaveLength(1);
    expect(active[0].classList.contains('sidebar__item')).toBe(true);
    expect(active[0].textContent.trim()).toBe('Dashboard');
  });

  it('both cards use card__title and card__text, the first one has card--featured', () => {
    const cards = $$('.content > .card');
    expect(cards).toHaveLength(2);
    expect(classes(cards[0])).toBe('card card--featured');
    expect(classes(cards[1])).toBe('card');
    for (const card of cards) {
      expect(card.querySelector('h3')?.className).toBe('card__title');
      expect(card.querySelector('p')?.className).toBe('card__text');
    }
  });

  it('the buttons are btn with a color modifier and a size modifier', () => {
    const buttons = $$('.card button');
    expect(buttons).toHaveLength(2);
    expect(classes(buttons[0])).toBe('btn btn--lg btn--primary');
    expect(classes(buttons[1])).toBe('btn btn--secondary btn--sm');
  });

  it('none of the old class names is left in the HTML', () => {
    for (const name of OLD_CLASSES) expect($$(`.${name}`), name).toHaveLength(0);
  });
});

describe('BEM selectors in styles.css', () => {
  beforeEach(() => loadPage());

  it('the CSS has rules for the new blocks, elements and modifiers and none for the old names', () => {
    const list = selectors();
    for (const s of ['.sidebar__title', '.sidebar__nav', '.sidebar__item', '.sidebar__link', '.card--featured', '.card__title', '.card__text', '.btn', '.btn--primary', '.btn--secondary', '.btn--lg', '.btn--sm']) {
      expect(list, s).toContain(s);
    }
    for (const name of OLD_CLASSES) {
      expect(list.filter((s) => new RegExp(`\\.${name}(?![\\w-])`).test(s)), name).toHaveLength(0);
    }
  });

  it('selectors are flat: at most two parts and no two classes glued together', () => {
    const list = selectors().filter((s) => s.startsWith('.'));
    expect(list.length).toBeGreaterThanOrEqual(12);
    for (const s of list) {
      const parts = s.split(/\s*[ >+~]\s*/);
      expect(parts.length, s).toBeLessThanOrEqual(2);
      for (const part of parts) expect(part, s).not.toMatch(/\.[\w-]+\./);
    }
  });
});

describe('The page looks the same after the rename', () => {
  beforeEach(() => loadPage());

  it('sidebar links are blocks without underline, the active one stands out', () => {
    expect(style($('.sidebar__nav')).listStyleType || style($('.sidebar__nav')).listStyle).toMatch(/none/);
    const links = $$('.sidebar__link');
    expect(links).toHaveLength(3);
    for (const a of links) {
      expect(style(a).display).toBe('block');
      expect(style(a).textDecoration || style(a).textDecorationLine).toMatch(/none/);
    }
    expect(style(links[0]).color).not.toBe(style(links[1]).color);
    expect(style(links[1]).color).toBe(style(links[2]).color);
  });

  it('the featured card has its own border, background and title color', () => {
    const [featured, regular] = $$('.content > .card');
    expect(style(featured).borderTopColor).not.toBe(style(regular).borderTopColor);
    expect(style(featured).backgroundColor).not.toBe(style(regular).backgroundColor);
    expect(style(featured.querySelector('.card__title')).color).not.toBe(style(regular.querySelector('.card__title')).color);
    expect(style(regular.querySelector('.card__title')).fontSize).toBe('20px');
    expect(style(regular.querySelector('.card__text')).lineHeight).toBe('1.5');
  });

  it('the buttons differ in color and size but share the base button style', () => {
    const [primary, secondary] = $$('.card .btn');
    expect(secondary).toBeDefined();
    for (const b of [primary, secondary]) {
      expect(style(b).cursor).toBe('pointer');
      expect(style(b).borderTopStyle).toBe('none');
    }
    expect(style(primary).backgroundColor).not.toBe(style(secondary).backgroundColor);
    expect(style(primary).fontSize).toBe('16px');
    expect(style(secondary).fontSize).toBe('14px');
  });
});
