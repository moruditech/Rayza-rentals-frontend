import { describe, expect, it } from 'vitest';
import { clamp, FIT, fitted, MAX_SCALE, zoomAt } from './zoom';

const photo = { width: 1200, height: 800 };
const stage = { width: 400, height: 800 };

describe('photo zoom', () => {
  it('fits the whole photo on the screen', () => {
    const size = fitted(photo, stage);
    expect(size.width).toBe(400);
    expect(size.height).toBeCloseTo(266.67, 1);
  });

  it('keeps the touched spot in place', () => {
    const point = { x: 100, y: 50 };
    const view = zoomAt(FIT, 2, point);
    expect(view).toEqual({ scale: 2, x: -100, y: -50 });
  });

  it('does not zoom out past the fit or in past the limit', () => {
    expect(zoomAt(FIT, 0.2, { x: 0, y: 0 }).scale).toBe(1);
    expect(zoomAt(FIT, 99, { x: 0, y: 0 }).scale).toBe(MAX_SCALE);
  });

  it('stops dragging at the edges', () => {
    expect(clamp({ scale: 2, x: 999, y: 999 }, photo, stage)).toEqual({ scale: 2, x: 200, y: 0 });
    expect(clamp({ scale: 1, x: 50, y: 50 }, photo, stage)).toEqual(FIT);
  });
});
