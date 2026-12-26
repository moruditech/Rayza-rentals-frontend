import type { Location, Property } from '@rayza/api-client';
import { EDITOR } from '@rayza/content';
import { Checkbox, SelectField, TextField } from '@rayza/ui';
import type { StepProps } from './step-props';

export function PlaceStep({
  register,
  errors,
  areas,
  properties,
  propertyId,
  onPickProperty,
}: StepProps & {
  areas: Location[];
  properties: Property[];
  propertyId: string;
  onPickProperty: (id: string) => void;
}) {
  return (
    <>
      {properties.length > 0 ? (
        <SelectField
          label={EDITOR.property}
          value={propertyId}
          hint={propertyId ? EDITOR.sharedAddress : undefined}
          onChange={(event) => onPickProperty(event.target.value)}
        >
          <option value="">{EDITOR.newAddress}</option>
          {properties.map((property) => (
            <option key={property.id} value={property.id}>
              {property.exactAddress}, {property.areaName}
            </option>
          ))}
        </SelectField>
      ) : null}
      <SelectField label={EDITOR.area} {...register('areaId')}>
        <option value="">{EDITOR.chooseArea}</option>
        {areas.map((area) => (
          <option key={area.id} value={area.id}>
            {area.name}
          </option>
        ))}
      </SelectField>
      <TextField
        label={EDITOR.landmark}
        placeholder={EDITOR.landmarkPlaceholder}
        hint={EDITOR.landmarkHint}
        error={errors.landmarks?.message}
        {...register('landmarks')}
      />
      <TextField
        label={EDITOR.address}
        autoComplete="street-address"
        hint={EDITOR.addressHint}
        error={errors.address?.message}
        {...register('address')}
      />
      <Checkbox label={EDITOR.livesThere} {...register('livesOnProperty')} />
    </>
  );
}
