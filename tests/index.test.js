import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 4.1 — Restaurant Menu', () => {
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
  const ownText = (li) =>
    [...li.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  const listAfter = (headingText) => {
    const h2 = [...doc.body.querySelectorAll('h2')].find((h) => text(h).includes(headingText));
    return h2?.nextElementSibling ?? null;
  };
  const categories = () => {
    const menu = listAfter('Our Menu');
    return menu?.matches('ul') ? [...menu.children].filter((el) => el.matches('li')) : [];
  };

  it('lists the three categories in a ul right after "Our Menu"', () => {
    expect(categories().map(ownText)).toEqual(['Appetizers', 'Main Courses', 'Desserts']);
  });

  it('nests a ul of dishes inside every category li', () => {
    const cats = categories();
    expect(cats.length).toBe(3);
    for (const li of cats) expect(kids(li, 'UL')[0] ?? null, ownText(li)).not.toBeNull();
  });

  it('puts every dish in its own li of the nested list', () => {
    const dishes = categories().map((li) => kids(kids(li, 'UL')[0], 'LI').map(text));
    expect(dishes).toEqual([
      ['Bruschetta — $8', 'Caprese Salad — $10', 'Garlic Bread — $6'],
      ['Margherita Pizza — $14', 'Spaghetti Carbonara — $16', 'Grilled Salmon — $22'],
      ['Tiramisu — $9', 'Panna Cotta — $8', 'Gelato (3 scoops) — $7'],
    ]);
  });

  it('numbers the recipe with an ol right after its heading', () => {
    const list = listAfter('Carbonara Recipe');
    expect(list?.tagName).toBe('OL');
  });

  it('keeps all six recipe steps in order', () => {
    const steps = kids(listAfter('Carbonara Recipe'), 'LI').map(text);
    expect(steps.length).toBe(6);
    expect(steps[0]).toBe('Boil spaghetti in salted water until al dente');
    expect(steps[5]).toBe('Serve immediately with extra pecorino');
  });

  it('describes the allergens with a dl of four dt terms', () => {
    const dl = listAfter('Allergen Guide');
    expect(dl?.tagName).toBe('DL');
    expect([...dl.querySelectorAll('dt')].map(text)).toEqual([
      'GF — Gluten Free',
      'V — Vegan',
      'DF — Dairy Free',
      'N — Contains Nuts',
    ]);
  });

  it('follows every dt with its dd description', () => {
    const dts = [...doc.body.querySelectorAll('dl > dt')];
    expect(dts.length).toBe(4);
    const descriptions = dts.map((dt) => (dt.nextElementSibling?.matches('dd') ? text(dt.nextElementSibling) : null));
    expect(descriptions).toEqual([
      'Dish contains no wheat, barley, or rye',
      'Contains no animal products',
      'Contains no milk or milk derivatives',
      'May contain tree nuts or peanuts',
    ]);
  });

  it('leaves no loose text directly in body', () => {
    expect(doc.body.querySelectorAll('li').length).toBeGreaterThanOrEqual(15);
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
