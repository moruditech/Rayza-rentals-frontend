'use client';

import { Icon } from '../icons/icon';

export function SaveButton({
  saved,
  title,
  onToggle,
}: {
  saved: boolean;
  title: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="save"
      aria-pressed={saved}
      aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${title}`}
      onClick={onToggle}
    >
      <Icon name="bookmark" size={22} />
    </button>
  );
}
