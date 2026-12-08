import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 6.1 — Photo Gallery', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const SEEDS = ['mountain', 'ocean', 'forest', 'desert', 'waterfall', 'aurora'];
  const CAPTIONS = [
    'Mountain landscape at sunrise',
    'Ocean waves crashing on a rocky coastline',
    'Dense green forest with sunlight filtering through trees',
    'Sand dunes stretching to the horizon at golden hour',
    'Majestic waterfall cascading into a turquoise pool',
    'Northern lights dancing over a frozen lake',
  ];
  const figures = () => [...doc.body.querySelectorAll('figure')];
  const imgs = () => [...doc.body.querySelectorAll('img')];

  it('wraps each of the six photos in its own figure with one img and one figcaption', () => {
    const figs = figures();
    expect(figs.length).toBe(6);
    for (const fig of figs) {
      expect(fig.querySelectorAll('img').length).toBe(1);
      expect(fig.querySelectorAll('figcaption').length).toBe(1);
    }
  });

  it('keeps the photos in the original order, one per figure', () => {
    expect(figures().map((fig) => fig.querySelector('img')?.getAttribute('src'))).toEqual(
      SEEDS.map((seed) => `https://picsum.photos/seed/${seed}/800/600`),
    );
  });

  it('moves each caption text into figcaption', () => {
    expect(figures().map((fig) => text(fig.querySelector('figcaption')))).toEqual(CAPTIONS);
  });

  it('describes every photo with a non-empty alt', () => {
    const alts = imgs().map((img) => (img.getAttribute('alt') ?? '').trim());
    expect(alts.length).toBe(6);
    for (const alt of alts) expect(alt.length).toBeGreaterThanOrEqual(5);
  });

  it('gives every photo a different alt', () => {
    const alts = imgs().map((img) => (img.getAttribute('alt') ?? '').trim().toLowerCase());
    expect(alts.length).toBe(6);
    expect(new Set(alts).size).toBe(6);
  });

  it('sets width="800" and height="600" on every photo', () => {
    const sizes = imgs().map((img) => [img.getAttribute('width'), img.getAttribute('height')]);
    expect(sizes).toEqual(Array(6).fill(['800', '600']));
  });

  it('lazy-loads photos 3 to 6 but not the first two', () => {
    const loading = imgs().map((img) => img.getAttribute('loading'));
    expect(loading.length).toBe(6);
    expect(loading.slice(0, 2)).not.toContain('lazy');
    expect(loading.slice(2)).toEqual(['lazy', 'lazy', 'lazy', 'lazy']);
  });

  it('leaves no loose text directly in body', () => {
    expect(figures().length).toBeGreaterThan(0);
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
