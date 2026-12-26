'use client';

import { useState } from 'react';
import { Button } from '../components/button';

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);
  return (
    <Button
      size="sm"
      onClick={() => {
        const root = document.documentElement;
        const next = !(dark ?? window.matchMedia('(prefers-color-scheme: dark)').matches);
        root.dataset.theme = next ? 'dark' : 'light';
        setDark(next);
      }}
    >
      Switch light or dark
    </Button>
  );
}
