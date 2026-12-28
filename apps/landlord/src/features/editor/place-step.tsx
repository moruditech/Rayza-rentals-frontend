import type { Location, Property } from '@rayza/api-client';
import { EDITOR } from '@rayza/content';
import { Checkbox, SelectField, TextField } from '@rayza/ui';
import { useState } from 'react';
import type { StepProps } from './step-props';

export function PlaceStep({
  register,
  errors,
  towns,
  areas,
  areaId,
  onClearArea,
  properties,
  propertyId,
  onPickProperty,
}: StepProps & {
  towns: Location[];
  areas: Location[];
  areaId: string;
  onClearArea: () => void;
  properties: Property[];
  propertyId: string;
  onPickProperty: (id: string) => void;
}) {
  const [chosen, setChosen] = useState('');
  // The chosen area decides the town. With one town there is nothing to choose.
  const townId =
    areas.find((area) => area.id === areaId)?.parentId ||
    chosen ||
    (towns.length === 1 ? (towns[0]?.id ?? '') : '');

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
      <SelectField
        label={EDITOR.town}
        value={townId}
        onChange={(event) => {
          setChosen(event.target.value);
          onClearArea();
        }}
      >
        <option value="">{EDITOR.chooseTown}</option>
        {towns.map((town) => (
          <option key={town.id} value={town.id}>
            {town.name}
          </option>
        ))}
      </SelectField>
      {/* Remounted per town, so that the chosen area is applied to the new list. */}
      <SelectField key={townId} label={EDITOR.area} {...register('areaId')}>
        <option value="">{EDITOR.chooseArea}</option>
        {areas
          .filter((area) => area.parentId === townId)
          .map((area) => (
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
