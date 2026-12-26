import { EDITOR } from '@rayza/content';
import { Button, Icon } from '@rayza/ui';
import { useId, useState } from 'react';
import { addRule, MAX_RULE_LENGTH, MAX_RULES } from './form';

/** House rules, added one at a time and shown as bullets. */
export function RulesInput({
  rules,
  onChange,
}: {
  rules: string[];
  onChange: (rules: string[]) => void;
}) {
  const [text, setText] = useState('');
  const id = useId();
  const full = rules.length >= MAX_RULES;
  const add = () => {
    onChange(addRule(rules, text));
    setText('');
  };

  return (
    <div className="field">
      <label htmlFor={id}>{EDITOR.rules}</label>
      {rules.length > 0 ? (
        <ul className="hr-list">
          {rules.map((rule) => (
            <li key={rule}>
              <span>{rule}</span>
              <button
                type="button"
                aria-label={EDITOR.removeRule(rule)}
                onClick={() => onChange(rules.filter((item) => item !== rule))}
              >
                <Icon name="x" size={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="hr-add">
        <input
          className="fi"
          id={id}
          value={text}
          maxLength={MAX_RULE_LENGTH}
          placeholder={EDITOR.rulePlaceholder}
          disabled={full}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
        />
        <Button size="sm" aria-label={EDITOR.addRule} disabled={full || !text.trim()} onClick={add}>
          <Icon name="plus" size={18} />
        </Button>
      </div>
      <div className="hint">{EDITOR.rulesHint}</div>
    </div>
  );
}
