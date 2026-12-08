import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, so getComputedStyle sees the cascade.
// Other <link> tags (the web font) are dropped: the tests do not need the network.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const style = (selector) => getComputedStyle(document.querySelector(selector));
const hasGap = (selector) => !['', 'normal', '0', '0px'].includes(style(selector).gap);

describe('Product landing: layout of every section', () => {
  beforeEach(() => loadPage());

  it('hero stacks its content in a flex column', () => {
    expect(style('.hero').display).toBe('flex');
    expect(style('.hero').flexDirection).toBe('column');
  });

  it('hero centers its content on both axes', () => {
    expect(style('.hero').display).toBe('flex');
    expect(style('.hero').alignItems).toBe('center');
    expect(style('.hero').justifyContent).toBe('center');
  });

  it('features sit in a grid of three equal columns', () => {
    expect(style('.features__grid').display).toBe('grid');
    expect(style('.features__grid').gridTemplateColumns.replace(/\s+/g, '')).toBe('repeat(3,1fr)');
    expect(document.querySelectorAll('.features__grid > .feature')).toHaveLength(3);
  });

  it('feature cards have a gap between them', () => {
    expect(style('.features__grid').display).toBe('grid');
    expect(hasGap('.features__grid')).toBe(true);
  });

  it('testimonials stand in one flex row with a gap', () => {
    expect(style('.testimonials__cards').display).toBe('flex');
    expect(['', 'row']).toContain(style('.testimonials__cards').flexDirection);
    expect(hasGap('.testimonials__cards')).toBe(true);
  });

  it('both testimonials grow to fill the row', () => {
    const cards = [...document.querySelectorAll('.testimonials__cards > .testimonial')];
    expect(cards).toHaveLength(2);
    for (const card of cards) expect(getComputedStyle(card).flexGrow).toBe('1');
  });

  it('signup form puts the field and the button in one flex row with a gap', () => {
    expect(style('.cta__form').display).toBe('flex');
    expect(['', 'row']).toContain(style('.cta__form').flexDirection);
    expect(hasGap('.cta__form')).toBe(true);
  });

  it('email field takes the free width of the form, the button does not', () => {
    expect(style('.cta__form input[type="email"]').flexGrow).toBe('1');
    expect(['', '0']).toContain(style('.cta__form button').flexGrow);
  });

  it('footer columns sit in a grid of three equal columns with a gap', () => {
    expect(style('.footer__grid').display).toBe('grid');
    expect(style('.footer__grid').gridTemplateColumns.replace(/\s+/g, '')).toBe('repeat(3,1fr)');
    expect(hasGap('.footer__grid')).toBe(true);
  });
});
