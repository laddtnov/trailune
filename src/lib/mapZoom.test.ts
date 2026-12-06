import { describe, it, expect, vi, afterEach } from 'vitest';
import { DEFAULT_VIEW_BOX, loadWorldMapSvg, padBBox } from './mapZoom';

describe('padBBox', () => {
  it('pads a bounding box by the given ratio on all sides', () => {
    const result = padBBox({ x: 100, y: 50, width: 200, height: 100 }, 0.2);
    expect(result).toEqual([60, 30, 280, 140]);
  });

  it('defaults to a 0.2 padding ratio when none is given', () => {
    const result = padBBox({ x: 0, y: 0, width: 100, height: 100 });
    expect(result).toEqual([-20, -20, 140, 140]);
  });

  it('handles a zero-size bbox without producing NaN', () => {
    const result = padBBox({ x: 10, y: 10, width: 0, height: 0 });
    expect(result).toEqual([10, 10, 0, 0]);
  });
});

describe('loadWorldMapSvg', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubMapResponse(svgMarkup: string) {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ text: () => Promise.resolve(svgMarkup) }))
    );
  }

  it('injects the SVG, tags it, and reports its own viewBox', async () => {
    stubMapResponse('<svg viewBox="0 0 100 50"><path id="FR" /></svg>');
    const container = document.createElement('div');

    const result = await loadWorldMapSvg(container);

    expect(result?.viewBox).toEqual([0, 0, 100, 50]);
    expect(result?.svg.getAttribute('class')).toBe('world-map-svg');
    expect(container.querySelector('path[id="FR"]')).not.toBeNull();
  });

  it('falls back to the default viewBox when the attribute is missing', async () => {
    stubMapResponse('<svg><path id="FR" /></svg>');

    const result = await loadWorldMapSvg(document.createElement('div'));

    expect(result?.viewBox).toEqual(DEFAULT_VIEW_BOX);
  });

  it('falls back to the default viewBox when the attribute is not numbers', async () => {
    stubMapResponse('<svg viewBox="auto"><path id="FR" /></svg>');

    const result = await loadWorldMapSvg(document.createElement('div'));

    expect(result?.viewBox).toEqual(DEFAULT_VIEW_BOX);
  });

  it('returns null when the response holds no SVG', async () => {
    stubMapResponse('<!-- not found -->');

    expect(await loadWorldMapSvg(document.createElement('div'))).toBeNull();
  });
});
