import { FilterLink } from './filter-link';

export function FilterOption({
  label,
  selected,
  count,
  href,
}: {
  label: string;
  selected: boolean;
  count: number;
  href: string;
}) {
  return (
    <FilterLink className="opt" href={href} aria-current={selected ? 'true' : undefined}>
      <span className="ck" aria-hidden="true" />
      <span>{label}</span>
      <span className="cn">{count}</span>
    </FilterLink>
  );
}
