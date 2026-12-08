import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 1.2 — Meta Tags and SEO', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const content = (selector) => (doc.head.querySelector(selector)?.getAttribute('content') ?? '').trim();

  it('describes the page for search results in more than 10 characters', () => {
    expect(doc.head.querySelector('meta[name="description"]')).not.toBeNull();
    expect(content('meta[name="description"]').length).toBeGreaterThan(10);
  });

  it('gives the share card a title', () => {
    expect(doc.head.querySelector('meta[property="og:title"]')).not.toBeNull();
    expect(content('meta[property="og:title"]').length).toBeGreaterThan(0);
  });

  it('gives the share card a description', () => {
    expect(doc.head.querySelector('meta[property="og:description"]')).not.toBeNull();
    expect(content('meta[property="og:description"]').length).toBeGreaterThan(0);
  });

  it('points the share card to an image by a full address', () => {
    expect(content('meta[property="og:image"]')).toMatch(/^https?:\/\/\S+/);
  });

  it('gives the share card the full page address', () => {
    expect(content('meta[property="og:url"]')).toMatch(/^https?:\/\/\S+/);
  });

  it('marks the share card as a website', () => {
    expect(content('meta[property="og:type"]')).toBe('website');
  });

  it('links a tab icon with an address', () => {
    const link = doc.head.querySelector('link[rel="icon"]');
    expect(link).not.toBeNull();
    expect((link.getAttribute('href') ?? '').trim().length).toBeGreaterThan(0);
  });

  it('sets the browser theme color', () => {
    expect(content('meta[name="theme-color"]')).toMatch(/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\(.+\)|[a-z]+)$/i);
  });

  it('keeps all new tags in head, none in body', () => {
    expect(doc.head.querySelectorAll('meta[property^="og:"]').length).toBeGreaterThanOrEqual(5);
    expect(doc.body.querySelectorAll('meta, link').length).toBe(0);
  });
});
