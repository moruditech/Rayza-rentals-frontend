import { ADMIN_LANDLORDS } from '@rayza/content';
import { Button } from '@rayza/ui';
import { useId, useState, type FormEvent } from 'react';
import { canSearch } from './query';

export function LandlordSearch({
  initial,
  pending,
  onSearch,
}: {
  initial: string;
  pending: boolean;
  onSearch: (query: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState(false);
  const id = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const ok = canSearch(value);
    setError(!ok);
    if (ok) onSearch(value.trim());
  };

  return (
    <div className="pn">
      <div className="set">
        <h2>{ADMIN_LANDLORDS.title}</h2>
        <form noValidate onSubmit={submit}>
          <div className="field field-first">
            <label htmlFor={id}>{ADMIN_LANDLORDS.label}</label>
            <div className="row-s">
              <input
                className="fi"
                id={id}
                maxLength={254}
                autoComplete="off"
                aria-invalid={error ? true : undefined}
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
              <Button type="submit" variant="primary" disabled={pending}>
                {ADMIN_LANDLORDS.search}
              </Button>
            </div>
            {error ? (
              <div className="err" role="alert">
                {ADMIN_LANDLORDS.short}
              </div>
            ) : null}
            <div className="hint">{ADMIN_LANDLORDS.hint}</div>
          </div>
        </form>
      </div>
    </div>
  );
}
