import { describe, expect, it } from 'vitest';
import { createUploadQueue, type Upload } from './queue';
import { fitWithin } from './resize';

const file = (name: string) => ({ name }) as File;
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('photos', () => {
  it('shrinks the longest side only when it is too long', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it('sends two at a time, keeps a failure and retries it', async () => {
    const open: { name: string; end: (ok: boolean) => void }[] = [];
    let uploads: Upload[] = [];
    let idle = 0;
    const queue = createUploadQueue({
      send: (item) =>
        new Promise((resolve, reject) =>
          open.push({ name: item.name, end: (ok) => (ok ? resolve() : reject(new Error('x'))) }),
        ),
      explain: () => 'failed',
      onChange: (next) => (uploads = next),
      onIdle: () => (idle += 1),
    });

    queue.add([file('a'), file('b'), file('c')]);
    expect(open.map((o) => o.name)).toEqual(['a', 'b']);

    open[0]?.end(false);
    await tick();
    expect(open.map((o) => o.name)).toEqual(['a', 'b', 'c']);
    open[1]?.end(true);
    open[2]?.end(true);
    await tick();
    expect(uploads.map((u) => u.status)).toEqual(['failed']);
    expect(idle).toBe(1);

    queue.retry(uploads[0]?.key ?? -1);
    open[3]?.end(true);
    await tick();
    expect(uploads).toEqual([]);
  });
});
