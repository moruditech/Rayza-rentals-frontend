import { EDITOR } from '@rayza/content';
import { Callout, Icon } from '@rayza/ui';

export function ReviewStep({ checks }: { checks: { label: string; ok: boolean }[] }) {
  return (
    <>
      <h3>{EDITOR.beforeSubmit}</h3>
      <ul className="cl">
        {checks.map(({ label, ok }) => (
          <li key={label}>
            <span
              className={ok ? 'ok' : 'no'}
              role="img"
              aria-label={ok ? EDITOR.done : EDITOR.notDone}
            >
              <Icon name={ok ? 'check' : 'x'} size={18} />
            </span>
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <Callout tone="info">{EDITOR.reviewNote}</Callout>
    </>
  );
}
