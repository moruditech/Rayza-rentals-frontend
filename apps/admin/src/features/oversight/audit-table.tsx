import type { AuditPage } from '@rayza/api-client';
import { ADMIN_AUDIT } from '@rayza/content';
import { formatStamp } from '../../lib/dates';
import { GridTable } from '../../lib/grid-table';
import { useSession } from '../session/queries';
import { actionText, itemText, whoText } from './audit-words';

const COLUMNS = '160px 180px minmax(0,2fr) minmax(0,1fr)';

export function AuditTable({ items }: { items: AuditPage['items'] }) {
  const accountId = useSession().data?.id;
  const rows = items.map((entry) => ({
    id: entry.id,
    cells: [formatStamp(entry.at), whoText(entry, accountId), actionText(entry), itemText(entry)],
  }));
  return (
    <div className="pn">
      {items.length ? (
        <GridTable columns={COLUMNS} heads={ADMIN_AUDIT.heads} rows={rows} />
      ) : (
        <p className="empty-a">{ADMIN_AUDIT.empty}</p>
      )}
    </div>
  );
}
