import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const text = (el) => (el?.textContent ?? '').trim();

describe('Exercise 9.1 — Registration Form', () => {
  let doc, form, fields;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
    form = doc.querySelector('form');
    fields = form ? [...form.querySelectorAll('input')] : [];
  });

  it('sends the form to an address with the post method', () => {
    expect(form).not.toBeNull();
    expect((form.getAttribute('action') ?? '').trim()).not.toBe('');
    expect((form.getAttribute('method') ?? '').trim().toLowerCase()).toBe('post');
  });

  it('groups the fields in a fieldset with a legend', () => {
    const fieldset = form?.querySelector('fieldset');
    expect(fieldset).not.toBeNull();
    const legend = fieldset.querySelector('legend');
    expect(text(legend)).not.toBe('');
    expect(fieldset.firstElementChild).toBe(legend);
  });

  it('has a text field for the full name', () => {
    expect(form?.querySelector('fieldset input[type="text"]')).not.toBeNull();
  });

  it('has an email field', () => {
    expect(form?.querySelector('fieldset input[type="email"]')).not.toBeNull();
  });

  it('has a password field that hides the typed text', () => {
    expect(form?.querySelector('fieldset input[type="password"]')).not.toBeNull();
  });

  it('has a date field for the birthday', () => {
    expect(form?.querySelector('fieldset input[type="date"]')).not.toBeNull();
  });

  it('gives every field its own non-empty name', () => {
    expect(fields.length).toBeGreaterThanOrEqual(4);
    const names = fields.map((input) => (input.getAttribute('name') ?? '').trim());
    expect(names.filter((name) => name === ''), 'a field without name').toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });

  it('gives every field a unique id', () => {
    expect(fields.length).toBeGreaterThanOrEqual(4);
    const ids = fields.map((input) => input.id.trim());
    expect(ids.filter((id) => id === ''), 'a field without id').toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('labels every field with a label whose for matches its id', () => {
    expect(fields.length).toBeGreaterThanOrEqual(4);
    for (const input of fields) {
      const label = input.id ? form.querySelector(`label[for="${input.id}"]`) : null;
      expect(label, `no <label for="${input.id}"> for the ${input.type} field`).not.toBeNull();
      expect(text(label)).not.toBe('');
    }
  });

  it('points every label at a field that exists', () => {
    const labels = [...(form?.querySelectorAll('label') ?? [])];
    expect(labels.length).toBeGreaterThanOrEqual(4);
    for (const label of labels) {
      const target = doc.getElementById(label.getAttribute('for') ?? '');
      expect(target, `label "${text(label)}" points nowhere`).not.toBeNull();
    }
  });

  it('ends the form with a submit button that has text', () => {
    const button = form?.querySelector('button[type="submit"]');
    expect(button).not.toBeNull();
    expect(text(button)).not.toBe('');
  });
});
