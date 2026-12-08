import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const readCss = () => readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');

// Top-level blocks of a stylesheet: [{ selector, body }], braces matched by depth.
function blocks(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open === -1) break;
    let depth = 1;
    let j = open + 1;
    for (; j < text.length && depth > 0; j++) {
      if (text[j] === '{') depth += 1;
      if (text[j] === '}') depth -= 1;
    }
    const head = text.slice(i, open);
    const selector = head.slice(Math.max(head.lastIndexOf(';'), head.lastIndexOf('}')) + 1).trim();
    out.push({ selector, body: text.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}

// A rule body split into plain declarations and nested rules.
function splitBody(body) {
  const nested = [];
  let decls = '';
  let segment = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '{') {
      let depth = 1;
      let j = i + 1;
      for (; j < body.length && depth > 0; j++) {
        if (body[j] === '{') depth += 1;
        if (body[j] === '}') depth -= 1;
      }
      nested.push({ selector: segment.trim(), body: body.slice(i + 1, j - 1) });
      segment = '';
      i = j - 1;
    } else if (ch === ';') {
      decls += `${segment};`;
      segment = '';
    } else {
      segment += ch;
    }
  }
  decls += segment;
  return { decls: decls.trim(), nested };
}

// happy-dom does not understand CSS nesting, so the tests unfold it the way a browser does:
// `.card { & h3 { … } }` becomes `.card h3 { … }`.
function flatten(text, parent = '') {
  let out = '';
  for (const { selector, body } of blocks(text)) {
    if (selector.startsWith('@')) {
      out += `${selector} {${flatten(body, parent)}}\n`;
      continue;
    }
    const full = selector.split(',').map((part) => part.trim()).flatMap((part) => {
      if (!parent) return [part];
      return parent.split(',').map((p) => (part.includes('&') ? part.replace(/&/g, p.trim()) : `${p.trim()} ${part}`));
    }).join(', ');
    const { decls, nested } = splitBody(body);
    out += `${full} {${decls}}\n`;
    for (const n of nested) out += flatten(`${n.selector} {${n.body}}`, full);
  }
  return out;
}

function loadPage() {
  window.happyDOM.setViewport({ width: 1024, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${flatten(readCss())}</style>`));
  document.close();
}
const style = (el) => getComputedStyle(typeof el === 'string' ? document.querySelector(el) : el);
const px = (value) => parseFloat(value) || 0;

describe('Smooth scrolling', () => {
  it('html scrolls smoothly to the sections the menu links to', () => {
    loadPage();
    expect(style('html').scrollBehavior).toBe('smooth');
    for (const link of document.querySelectorAll('.nav a')) {
      expect(document.querySelector(link.getAttribute('href'))).not.toBeNull();
    }
  });
});

describe('Scroll-snap gallery', () => {
  it('.gallery is one row of slides that scrolls sideways', () => {
    loadPage();
    const s = style('.gallery');
    expect(s.display).toBe('flex');
    expect(s.flexDirection === '' || s.flexDirection === 'row').toBe(true);
    expect(['auto', 'scroll']).toContain(s.overflowX);
  });

  it('.gallery snaps along the x axis with scroll-snap-type: x mandatory', () => {
    loadPage();
    expect(style('.gallery').scrollSnapType).toBe('x mandatory');
  });

  it('every slide has scroll-snap-align: start', () => {
    loadPage();
    const slides = document.querySelectorAll('.gallery__slide');
    expect(slides.length).toBe(4);
    slides.forEach((slide, i) => expect(style(slide).scrollSnapAlign, `slide ${i + 1}`).toBe('start'));
  });

  it('every slide takes the full width of the gallery and does not shrink', () => {
    loadPage();
    document.querySelectorAll('.gallery__slide').forEach((slide, i) => {
      const s = style(slide);
      expect(s.flexBasis, `slide ${i + 1}: flex-basis`).toBe('100%');
      expect(s.flexShrink, `slide ${i + 1}: flex-shrink`).toBe('0');
    });
  });
});

describe('Cards', () => {
  it('a card that has an img loses its top padding through :has(img), the others keep it', () => {
    loadPage();
    const selectors = [...document.styleSheets[0].cssRules].map((r) => r.selectorText || '');
    expect(selectors.some((s) => /\.card:has\(\s*img\s*\)/.test(s))).toBe(true);
    const cards = [...document.querySelectorAll('.card')];
    for (const card of cards) {
      const top = px(style(card).paddingTop);
      if (card.querySelector('img')) expect(top, 'card with image').toBe(0);
      else expect(top, 'card without image').toBeGreaterThan(0);
    }
  });

  it('the .card rule holds nested rules for img, h3 and p instead of separate .card img/h3/p rules', () => {
    const card = blocks(readCss()).find((b) => b.selector === '.card');
    expect(card, '.card { … } rule').toBeTruthy();
    const inner = splitBody(card.body).nested.map((n) => n.selector);
    for (const tag of ['img', 'h3', 'p']) {
      expect(inner.some((s) => new RegExp(`(^|[\\s&>])${tag}$`).test(s)), `nested rule for ${tag}`).toBe(true);
    }
    const flat = blocks(readCss()).map((b) => b.selector);
    expect(flat.filter((s) => /^\.card\s+(img|h3|p)$/.test(s))).toEqual([]);
  });

  it('the nested img rule fills the card width: width 100%, display block, aspect-ratio, object-fit: cover', () => {
    loadPage();
    const s = style('.card img');
    expect(s.width).toBe('100%');
    expect(s.display).toBe('block');
    expect(s.aspectRatio).not.toBe('');
    expect(s.aspectRatio).not.toBe('auto');
    expect(s.objectFit).toBe('cover');
  });

  it('the nested h3 and p rules apply to every card: a gap under the heading, the text gets a color and line-height', () => {
    loadPage();
    for (const card of document.querySelectorAll('.card')) {
      expect(px(style(card.querySelector('h3')).marginBottom)).toBeGreaterThan(0);
      const p = style(card.querySelector('p'));
      expect(p.color).not.toBe(style(card).color);
      expect(p.lineHeight).not.toBe('');
      expect(p.lineHeight).not.toBe('normal');
    }
  });
});
