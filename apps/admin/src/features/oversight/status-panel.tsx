import { ADMIN_OVERVIEW, LISTING_STATUS_LABELS, type ListingStatus } from '@rayza/content';
import { Panel } from '@rayza/ui';

export function StatusPanel({ listings }: { listings: Record<string, number> }) {
  const present = (Object.keys(LISTING_STATUS_LABELS) as ListingStatus[])
    .map((status) => ({ status, count: listings[status] ?? 0 }))
    .filter(({ count }) => count > 0);
  const total = present.reduce((sum, { count }) => sum + count, 0);

  return (
    <Panel
      title={ADMIN_OVERVIEW.byStatus}
      extra={<span className="d">{ADMIN_OVERVIEW.total(total)}</span>}
    >
      <div className="stbar" role="img" aria-label={ADMIN_OVERVIEW.byStatus}>
        {present.map(({ status, count }) => (
          <i
            key={status}
            className={`sc-${status}`}
            style={{ flex: count }}
            title={`${LISTING_STATUS_LABELS[status]}: ${count}`}
          />
        ))}
      </div>
      <ul className="lg">
        {present.map(({ status, count }) => (
          <li key={status}>
            <span>
              <i className={`sc-${status}`} />
              {LISTING_STATUS_LABELS[status]}
            </span>
            <b>{count}</b>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
