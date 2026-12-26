import { EDITOR } from '@rayza/content';
import { Checkbox, TextAreaField } from '@rayza/ui';
import { RulesInput } from './rules-input';
import type { StepProps } from './step-props';

export function TermsStep({
  register,
  errors,
  rules,
  onRules,
}: StepProps & { rules: string[]; onRules: (rules: string[]) => void }) {
  return (
    <>
      <h3 className="h-first">{EDITOR.terms}</h3>
      {(Object.keys(EDITOR.termOptions) as (keyof typeof EDITOR.termOptions)[]).map((term) => (
        <Checkbox key={term} label={EDITOR.termOptions[term]} {...register(term)} />
      ))}
      <div className="after-terms">
        <RulesInput rules={rules} onChange={onRules} />
        <TextAreaField
          label={EDITOR.about}
          maxLength={1000}
          error={errors.description?.message}
          {...register('description')}
        />
      </div>
    </>
  );
}
