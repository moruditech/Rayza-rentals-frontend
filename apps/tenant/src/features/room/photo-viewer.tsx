'use client';

import { Icon } from '@rayza/ui';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { GalleryPhoto } from './gallery';
import { clamp, FIT, TAP_SCALE, zoomAt, type View } from './zoom';

interface Point {
  x: number;
  y: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** One photo, whole, on the full screen. Pinch, double tap or scroll to zoom; drag to look around. */
export function PhotoViewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(FIT);
  const fingers = useRef(new Map<number, Point>());
  /** Where the current one-finger gesture began; null once a second finger joined. */
  const start = useRef<Point | null>(null);
  const lastTap = useRef<(Point & { time: number }) | null>(null);
  const count = photos.length;
  const photo = photos[index];

  const go = useCallback(
    (to: number) => {
      setView(FIT);
      onIndex((to + count) % count);
    },
    [count, onIndex],
  );

  /** A screen position measured from the middle of the stage. */
  const fromCentre = useCallback((event: { clientX: number; clientY: number }): Point => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: event.clientX - box.left - box.width / 2,
      y: event.clientY - box.top - box.height / 2,
    };
  }, []);

  const change = useCallback(
    (next: (current: View) => View) => {
      const box = stage.current?.getBoundingClientRect();
      if (!box || !photo) return;
      setView((current) => clamp(next(current), photo, box));
    },
    [photo],
  );

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  // Added by hand because React's wheel listener cannot stop the page from scrolling.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const point = fromCentre(event);
      change((v) => zoomAt(v, v.scale * Math.exp(-event.deltaY / 300), point));
    }
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [change, fromCentre]);

  if (!photo) return null;

  function down(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = fromCentre(event);
    fingers.current.set(event.pointerId, point);
    start.current = fingers.current.size === 1 ? point : null;
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = fromCentre(event);
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, now);
    if (other) {
      // Two fingers: zoom around the point between them, and follow it.
      const spread = distance(now, other) / (distance(before, other) || 1);
      const from = middle(before, other);
      const to = middle(now, other);
      change((v) => {
        const zoomed = zoomAt(v, v.scale * spread, from);
        return { ...zoomed, x: zoomed.x + to.x - from.x, y: zoomed.y + to.y - from.y };
      });
    } else {
      change((v) => ({ ...v, x: v.x + now.x - before.x, y: v.y + now.y - before.y }));
    }
  }

  function up(event: PointerEvent<HTMLDivElement>) {
    fingers.current.delete(event.pointerId);
    const from = start.current;
    start.current = null;
    if (!from || event.type === 'pointercancel') return;
    const end = fromCentre(event);
    const moved = distance(from, end);
    if (moved < 10) {
      const tap = lastTap.current;
      if (tap && event.timeStamp - tap.time < 300 && distance(tap, end) < 30) {
        lastTap.current = null;
        change((v) => (v.scale > 1 ? FIT : zoomAt(v, TAP_SCALE, end)));
      } else {
        lastTap.current = { ...end, time: event.timeStamp };
      }
    } else if (view.scale === 1 && count > 1 && Math.abs(end.x - from.x) > 40) {
      go(index + (end.x < from.x ? 1 : -1));
    }
  }

  function key(event: KeyboardEvent) {
    const centre = { x: 0, y: 0 };
    if (event.key === 'ArrowLeft' && count > 1) go(index - 1);
    if (event.key === 'ArrowRight' && count > 1) go(index + 1);
    if (event.key === '+' || event.key === '=') change((v) => zoomAt(v, v.scale * 1.5, centre));
    if (event.key === '-') change((v) => zoomAt(v, v.scale / 1.5, centre));
  }

  return (
    <dialog
      ref={dialog}
      className="pview"
      aria-label={`Photo ${index + 1} of ${count}`}
      onClose={onClose}
      onKeyDown={key}
    >
      <div
        ref={stage}
        className="pv-stage"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <img
          src={photo.large}
          alt={`Photo ${index + 1} of the room`}
          draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <button
        type="button"
        className="gb pv-close"
        aria-label="Close"
        onClick={() => dialog.current?.close()}
      >
        <Icon name="x" />
      </button>
      {count > 1 ? (
        <>
          <button
            type="button"
            className="gb prev"
            aria-label="Previous photo"
            onClick={() => go(index - 1)}
          >
            <Icon name="back" />
          </button>
          <button
            type="button"
            className="gb next"
            aria-label="Next photo"
            onClick={() => go(index + 1)}
          >
            <Icon name="next" />
          </button>
        </>
      ) : null}
      <span className="cnt">
        {index + 1} / {count}
      </span>
    </dialog>
  );
}
