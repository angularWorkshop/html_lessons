import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const text = (el) => (el?.textContent ?? '').trim();
const attr = (el, name) => (el?.getAttribute(name) ?? '').trim();

describe('Exercise 9.2 — Feedback Form', () => {
  let doc, form, groups, fields;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
    form = doc.querySelector('form');
    groups = form ? [...form.querySelectorAll('fieldset')] : [];
    fields = form ? [...form.querySelectorAll('input, select, textarea')] : [];
  });

  it('splits the form into two fieldsets, each starting with a legend', () => {
    expect(groups.length).toBeGreaterThanOrEqual(2);
    for (const group of groups) {
      const legend = group.firstElementChild;
      expect(legend?.tagName).toBe('LEGEND');
      expect(text(legend)).not.toBe('');
    }
  });

  it('asks for the name and the email in the first fieldset', () => {
    expect(groups.length).toBeGreaterThanOrEqual(2);
    const first = groups[0];
    expect(first.querySelector('input[type="text"]')).not.toBeNull();
    expect(first.querySelector('input[type="email"]')).not.toBeNull();
  });

  it('puts the department dropdown and the message box in the second fieldset', () => {
    expect(groups.length).toBeGreaterThanOrEqual(2);
    const second = groups[1];
    expect(second.querySelector('select')).not.toBeNull();
    expect(second.querySelector('textarea')).not.toBeNull();
  });

  it('groups the dropdown options into at least two labeled optgroups', () => {
    const optgroups = [...(form?.querySelectorAll('select > optgroup') ?? [])];
    expect(optgroups.length).toBeGreaterThanOrEqual(2);
    for (const group of optgroups) expect(attr(group, 'label')).not.toBe('');
  });

  it('gives every optgroup at least two options with a value', () => {
    const optgroups = [...(form?.querySelectorAll('select > optgroup') ?? [])];
    expect(optgroups.length).toBeGreaterThanOrEqual(2);
    for (const group of optgroups) {
      const options = [...group.querySelectorAll('option')];
      expect(options.length).toBeGreaterThanOrEqual(2);
      for (const option of options) {
        expect(attr(option, 'value')).not.toBe('');
        expect(text(option)).not.toBe('');
      }
    }
  });

  it('has a checkbox for the privacy policy', () => {
    expect(form?.querySelector('input[type="checkbox"]')).not.toBeNull();
  });

  it('gives every field its own non-empty name', () => {
    expect(fields.length).toBeGreaterThanOrEqual(5);
    const names = fields.map((field) => attr(field, 'name'));
    expect(names.filter((name) => name === ''), 'a field without name').toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });

  it('labels every field with a label whose for matches its id', () => {
    expect(fields.length).toBeGreaterThanOrEqual(5);
    for (const field of fields) {
      const id = field.id.trim();
      expect(id, `a ${field.tagName.toLowerCase()} without id`).not.toBe('');
      const label = form.querySelector(`label[for="${id}"]`);
      expect(label, `no <label for="${id}">`).not.toBeNull();
      expect(text(label)).not.toBe('');
    }
  });

  it('points every label at a field that exists', () => {
    const labels = [...(form?.querySelectorAll('label') ?? [])];
    expect(labels.length).toBeGreaterThanOrEqual(5);
    for (const label of labels) {
      expect(doc.getElementById(attr(label, 'for')), `label "${text(label)}" points nowhere`).not.toBeNull();
    }
  });

  it('keeps the submit button after all the fields', () => {
    const button = form?.querySelector('button[type="submit"]');
    expect(button).not.toBeNull();
    expect(fields.length).toBeGreaterThanOrEqual(5);
    const last = fields[fields.length - 1];
    expect(last.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
