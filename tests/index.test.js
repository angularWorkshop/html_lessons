import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const field = (id) => document.getElementById(id);
const attr = (el, name) => (el?.getAttribute(name) ?? '').trim();

// Puts a value into a field and asks the browser whether the field accepts it.
function accepts(id, value) {
  const el = field(id);
  el.value = value;
  return el.checkValidity();
}

describe('Exercise 10.1 — Order Form Validation', () => {
  beforeEach(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
  });

  it('requires the full name', () => {
    expect(field('full-name')?.hasAttribute('required')).toBe(true);
  });

  it('requires the email and keeps it an email field', () => {
    expect(field('email')?.hasAttribute('required')).toBe(true);
    expect(attr(field('email'), 'type')).toBe('email');
  });

  it('requires the postal code', () => {
    expect(field('postal-code')?.hasAttribute('required')).toBe(true);
    expect(accepts('postal-code', '')).toBe(false);
  });

  it('accepts a postal code of exactly five digits and nothing else', () => {
    expect(attr(field('postal-code'), 'pattern')).not.toBe('');
    expect(accepts('postal-code', '10115')).toBe(true);
    expect(accepts('postal-code', '00501')).toBe(true);
    for (const bad of ['1011', '101155', '1O115', 'abcde', '10 15']) {
      expect(accepts('postal-code', bad), `"${bad}" should be rejected`).toBe(false);
    }
  });

  it('explains the postal code format in a title', () => {
    expect(attr(field('postal-code'), 'pattern')).not.toBe('');
    expect(attr(field('postal-code'), 'title').length).toBeGreaterThan(5);
  });

  it('requires a quantity between 1 and 99', () => {
    const quantity = field('quantity');
    expect(attr(quantity, 'type')).toBe('number');
    expect(quantity.hasAttribute('required')).toBe(true);
    expect(Number(attr(quantity, 'min'))).toBe(1);
    expect(Number(attr(quantity, 'max'))).toBe(99);
  });

  it('rejects quantities outside 1 to 99', () => {
    expect(field('quantity')?.hasAttribute('min')).toBe(true);
    expect(accepts('quantity', '1')).toBe(true);
    expect(accepts('quantity', '99')).toBe(true);
    expect(accepts('quantity', '0')).toBe(false);
    expect(accepts('quantity', '100')).toBe(false);
  });

  it('asks for at least 10 characters in the notes but keeps them optional', () => {
    const notes = field('notes');
    expect(notes?.tagName).toBe('TEXTAREA');
    expect(Number(attr(notes, 'minlength'))).toBe(10);
    expect(notes.hasAttribute('required')).toBe(false);
  });

  it('lets only the draft button skip the checks', () => {
    const draft = document.querySelector('button[value="draft"]');
    const order = [...document.querySelectorAll('button[type="submit"]')].find((b) => b !== draft);
    expect(draft?.hasAttribute('formnovalidate')).toBe(true);
    expect(order).toBeDefined();
    expect(order.hasAttribute('formnovalidate')).toBe(false);
    expect(document.querySelector('form').hasAttribute('novalidate')).toBe(false);
  });

  it('blocks an empty order', () => {
    expect(document.querySelectorAll('form [required]').length).toBe(4);
    expect(document.querySelector('form').checkValidity()).toBe(false);
  });
});
