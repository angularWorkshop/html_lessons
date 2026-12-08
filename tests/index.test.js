import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Exercise 8.1 — Media Page', () => {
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
  const ownText = (el) =>
    [...(el?.childNodes ?? [])].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  const video = () => doc.body.querySelector('video');
  const audio = () => doc.body.querySelector('audio');
  const iframe = () => doc.body.querySelector('iframe');

  it('shows the video with playback controls', () => {
    expect(video()).not.toBeNull();
    expect(video().hasAttribute('controls')).toBe(true);
  });

  it('gives the video an mp4 source with its type', () => {
    const source = kids(video(), 'SOURCE')[0];
    expect(source?.getAttribute('src')).toBe('https://www.w3schools.com/html/mov_bbb.mp4');
    expect(source?.getAttribute('type')).toBe('video/mp4');
  });

  it('sets the video poster and size', () => {
    expect(video()?.getAttribute('poster')).toBe('https://picsum.photos/seed/vidposter/640/360');
    expect(video()?.getAttribute('width')).toBe('640');
    expect(video()?.getAttribute('height')).toBe('360');
  });

  it('plays the audio with controls from an mp3 source', () => {
    expect(audio()?.hasAttribute('controls')).toBe(true);
    const source = kids(audio(), 'SOURCE')[0];
    expect(source?.getAttribute('src')).toBe('https://www.w3schools.com/html/horse.mp3');
    expect(source?.getAttribute('type')).toBe('audio/mpeg');
  });

  it('keeps a fallback text inside video and audio', () => {
    expect(ownText(video())).toBe('Your browser does not support the video element.');
    expect(ownText(audio())).toBe('Your browser does not support the audio element.');
  });

  it('embeds the map with an iframe that has a title', () => {
    expect(iframe()?.getAttribute('src') ?? '').toMatch(/^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?bbox=/);
    expect((iframe()?.getAttribute('title') ?? '').trim().length).toBeGreaterThan(0);
  });

  it('loads the map lazily', () => {
    expect(iframe()?.getAttribute('loading')).toBe('lazy');
  });

  it('wraps each media block in a figure with its caption', () => {
    const figs = [...doc.body.querySelectorAll('figure')];
    expect(figs.length).toBe(3);
    expect(figs.map((f) => [...f.children].find((c) => /^(VIDEO|AUDIO|IFRAME)$/.test(c.tagName))?.tagName)).toEqual([
      'VIDEO',
      'AUDIO',
      'IFRAME',
    ]);
    expect(figs.map((f) => text(kids(f, 'FIGCAPTION')[0]))).toEqual([
      'Big Buck Bunny — sample video',
      'Horse sound effect — sample audio',
      'Interactive map of Westminster, London',
    ]);
  });

  it('removes the placeholder divs', () => {
    expect(doc.body.querySelectorAll('figure').length).toBeGreaterThan(0);
    expect(doc.body.querySelectorAll('div').length).toBe(0);
    expect(text(doc.body)).not.toContain('placeholder');
  });
});
