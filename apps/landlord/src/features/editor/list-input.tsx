import { Button, Icon } from '@rayza/ui';
import { useId, useState } from 'react';
import { addItem, MAX_ITEM_LENGTH, MAX_ITEMS } from './form';

/** Short items, added one at a time and shown as bullets. */
export function ListInput({
  label,
  items,
  onChange,
  placeholder,
  addLabel,
  removeLabel,
  hint,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  addLabel: string;
  removeLabel: (item: string) => string;
  hint?: string;
}) {
  const [text, setText] = useState('');
  const id = useId();
  const full = items.length >= MAX_ITEMS;
  const add = () => {
    onChange(addItem(items, text));
    setText('');
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {items.length > 0 ? (
        <ul className="hr-list">
          {items.map((item) => (
            <li key={item}>
              <span>{item}</span>
              <button
                type="button"
                aria-label={removeLabel(item)}
                onClick={() => onChange(items.filter((other) => other !== item))}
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
          maxLength={MAX_ITEM_LENGTH}
          placeholder={placeholder}
          disabled={full}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
        />
        <Button size="sm" aria-label={addLabel} disabled={full || !text.trim()} onClick={add}>
          <Icon name="plus" size={18} />
        </Button>
      </div>
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}
