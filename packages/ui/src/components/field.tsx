import { useId, type ComponentProps, type ReactNode } from 'react';
import { cx } from '../cx';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

function Field({
  label,
  hint,
  error,
  id,
  below,
  children,
}: FieldProps & {
  id?: string;
  below?: ReactNode;
  children: (control: ControlProps) => ReactNode;
}) {
  const generated = useId();
  const controlId = id ?? generated;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const belowId = below ? `${controlId}-below` : undefined;
  return (
    <div className="field">
      <label htmlFor={controlId}>{label}</label>
      {children({
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': cx(belowId, hintId, errorId) || undefined,
      })}
      {below ? <div id={belowId}>{below}</div> : null}
      {hint ? (
        <div className="hint" id={hintId}>
          {hint}
        </div>
      ) : null}
      {error ? (
        <div className="err" id={errorId} role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  below,
  ...props
}: FieldProps & ComponentProps<'input'> & { below?: ReactNode }) {
  return (
    <Field label={label} hint={hint} error={error} id={id} below={below}>
      {(control) => <input className={cx('fi', className)} {...props} {...control} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => <textarea className={cx('fi', className)} {...props} {...control} />}
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  error,
  id,
  className,
  style,
  ...props
}: FieldProps & ComponentProps<'select'>) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => (
        <select
          className={cx('fi', className)}
          style={{ width: '100%', ...style }}
          {...props}
          {...control}
        />
      )}
    </Field>
  );
}

/** Rand input with the "R" inside the border. */
export function MoneyField({
  label,
  hint,
  error,
  id,
  ...props
}: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => (
        <div className="ig">
          <span aria-hidden="true">R</span>
          <input inputMode="numeric" autoComplete="off" {...props} {...control} />
        </div>
      )}
    </Field>
  );
}

export function Checkbox({
  label,
  error,
  id,
  ...props
}: Omit<FieldProps, 'hint' | 'label'> & { label: ReactNode } & ComponentProps<'input'>) {
  const generated = useId();
  const controlId = id ?? generated;
  return (
    <>
      <div className="chk">
        <input type="checkbox" {...props} id={controlId} aria-invalid={error ? true : undefined} />
        <label htmlFor={controlId}>{label}</label>
      </div>
      {error ? (
        <div className="err" role="alert">
          {error}
        </div>
      ) : null}
    </>
  );
}
