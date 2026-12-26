import { OVERVIEW } from '@rayza/content';
import { Button, buttonClass, Panel, PanelEmpty } from '@rayza/ui';
import type { Attention } from './attention';
import type { RoomAction } from './model';

export function AttentionPanel({
  items,
  busy,
  onAction,
}: {
  items: Attention[];
  busy: boolean;
  onAction: (id: string, action: RoomAction) => void;
}) {
  return (
    <Panel title={OVERVIEW.attention} count={items.length}>
      {items.length === 0 ? <PanelEmpty>{OVERVIEW.nothing}</PanelEmpty> : null}
      {items.map((item) => (
        <div className={item.tone === 'warning' ? 'ai' : `ai ${item.tone}`} key={item.id}>
          <div>
            <b>{item.title}</b>
            <div className="d">{item.text}</div>
          </div>
          <div className="acts">
            {item.actions.map(({ action, label, primary }) => (
              <Button
                key={action}
                size="xs"
                variant={primary ? 'primary' : 'default'}
                disabled={busy}
                onClick={() => item.room && onAction(item.room.listing.id, action)}
              >
                {label}
              </Button>
            ))}
            {item.link ? (
              <a className={buttonClass({ variant: 'primary', size: 'xs' })} href={item.link.href}>
                {item.link.label}
              </a>
            ) : null}
          </div>
        </div>
      ))}
    </Panel>
  );
}
