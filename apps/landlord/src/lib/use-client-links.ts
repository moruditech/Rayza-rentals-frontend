import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { pathToFollow } from './link-clicks';

export function useClientLinks(): void {
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null;
      if (!anchor) return;
      const path = pathToFollow(event, {
        href: anchor.getAttribute('href'),
        target: anchor.target,
        download: anchor.hasAttribute('download'),
      });
      if (path === null) return;
      event.preventDefault();
      void navigate(path);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);
}
