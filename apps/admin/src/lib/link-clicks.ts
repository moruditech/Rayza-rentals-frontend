export interface ClickedLink {
  href: string | null;
  target: string;
  download: boolean;
}

export interface Click {
  button: number;
  defaultPrevented: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/**
 * The shared components use plain links. This says which clicks the router should take over,
 * so moving between pages does not reload the app.
 */
export function pathToFollow(click: Click, link: ClickedLink): string | null {
  const modified = click.metaKey || click.ctrlKey || click.shiftKey || click.altKey;
  if (click.defaultPrevented || click.button !== 0 || modified) return null;
  if (link.download || (link.target !== '' && link.target !== '_self')) return null;
  const { href } = link;
  if (!href || !href.startsWith('/') || href.startsWith('//')) return null;
  return href;
}
