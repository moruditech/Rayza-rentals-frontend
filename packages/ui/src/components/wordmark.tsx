export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" fill="#ffc20e" />
      <path d="M8.5 22V13.5a5.5 5.5 0 0111 0V22z" fill="#1a1400" />
    </svg>
  );
}

export function Wordmark({
  href,
  suffix = 'Rentals',
  label,
}: {
  href: string;
  suffix?: string;
  label?: string;
}) {
  return (
    <a className="word" href={href} aria-label={label}>
      <Mark />
      <span>
        Rayza <em>{suffix}</em>
      </span>
    </a>
  );
}
