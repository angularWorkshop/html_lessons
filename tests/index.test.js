import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>. The `animation` of each element comes from getComputedStyle,
// the @keyframes and the reduced-motion @media are read from the stylesheet (CSSOM).
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*>/g, (tag) => (/styles\.css/.test(tag) ? `<style>${css}</style>` : '')));
  document.close();
}
const rules = () => [...document.styleSheets[0].cssRules];

// The frames of `@keyframes <name>` (the last block with that name wins, as in a browser).
function frames(name) {
  const kf = rules().filter((r) => r.constructor.name === 'CSSKeyframesRule' && r.name === name).pop();
  return kf ? [...kf.cssRules] : [];
}
const frameAt = (name, keys) => frames(name).find((f) => f.keyText.split(',').map((k) => k.trim()).some((k) => keys.includes(k)));

// `animation` shorthand of an element split into words: name, duration, timing, count.
function animation(el) {
  const value = getComputedStyle(el).animation;
  const duration = value.match(/(\d*\.?\d+)(m?s)\b/);
  return { words: value.split(/[\s,]+/), seconds: duration ? Number(duration[1]) / (duration[2] === 'ms' ? 1000 : 1) : 0 };
}
const scaleOf = (frame) => Number((frame?.style.transform.match(/scale\(\s*(\d*\.?\d+)\s*\)/) ?? [])[1] ?? 1);

describe('CSS loaders', () => {
  beforeEach(() => loadPage());

  it('@keyframes spin turns the element a full circle', () => {
    const last = frameAt('spin', ['to', '100%']);
    expect(last, '@keyframes spin needs a `to` or `100%` frame').toBeDefined();
    expect(last.style.transform).toMatch(/rotate\(\s*(360deg|1turn)\s*\)/);
  });

  it('spinner spins forever at an even speed', () => {
    const { words, seconds } = animation(document.querySelector('.spinner'));
    expect(words).toContain('spin');
    expect(words).toContain('infinite');
    expect(words).toContain('linear');
    expect(seconds).toBeGreaterThan(0);
  });

  it('@keyframes pulse grows the dot and makes it paler in the middle', () => {
    const all = frames('pulse');
    expect(all.length).toBeGreaterThanOrEqual(2);
    expect(Math.max(...all.map(scaleOf))).toBeGreaterThan(1);
    expect(Math.min(...all.map((f) => (f.style.opacity === '' ? 1 : Number(f.style.opacity))))).toBeLessThan(1);
  });

  it('pulse dot breathes forever', () => {
    const { words, seconds } = animation(document.querySelector('.pulse'));
    expect(words).toContain('pulse');
    expect(words).toContain('infinite');
    expect(seconds).toBeGreaterThan(0);
  });

  it('@keyframes shimmer moves the background from one side to the other', () => {
    const first = frameAt('shimmer', ['from', '0%']);
    const last = frameAt('shimmer', ['to', '100%']);
    expect(first?.style.backgroundPosition).toBeTruthy();
    expect(last?.style.backgroundPosition).toBeTruthy();
    expect(first.style.backgroundPosition).not.toBe(last.style.backgroundPosition);
  });

  it('every skeleton block shimmers forever', () => {
    const blocks = document.querySelectorAll('.skeleton');
    expect(blocks).toHaveLength(4);
    for (const block of blocks) {
      const { words, seconds } = animation(block);
      expect(words).toContain('shimmer');
      expect(words).toContain('infinite');
      expect(seconds).toBeGreaterThan(0);
    }
  });

  it('with reduced motion, the spinner, the pulse and the skeleton stop', () => {
    const media = rules().filter((r) => r.constructor.name === 'CSSMediaRule' && /prefers-reduced-motion:\s*reduce/.test(r.conditionText));
    expect(media.length).toBeGreaterThan(0);
    const stopped = new Set();
    for (const m of media) {
      for (const r of m.cssRules) {
        const value = r.style.animation || r.style.animationName;
        if (/^none\b/.test(value ?? '')) r.selectorText.split(',').forEach((s) => stopped.add(s.trim()));
      }
    }
    for (const selector of ['.spinner', '.pulse', '.skeleton']) expect([...stopped], selector).toContain(selector);
  });

  it('without reduced motion, all three loaders are animated', () => {
    for (const selector of ['.spinner', '.pulse', '.skeleton']) {
      expect(animation(document.querySelector(selector)).words, selector).not.toContain('none');
      expect(animation(document.querySelector(selector)).seconds, selector).toBeGreaterThan(0);
    }
  });
});
