import { OVERVIEW } from '@rayza/content';
import { buttonClass, Icon, Panel } from '@rayza/ui';
import type { Tier } from './model';

export function VerificationProgress({ tier }: { tier: Tier }) {
  const { milestones } = OVERVIEW;
  const checked = tier !== 'registered';
  const visited = tier === 'visited';
  const steps = [
    { title: milestones.registered.title, done: true, text: milestones.registered.done },
    {
      title: milestones.documents.title,
      done: checked,
      text: checked ? milestones.documents.done : milestones.documents.todo,
    },
    {
      title: milestones.visited.title,
      done: visited,
      text: visited ? milestones.visited.done : milestones.visited.todo,
    },
  ];
  const next = steps.findIndex((step) => !step.done);

  return (
    <Panel title={OVERVIEW.verification}>
      <ol className="ms">
        {steps.map((step, index) => (
          <li key={step.title} className={step.done ? 'done' : index === next ? 'next' : undefined}>
            <span className="dot">{step.done ? <Icon name="check" size={14} /> : null}</span>
            <span>
              <b>{step.title}</b>
              <div className="d">{step.text}</div>
            </span>
          </li>
        ))}
      </ol>
      {next > -1 ? (
        <div className="pa">
          <a className={buttonClass({ size: 'xs' })} href="/verification">
            {OVERVIEW.toVerification}
          </a>
        </div>
      ) : null}
    </Panel>
  );
}
