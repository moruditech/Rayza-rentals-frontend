import { ADMIN_OVERVIEW } from '@rayza/content';
import { buttonClass, Panel } from '@rayza/ui';
import type { Work } from './work';

export function WorkPanel({ work }: { work: Work[] }) {
  return (
    <Panel title={ADMIN_OVERVIEW.waiting} count={work.length}>
      {work.length === 0 ? <p className="empty-a">{ADMIN_OVERVIEW.empty}</p> : null}
      {work.map((item) => (
        <div className={`ai ${item.tone}`} key={`${item.type}-${item.id}`}>
          <div>
            <span className="d">{item.type}</span>
            <br />
            <b>{item.heading}</b>
            <div className="d">{item.detail}</div>
          </div>
          <div className="acts">
            <a className={buttonClass({ variant: 'primary', size: 'xs' })} href={item.href}>
              {ADMIN_OVERVIEW.open}
            </a>
          </div>
        </div>
      ))}
    </Panel>
  );
}
