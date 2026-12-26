'use client';

import { plural } from '@rayza/utils';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface AreaOption {
  slug: string;
  name: string;
  count: number;
  href: string;
}

const SHOWN = 8;

/** A plain list without JavaScript; a search box with suggestions once it loads. */
export function AreaPicker({ options, selected }: { options: AreaOption[]; selected?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setReady(true), []);

  if (!ready) {
    return (
      <select id="ac-side" name="area" className="fi area-select" defaultValue={selected ?? ''}>
        <option value="">All areas</option>
        {options.map((option) => (
          <option key={option.slug} value={option.slug}>
            {`${option.name} (${option.count})`}
          </option>
        ))}
      </select>
    );
  }

  const q = query.trim().toLowerCase();
  const starts = (name: string) => Number(name.toLowerCase().startsWith(q));
  const matches = options
    .filter((option) => option.name.toLowerCase().includes(q))
    .sort(
      (a, b) =>
        starts(b.name) - starts(a.name) || b.count - a.count || a.name.localeCompare(b.name),
    );
  const top = matches.slice(0, SHOWN);

  const choose = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href, { scroll: false });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const items = [...(box.current?.querySelectorAll<HTMLButtonElement>('.acopt') ?? [])];
    const input = box.current?.querySelector('input');
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'Escape') {
      input?.focus();
      setOpen(false);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      (items[at + 1] ?? items[0])?.focus();
    } else if (event.key === 'ArrowUp' && at >= 0) {
      event.preventDefault();
      (at === 0 ? input : items[at - 1])?.focus();
    } else if (event.key === 'Enter' && at < 0) {
      event.preventDefault();
      if (top[0]) choose(top[0].href);
    }
  };

  return (
    <div
      className="acw"
      ref={box}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      // The surrounding form must not submit while someone types here.
      onChange={(event) => event.stopPropagation()}
    >
      <input
        id="ac-side"
        className="fi"
        role="combobox"
        aria-expanded={open}
        aria-controls="ac-side-l"
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search suburb or township"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
      />
      <div className="aclist" id="ac-side-l" role="listbox" hidden={!open}>
        {top.map((option) => (
          <button
            key={option.slug}
            type="button"
            role="option"
            aria-selected={option.slug === selected}
            className="acopt"
            // Safari does not focus buttons on click, which would close the list first.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(option.href)}
          >
            <span>{option.name}</span>
            <span className="muted">{plural(option.count, 'room')}</span>
          </button>
        ))}
        {matches.length > SHOWN ? (
          <div className="acmore">
            {matches.length - SHOWN} more areas. Keep typing to narrow the list.
          </div>
        ) : null}
        {top.length === 0 ? (
          <div className="acmore">
            No area matches “{query}”. Check the spelling or try a nearby suburb.
          </div>
        ) : null}
      </div>
    </div>
  );
}
