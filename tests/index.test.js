import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The page with styles.css inlined in <style>: getComputedStyle gives the result of the cascade.
function loadPage(width = 1024) {
  window.happyDOM.setViewport({ width, height: 800 });
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  document.documentElement.innerHTML = '';
  document.write(html.replace(/<link[^>]*styles\.css[^>]*>/, `<style>${css}</style>`));
  document.close();
}

// "ANSWER 3: darkgreen 0-2-0" -> { 3: { color: 'darkgreen', how: '0-2-0' } }
function answers() {
  const css = readFileSync(resolve(process.cwd(), 'styles.css'), 'utf-8');
  const out = {};
  for (const m of css.matchAll(/ANSWER\s+(\d+)\s*:\s*(#?[a-z0-9]+)\s+(\d+-\d+-\d+|inline|important)\b/gi)) {
    out[m[1]] = { color: m[2].toLowerCase(), how: m[3].toLowerCase() };
  }
  return out;
}

// Specificity a-b-c of a simple selector: ids, classes/attributes/pseudo-classes, tags.
function specificity(selector) {
  const s = selector.replace(/::[\w-]+/g, '');
  const ids = (s.match(/#[\w-]+/g) ?? []).length;
  const classes = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) ?? []).length;
  const tags = (s.replace(/\[[^\]]*\]/g, ' ').match(/(^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  return `${ids}-${classes}-${tags}`;
}

const colorRules = () =>
  [...document.styleSheets[0].cssRules].filter((r) => r.selectorText && r.style.color);

// Conflict number -> the element the question is about.
const TARGETS = {
  1: 'h1.title',
  2: '#main-subtitle',
  3: 'p.intro.text',
  4: '#special',
  5: '.text.highlight',
  6: '#article p[style]',
  7: '#footer p.text',
  8: '.sidebar h2',
  9: '.sidebar p.text:not(.highlight)',
  10: 'main',
};

const STARTER_RULES = [
  'h1 blue', '.title red', 'header h1 green', '.subtitle orange', 'h2.subtitle purple', '#main-subtitle teal',
  '.intro crimson', '.text navy', '.intro.text darkgreen', '#special brown', '.content .intro violet',
  '.highlight tomato', '.sidebar .text slategray', '.text.highlight dodgerblue', '#article p magenta',
  '.site-footer .text gray', '#footer .text gold', '.content h2 darkred', '.content h2 darkblue',
  '.content olive', '* black', 'body #333',
];

function checkAnswer(n) {
  const answer = answers()[n];
  expect(answer, `ANSWER ${n} is not filled in as "<color> <a-b-c | inline | important>"`).toBeDefined();
  const el = document.querySelector(TARGETS[n]);
  expect(getComputedStyle(el).color.toLowerCase(), `the real color of ${TARGETS[n]}`).toBe(answer.color);
  return { answer, el };
}

function checkSpecificity(n) {
  const { answer, el } = checkAnswer(n);
  const winner = colorRules().find((r) => el.matches(r.selectorText) && r.style.color.toLowerCase() === answer.color);
  expect(winner, `no rule gives ${TARGETS[n]} the color ${answer.color}`).toBeDefined();
  expect(answer.how, `specificity of ${winner.selectorText}`).toBe(specificity(winner.selectorText));
}

describe('Exercise 16.1 — Cascade & Specificity Conflicts', () => {
  beforeEach(() => loadPage());

  it('all ten answers are filled in and the conflict rules are left as they were', () => {
    expect(Object.keys(answers()).length).toBe(10);
    const rules = colorRules().map((r) => `${r.selectorText} ${r.style.color}`);
    expect(rules).toEqual(STARTER_RULES);
  });

  it('conflict 1: the answer names the real color of h1.title and the winning specificity', () => checkSpecificity(1));
  it('conflict 2: the answer names the real color of #main-subtitle and the winning specificity', () => checkSpecificity(2));
  it('conflict 3: the answer names the real color of p.intro.text and the winning specificity', () => checkSpecificity(3));
  it('conflict 4: the answer names the real color of #special and the winning specificity', () => checkSpecificity(4));
  it('conflict 5: the answer names the real color of .text.highlight and the winning specificity', () => checkSpecificity(5));

  it('conflict 6: the inline style wins and the answer says inline', () => {
    const { answer, el } = checkAnswer(6);
    expect(el.getAttribute('style')).toContain(answer.color);
    expect(answer.how).toBe('inline');
  });

  it('conflict 7: !important wins over the id rule and the answer says important', () => {
    const { answer } = checkAnswer(7);
    expect(answer.how).toBe('important');
  });

  it('conflict 8: same specificity, the answer names the color of the later rule', () => checkSpecificity(8));
  it('conflict 9: a direct rule beats the inherited color, the answer names it', () => checkSpecificity(9));
  it('conflict 10: * sets main directly and beats the color inherited from body', () => checkSpecificity(10));
});
