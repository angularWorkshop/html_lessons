import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
// A direct child of body with this tag (happy-dom has no :scope).
const childOf = (el, tag) => [...(el?.children ?? [])].find((c) => c.tagName.toLowerCase() === tag) ?? null;
const tagsOf = (el) => [...(el?.children ?? [])].map((child) => child.tagName.toLowerCase());

describe('Exercise 12.1 — Semantic Blog', () => {
  let body;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    body = document.body;
  });

  it('opens the page with a header that holds the site title', () => {
    const header = childOf(body, 'header');
    expect(header).not.toBeNull();
    expect(text(header.querySelector('h1'))).toBe('Tech Blog');
  });

  it('puts the menu in a nav inside the header', () => {
    const nav = childOf(body, 'header')?.querySelector('nav') ?? null;
    expect(nav).not.toBeNull();
    expect(nav.querySelectorAll('ul > li > a')).toHaveLength(3);
  });

  it('has exactly one main right inside body', () => {
    expect(body.querySelectorAll('main')).toHaveLength(1);
    expect(childOf(body, 'main')).not.toBeNull();
  });

  it('wraps each of the two posts in an article inside main', () => {
    const articles = [...body.querySelectorAll('main > article')];
    expect(articles).toHaveLength(2);
    expect(articles.map((a) => text(a.querySelector('h2')))).toEqual([
      'Getting Started with HTML5',
      'CSS Grid vs Flexbox',
    ]);
  });

  it('marks the date of every post with time and datetime', () => {
    const articles = [...body.querySelectorAll('main > article')];
    expect(articles).toHaveLength(2);
    for (const article of articles) {
      const time = article.querySelector('time[datetime]');
      expect(time, `no <time datetime> in "${text(article.querySelector('h2'))}"`).not.toBeNull();
      expect(time.getAttribute('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('gives each time the same date as its visible text', () => {
    const times = [...body.querySelectorAll('main > article time')];
    expect(times.map((t) => t.getAttribute('datetime'))).toEqual(['2024-03-15', '2024-03-10']);
    expect(times.map(text)).toEqual(['March 15, 2024', 'March 10, 2024']);
  });

  it('moves the author note into an aside outside main', () => {
    const aside = childOf(body, 'aside');
    expect(aside).not.toBeNull();
    expect(text(aside.querySelector('h2'))).toBe('About the Author');
    expect(body.querySelector('main aside')).toBeNull();
  });

  it('closes the page with a footer that holds the copyright', () => {
    const footer = childOf(body, 'footer');
    expect(footer).not.toBeNull();
    expect(text(footer)).toContain('2024 Tech Blog');
  });

  it('keeps the page parts in order: header, main, aside, footer', () => {
    expect(tagsOf(body)).toEqual(['header', 'main', 'aside', 'footer']);
  });

  it('leaves no div on the page', () => {
    expect(body.querySelector('header')).not.toBeNull();
    expect(body.querySelectorAll('div')).toHaveLength(0);
  });
});
