import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const text = (el) => (el?.textContent ?? '').trim();
const attr = (el, name) => (el?.getAttribute(name) ?? '').trim();
const all = (selector) => [...document.querySelectorAll(selector)];
// The label that focuses the element on click: <label for="id">.
const labelOf = (el) => all('label').find((label) => label.control === el && text(label) !== '');

describe('Exercise 11.1 — Survey Controls', () => {
  beforeEach(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
  });

  it('has at least three radio buttons sharing one name', () => {
    const radios = all('form input[type="radio"]');
    expect(radios.length).toBeGreaterThanOrEqual(3);
    const names = new Set(radios.map((radio) => attr(radio, 'name')));
    expect([...names]).toHaveLength(1);
    expect([...names][0]).not.toBe('');
  });

  it('gives every radio button its own value', () => {
    const radios = all('form input[type="radio"]');
    expect(radios.length).toBeGreaterThanOrEqual(3);
    const values = radios.map((radio) => attr(radio, 'value'));
    expect(values.filter((value) => value === '')).toEqual([]);
    expect(new Set(values).size).toBe(values.length);
  });

  it('lets only one radio button be picked at a time', () => {
    const radios = all('form input[type="radio"]');
    expect(radios.length).toBeGreaterThanOrEqual(3);
    radios[0].click();
    radios[1].click();
    expect(radios.filter((radio) => radio.checked)).toEqual([radios[1]]);
  });

  it('puts the radio buttons in a fieldset that starts with a legend', () => {
    const radios = all('form input[type="radio"]');
    expect(radios.length).toBeGreaterThanOrEqual(3);
    const group = radios[0].closest('fieldset');
    expect(group).not.toBeNull();
    for (const radio of radios) expect(radio.closest('fieldset')).toBe(group);
    expect(group.firstElementChild?.tagName).toBe('LEGEND');
    expect(text(group.firstElementChild)).not.toBe('');
  });

  it('has at least three checkboxes with values in their own fieldset with a legend', () => {
    const boxes = all('form input[type="checkbox"]');
    expect(boxes.length).toBeGreaterThanOrEqual(3);
    const group = boxes[0].closest('fieldset');
    expect(group).not.toBeNull();
    expect(group.querySelector('input[type="radio"]')).toBeNull();
    expect(group.firstElementChild?.tagName).toBe('LEGEND');
    for (const box of boxes) {
      expect(box.closest('fieldset')).toBe(group);
      expect(attr(box, 'name')).not.toBe('');
      expect(attr(box, 'value')).not.toBe('');
    }
  });

  it('labels every radio button and checkbox', () => {
    const choices = all('form input[type="radio"], form input[type="checkbox"]');
    expect(choices.length).toBeGreaterThanOrEqual(6);
    for (const choice of choices) {
      expect(labelOf(choice), `no <label for="${choice.id}"> with text`).toBeDefined();
    }
  });

  it('suggests brands from a datalist the text field points to', () => {
    const field = document.querySelector('form input[list]');
    expect(field).not.toBeNull();
    const list = document.getElementById(attr(field, 'list'));
    expect(list?.tagName).toBe('DATALIST');
    const options = [...list.querySelectorAll('option')].filter((o) => attr(o, 'value') !== '');
    expect(options.length).toBeGreaterThanOrEqual(3);
  });

  it('sends the brand under a name and labels its field', () => {
    const field = document.querySelector('form input[list]');
    expect(field).not.toBeNull();
    expect(attr(field, 'name')).not.toBe('');
    expect(labelOf(field)).toBeDefined();
  });

  it('shows survey progress at one half with a label', () => {
    const progress = document.querySelector('progress');
    expect(progress).not.toBeNull();
    const value = Number(attr(progress, 'value'));
    const max = Number(attr(progress, 'max'));
    expect(max).toBeGreaterThan(0);
    expect(value / max).toBe(0.5);
    expect(labelOf(progress)).toBeDefined();
  });

  it('shows the satisfaction score on a meter with a range', () => {
    const meter = document.querySelector('form meter');
    expect(meter).not.toBeNull();
    const [min, max, value] = ['min', 'max', 'value'].map((name) => Number(attr(meter, name)));
    expect(attr(meter, 'min')).not.toBe('');
    expect(attr(meter, 'max')).not.toBe('');
    expect(min).toBeLessThan(max);
    expect(value).toBeGreaterThanOrEqual(min);
    expect(value).toBeLessThanOrEqual(max);
  });

  it('labels the meter and gives it a text fallback', () => {
    const meter = document.querySelector('form meter');
    expect(meter).not.toBeNull();
    expect(labelOf(meter)).toBeDefined();
    expect(text(meter)).not.toBe('');
  });
});
