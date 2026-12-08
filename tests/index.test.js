import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 7.1 — Schedule Table', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const kids = (el, tag) => [...(el?.children ?? [])].filter((c) => c.tagName === tag);
  const table = () => doc.body.querySelector('table');
  const part = (tag) => kids(table(), tag)[0] ?? null;
  const rows = (tag) => kids(part(tag), 'TR');
  const cells = (tr) => [...tr.children].filter((c) => c.tagName === 'TH' || c.tagName === 'TD');
  const span = (cell, name) => Number(cell.getAttribute(name) ?? 1) || 1;

  // Lays the body rows out on a grid, taking colspan and rowspan into account.
  const grid = () => {
    const out = [];
    rows('TBODY').forEach((tr, r) => {
      out[r] ??= [];
      let c = 0;
      for (const cell of cells(tr)) {
        while (out[r][c] !== undefined) c++;
        for (let dr = 0; dr < span(cell, 'rowspan'); dr++) {
          for (let dc = 0; dc < span(cell, 'colspan'); dc++) {
            out[r + dr] ??= [];
            out[r + dr][c + dc] = text(cell);
          }
        }
        c += span(cell, 'colspan');
      }
    });
    return out;
  };

  it('names the table with a caption', () => {
    expect(text(table()?.querySelector('caption'))).toBe('Fall 2024 — Weekly Class Schedule');
  });

  it('splits the table into thead, tbody and tfoot', () => {
    expect(part('THEAD')).not.toBeNull();
    expect(part('TBODY')).not.toBeNull();
    expect(part('TFOOT')).not.toBeNull();
    expect(rows('THEAD').length).toBe(1);
    expect(rows('TBODY').length).toBe(5);
  });

  it('heads the six columns with th scope="col"', () => {
    const head = rows('THEAD')[0];
    expect(head).toBeTruthy();
    const ths = cells(head);
    expect(ths.map(text)).toEqual(['Time', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    for (const th of ths) {
      expect(th.tagName).toBe('TH');
      expect(th.getAttribute('scope')).toBe('col');
    }
  });

  it('starts every body row with a th scope="row" time', () => {
    const firsts = rows('TBODY').map((tr) => cells(tr)[0]);
    expect(firsts.map(text)).toEqual(['09:00', '10:00', '11:00', '12:00', '13:00']);
    for (const th of firsts) {
      expect(th.tagName).toBe('TH');
      expect(th.getAttribute('scope')).toBe('row');
    }
  });

  it('stretches Friday Art over two hours with rowspan="2"', () => {
    const art = [...part('TBODY')?.querySelectorAll('td') ?? []].find((td) => text(td) === 'Art');
    expect(art?.getAttribute('rowspan')).toBe('2');
    expect(cells(rows('TBODY')[2] ?? doc.createElement('tr')).length).toBe(5);
  });

  it('stretches Lunch over all five day columns with colspan="5"', () => {
    const lunch = [...part('TBODY')?.querySelectorAll('td') ?? []].find((td) => text(td) === 'Lunch');
    expect(lunch?.getAttribute('colspan')).toBe('5');
  });

  it('puts the total in tfoot across all six columns', () => {
    const cell = cells(rows('TFOOT')[0] ?? doc.createElement('tr'))[0];
    expect(text(cell)).toBe('Total: 22 class hours per week');
    expect(cell.getAttribute('colspan')).toBe('6');
  });

  it('fills a full 5 × 6 grid with the right lessons', () => {
    expect(grid()).toEqual([
      ['09:00', 'Math', 'English', 'Math', 'English', 'Math'],
      ['10:00', 'Physics', 'History', 'Physics', 'History', 'Art'],
      ['11:00', 'Chemistry', 'Geography', 'Chemistry', 'Geography', 'Art'],
      ['12:00', 'Lunch', 'Lunch', 'Lunch', 'Lunch', 'Lunch'],
      ['13:00', 'PE', 'Music', 'PE', 'Music', 'Free Study'],
    ]);
  });

  it('leaves no loose text directly in body', () => {
    expect(table()).not.toBeNull();
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
