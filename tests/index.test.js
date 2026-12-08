import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>, so getComputedStyle sees the cascade.
function loadPage() {
  window.happyDOM.setViewport({ width: 1024, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}
const style = (el) => getComputedStyle(typeof el === 'string' ? document.querySelector(el) : el);
const px = (value) => parseFloat(value) || 0;
const painted = (color) => Boolean(color) && !/^(transparent|rgba\(0,\s*0,\s*0,\s*0\)|none|initial)$/i.test(color.trim());
const transitionOf = (s) => `${s.transition || ''} ${s.transitionProperty || ''}`;

// Style rules whose selector matches the pattern (pseudo-elements and :checked are read from CSSOM).
function rules(pattern) {
  return [...document.styleSheets[0].cssRules].filter((r) => r.selectorText && pattern.test(r.selectorText));
}
const contentSet = (value) => Boolean(value) && value !== 'none' && value !== 'normal';

function expectHiddenButThere(input, name) {
  const s = style(input);
  expect(s.opacity, `${name}: opacity`).not.toBe('');
  expect(Number(s.opacity), `${name}: opacity`).toBe(0);
  expect(s.position, `${name}: position`).toBe('absolute');
  expect(s.display, `${name}: display`).not.toBe('none');
}

describe('Checkboxes', () => {
  it('the native checkboxes and the toggle input are hidden with appearance: none but stay on the page', () => {
    loadPage();
    const inputs = document.querySelectorAll('.checkbox__input, .toggle__input');
    expect(inputs.length).toBe(3);
    inputs.forEach((input, i) => {
      expect(style(input).appearance, `input ${i + 1}: appearance`).toBe('none');
      expectHiddenButThere(input, `input ${i + 1}`);
    });
  });

  it('the checkbox box is a square with a border and position: relative', () => {
    loadPage();
    for (const box of document.querySelectorAll('.checkbox__box')) {
      const s = style(box);
      expect(px(s.width)).toBeGreaterThan(0);
      expect(s.height).toBe(s.width);
      expect(px(s.borderTopWidth)).toBeGreaterThan(0);
      expect(s.position).toBe('relative');
    }
  });

  it('a ticked checkbox fills its box with a color and changes the border color', () => {
    loadPage();
    const [off, on] = document.querySelectorAll('.checkbox__box');
    const offStyle = { bg: style(off).backgroundColor, border: style(off).borderTopColor };
    expect(painted(style(on).backgroundColor)).toBe(true);
    expect(style(on).backgroundColor).not.toBe(offStyle.bg);
    expect(style(on).borderTopColor).not.toBe(offStyle.border);
    // Ticking the first checkbox gives its box the same look.
    document.querySelector('.checkbox__input').checked = true;
    expect(style(off).backgroundColor).toBe(style(on).backgroundColor);
  });

  it('a ticked checkbox draws a check mark with ::before (content, position: absolute)', () => {
    loadPage();
    const found = rules(/\.checkbox__input:checked\s*\+\s*\.checkbox__box::?before/);
    expect(found.length).toBeGreaterThan(0);
    expect(found.some((r) => contentSet(r.style.content))).toBe(true);
    expect(found.some((r) => r.style.position === 'absolute')).toBe(true);
  });
});

describe('Toggle switch', () => {
  it('the slider is a rounded track, wider than tall, with a background and position: relative', () => {
    loadPage();
    const s = style('.toggle__slider');
    expect(px(s.height)).toBeGreaterThan(0);
    expect(px(s.width)).toBeGreaterThan(px(s.height));
    expect(px(s.borderRadius) || px(s.borderTopLeftRadius)).toBeGreaterThan(0);
    expect(painted(s.backgroundColor)).toBe(true);
    expect(s.position).toBe('relative');
  });

  it('the knob is a round .toggle__slider::before placed inside the track', () => {
    loadPage();
    const [knob] = rules(/^\.toggle__slider::?before$/);
    expect(knob, '.toggle__slider::before rule').toBeTruthy();
    expect(contentSet(knob.style.content)).toBe(true);
    expect(knob.style.position).toBe('absolute');
    expect(px(knob.style.width)).toBeGreaterThan(0);
    expect(knob.style.height).toBe(knob.style.width);
    const radius = knob.style.borderRadius;
    expect(radius === '50%' || px(radius) >= px(knob.style.width) / 2, `border-radius ${radius}`).toBe(true);
  });

  it('turning the toggle on colors the track and moves the knob to the right', () => {
    loadPage();
    const offBg = style('.toggle__slider').backgroundColor;
    document.querySelector('.toggle__input').checked = true;
    expect(painted(style('.toggle__slider').backgroundColor)).toBe(true);
    expect(style('.toggle__slider').backgroundColor).not.toBe(offBg);
    const moves = rules(/\.toggle__input:checked\s*\+\s*\.toggle__slider::?before/).map((r) => r.style.transform);
    expect(moves.some((t) => /translateX\(\s*[1-9]/.test(t || '')), `transform: ${moves.join(', ')}`).toBe(true);
  });

  it('the box, the track and the knob change smoothly with transition', () => {
    loadPage();
    expect(transitionOf(style('.checkbox__box'))).toMatch(/background|all/);
    expect(transitionOf(style('.toggle__slider'))).toMatch(/background|all/);
    const knobTransition = rules(/^\.toggle__slider::?before$/).map((r) => `${r.style.transition} ${r.style.transitionProperty}`).join(' ');
    expect(knobTransition).toMatch(/transform|all/);
  });
});

describe('File upload', () => {
  it('the file input is hidden but not removed with display: none, and its label points to it', () => {
    loadPage();
    const input = document.querySelector('.file-upload__input');
    expectHiddenButThere(input, 'file input');
    expect(document.querySelector('.file-upload__label').getAttribute('for')).toBe(input.id);
  });

  it('the file label looks like a button: inline-block, padding, background, pointer cursor', () => {
    loadPage();
    const s = style('.file-upload__label');
    expect(s.display).toBe('inline-block');
    expect(px(s.paddingTop)).toBeGreaterThan(0);
    expect(px(s.paddingLeft)).toBeGreaterThan(0);
    expect(painted(s.backgroundColor)).toBe(true);
    expect(s.cursor).toBe('pointer');
  });
});
