import type { AuditPage, SystemStatus } from '@rayza/api-client';
import { ADMIN_AUDIT, ADMIN_OVERVIEW } from '@rayza/content';
import { Panel } from '@rayza/ui';
import { formatStamp } from '../../lib/dates';
import { actionText, itemText } from './audit-words';
import { Health } from './health';
import { services } from './services';

export function SystemPanel({ status }: { status: SystemStatus }) {
  return (
    <Panel title={ADMIN_OVERVIEW.system} extra={<a href="/system">{ADMIN_OVERVIEW.details}</a>}>
      {services(status).map((service) => (
        <div className="fr fr-row" key={service.key}>
          <span>{service.short}</span>
          <Health value={service.health} />
        </div>
      ))}
    </Panel>
  );
}

export function RecentPanel({ items }: { items: AuditPage['items'] }) {
  return (
    <Panel
      title={ADMIN_OVERVIEW.recent}
      extra={<a href="/audit-log">{ADMIN_OVERVIEW.auditLink}</a>}
    >
      {items.length === 0 ? <p className="empty-a">{ADMIN_AUDIT.empty}</p> : null}
      {items.map((entry) => (
        <div className="fr" key={entry.id}>
          <div className="fr-t">
            <span>{actionText(entry)}</span>
          </div>
          <div className="d">
            {formatStamp(entry.at)}, {itemText(entry)}
          </div>
        </div>
      ))}
    </Panel>
  );
}
