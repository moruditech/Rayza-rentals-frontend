import { EDITOR, ROOM_TYPE_LABELS } from '@rayza/content';
import { Checkbox, SelectField, TextField } from '@rayza/ui';
import type { ChangeEvent } from 'react';
import { ListInput } from './list-input';
import type { StepProps } from './step-props';

const digitsOnly = (event: ChangeEvent<HTMLInputElement>) => {
  event.target.value = event.target.value.replace(/\D/g, '');
};

export function RoomStep({
  register,
  errors,
  other,
  onOther,
}: StepProps & { other: string[]; onOther: (items: string[]) => void }) {
  return (
    <>
      <SelectField label={EDITOR.roomType} {...register('roomType')}>
        {Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextField
        label={EDITOR.rent}
        inputMode="numeric"
        placeholder={EDITOR.amountPlaceholder}
        error={errors.rent?.message}
        {...register('rent', { onChange: digitsOnly })}
      />
      <TextField
        label={EDITOR.deposit}
        inputMode="numeric"
        placeholder={EDITOR.amountPlaceholder}
        error={errors.deposit?.message}
        {...register('deposit', { onChange: digitsOnly })}
      />
      <TextField
        label={EDITOR.availableFrom}
        placeholder={EDITOR.availablePlaceholder}
        error={errors.availableFrom?.message}
        {...register('availableFrom')}
      />
      <h3>{EDITOR.included}</h3>
      <Checkbox label={EDITOR.water} {...register('water')} />
      <Checkbox label={EDITOR.electricity} {...register('electricity')} />
      <Checkbox label={EDITOR.wifi} {...register('wifi')} />
      <ListInput
        label={EDITOR.otherIncluded}
        items={other}
        onChange={onOther}
        placeholder={EDITOR.otherPlaceholder}
        addLabel={EDITOR.addOther}
        removeLabel={EDITOR.removeOther}
      />
      <SelectField label={EDITOR.sharing} {...register('sharing')}>
        {Object.entries(EDITOR.sharingOptions).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
    </>
  );
}
