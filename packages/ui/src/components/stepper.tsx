'use client';

import { cx } from '../cx';
import { Icon } from '../icons/icon';

export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: readonly string[];
  /** Starts at 1. */
  current: number;
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="stepper" aria-label="Steps">
      {steps.map((name, index) => {
        const step = index + 1;
        const done = step < current;
        return (
          <li key={name}>
            <button
              type="button"
              aria-current={step === current ? 'step' : undefined}
              onClick={() => onSelect(step)}
            >
              <span className={cx('sn', done && 'dn')}>
                {done ? <Icon name="check" size={14} /> : step}
              </span>
              <span className="sl">{name}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
