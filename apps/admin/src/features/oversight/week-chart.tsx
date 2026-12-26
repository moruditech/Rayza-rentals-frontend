import type { AdminStats } from '@rayza/api-client';
import { ADMIN_OVERVIEW } from '@rayza/content';
import { Panel } from '@rayza/ui';
import { dayName } from '../../lib/dates';

export function WeekChart({ daily }: { daily: AdminStats['daily'] }) {
  const most = Math.max(1, ...daily.flatMap((day) => [day.views, day.contacts]));
  const peak = daily.reduce((best, day) => (day.views > best.views ? day : best), {
    date: daily[0]?.date ?? '',
    views: 0,
    contacts: 0,
  });
  const height = (value: number) => ({ height: `${(value / most) * 100}%` });

  return (
    <Panel
      title={ADMIN_OVERVIEW.chart}
      extra={
        <span className="key">
          <span>
            <i className="key-v" />
            {ADMIN_OVERVIEW.views}
          </span>
          <span>
            <i className="key-c" />
            {ADMIN_OVERVIEW.contacts}
          </span>
        </span>
      }
    >
      <div
        className="cols"
        role="img"
        aria-label={
          peak.date
            ? ADMIN_OVERVIEW.chartLabel(peak.views, dayName(peak.date))
            : ADMIN_OVERVIEW.chart
        }
      >
        {daily.map((day) => (
          <div key={day.date}>
            <div className="cc">
              <i style={height(day.views)} title={`${day.views} views`} />
              <i className="c" style={height(day.contacts)} title={`${day.contacts} contacts`} />
            </div>
            <span className="d">{dayName(day.date)}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
