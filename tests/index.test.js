import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 2.1 — Business Card', () => {
  let doc;

  beforeAll(() => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = '';
    document.write(html);
    document.close();
    doc = document;
  });

  const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const strongInParagraph = (words) =>
    [...doc.body.querySelectorAll('p strong')].some((el) => text(el).includes(words));
  const order = (el) => [...doc.body.querySelectorAll('*')].indexOf(el);

  it('shows the name as the only h1', () => {
    const h1s = doc.body.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(text(h1s[0])).toBe('Anna Smith');
  });

  it('highlights the job title with strong inside a paragraph', () => {
    expect(strongInParagraph('Senior Front-End Developer')).toBe(true);
  });

  it('highlights the company with strong inside a paragraph', () => {
    expect(strongInParagraph('TechCorp Inc.')).toBe(true);
  });

  it('separates the person from the contacts with hr', () => {
    const hr = doc.body.querySelector('hr');
    const h1 = doc.body.querySelector('h1');
    const mail = doc.body.querySelector('a[href^="mailto:"]');
    expect(hr).not.toBeNull();
    expect(h1).not.toBeNull();
    expect(mail).not.toBeNull();
    expect(order(hr)).toBeGreaterThan(order(h1));
    expect(order(hr)).toBeLessThan(order(mail));
  });

  it('opens the mail app with the address from the card', () => {
    const link = doc.body.querySelector('a[href^="mailto:"]');
    expect(link).not.toBeNull();
    expect(link.getAttribute('href').trim().toLowerCase()).toBe('mailto:anna.smith@techcorp.com');
    expect(text(link)).toBe('anna.smith@techcorp.com');
  });

  it('dials the phone number from the card without spaces or brackets', () => {
    const link = doc.body.querySelector('a[href^="tel:"]');
    expect(link).not.toBeNull();
    expect(link.getAttribute('href').trim()).toMatch(/^tel:\+?[\d-]+$/);
    expect(link.getAttribute('href').replace(/\D/g, '')).toBe('15551234567');
    expect(text(link)).toContain('555');
  });

  it('puts each contact in its own paragraph', () => {
    const mail = doc.body.querySelector('a[href^="mailto:"]');
    const tel = doc.body.querySelector('a[href^="tel:"]');
    expect(mail?.closest('p')).toBeTruthy();
    expect(tel?.closest('p')).toBeTruthy();
    expect(mail.closest('p')).not.toBe(tel.closest('p'));
    const city = [...doc.body.querySelectorAll('p')].find((p) => text(p) === 'San Francisco, CA');
    expect(city).toBeTruthy();
  });

  it('leaves no loose text directly in body', () => {
    expect(doc.body.querySelectorAll('p').length).toBeGreaterThanOrEqual(4);
    const loose = [...doc.body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    expect(loose.map((n) => n.textContent.trim())).toEqual([]);
  });
});
