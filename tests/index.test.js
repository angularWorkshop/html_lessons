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
const each = (selector) => [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el));

describe('Exercise 23.2 — Card with Pinned Button', () => {
  beforeEach(() => loadPage());

  it('puts the three plans side by side', () => {
    expect(style('.cards').display).toBe('flex');
    expect(['', 'row']).toContain(style('.cards').flexDirection);
  });

  it('separates the plans with a gap', () => {
    expect(style('.cards').display).toBe('flex');
    expect(hasGap('.cards')).toBe(true);
  });

  it('stretches every card to the height of the tallest one', () => {
    expect(style('.cards').display).toBe('flex');
    expect(['', 'normal', 'stretch']).toContain(style('.cards').alignItems);
    for (const s of each('.card')) expect(['', 'auto', 'normal', 'stretch']).toContain(s.alignSelf);
  });

  it('shares the row width between the cards', () => {
    const cards = each('.card');
    expect(cards).toHaveLength(3);
    for (const s of cards) expect(Number(s.flexGrow)).toBeGreaterThan(0);
  });

  it('makes each card a flex container', () => {
    for (const s of each('.card')) expect(s.display).toBe('flex');
  });

  it('stacks the card content in a column', () => {
    for (const s of each('.card')) {
      expect(s.display).toBe('flex');
      expect(s.flexDirection).toBe('column');
    }
  });

  it('keeps the button as the last item of every card', () => {
    for (const card of document.querySelectorAll('.card')) {
      expect(card.lastElementChild?.classList.contains('card__button')).toBe(true);
    }
    expect(style('.card').flexDirection).toBe('column');
  });

  it('pins the button to the bottom with an automatic top margin', () => {
    expect(style('.card').flexDirection).toBe('column');
    for (const s of each('.card__button')) expect(s.marginTop).toBe('auto');
  });
});
