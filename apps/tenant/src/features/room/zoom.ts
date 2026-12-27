/** Zoom and pan of a photo inside the full-screen viewer. Positions are measured from the centre. */
export interface View {
  scale: number;
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export const FIT: View = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 4;
export const TAP_SCALE = 2.5;

/** The size of the whole photo when it is fitted inside the stage. */
export function fitted(photo: Size, stage: Size): Size {
  const ratio = Math.min(stage.width / photo.width, stage.height / photo.height);
  return { width: photo.width * ratio, height: photo.height * ratio };
}

/** Stops the photo from being dragged away from the edges of the screen. */
export function clamp(view: View, photo: Size, stage: Size): View {
  const scale = Math.min(MAX_SCALE, Math.max(1, view.scale));
  const size = fitted(photo, stage);
  const limit = (value: number, shown: number, room: number) => {
    const most = Math.max(0, (shown * scale - room) / 2);
    return Math.min(most, Math.max(-most, value));
  };
  return {
    scale,
    x: limit(view.x, size.width, stage.width),
    y: limit(view.y, size.height, stage.height),
  };
}

/** Changes the zoom while the spot under the finger or the pointer stays where it is. */
export function zoomAt(view: View, scale: number, point: { x: number; y: number }): View {
  const next = Math.min(MAX_SCALE, Math.max(1, scale));
  const ratio = next / view.scale;
  return {
    scale: next,
    x: point.x - (point.x - view.x) * ratio,
    y: point.y - (point.y - view.y) * ratio,
  };
}
