import type { Location } from '@rayza/api-client';
import { ADMIN_LOCATIONS } from '@rayza/content';
import { Button, useToast } from '@rayza/ui';
import { useState, type FormEvent } from 'react';
import { adminApi } from '../../lib/api';
import { useAction } from '../review/use-action';
import { hasArea } from './towns';

export function TownForm({ locations }: { locations: Location[] }) {
  const provinces = locations.filter((place) => place.type === 'province' && place.active);
  const [name, setName] = useState('');
  const [chosen, setChosen] = useState('');
  const provinceId = chosen || (provinces[0]?.id ?? '');
  const toast = useToast();
  const add = useAction(
    async (town: string) => {
      await adminApi.createLocation({ type: 'town', name: town, parentId: provinceId });
      setName('');
    },
    () => ADMIN_LOCATIONS.townAdded,
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const town = name.trim();
    // Same rule as for areas: not already there under this parent.
    if (town.length < 2 || hasArea(locations, provinceId, town)) {
      toast(ADMIN_LOCATIONS.badTown, 'bad');
    } else add.mutate(town);
  };

  return (
    <div className="pn">
      <div className="set">
        <h2>{ADMIN_LOCATIONS.addTown}</h2>
        <div>
          <form className="row-s" noValidate onSubmit={submit}>
            <select
              className="fi"
              aria-label={ADMIN_LOCATIONS.province}
              value={provinceId}
              onChange={(event) => setChosen(event.target.value)}
            >
              {provinces.map((province) => (
                <option key={province.id} value={province.id}>
                  {province.name}
                </option>
              ))}
            </select>
            <input
              className="fi"
              aria-label={ADMIN_LOCATIONS.townName}
              placeholder={ADMIN_LOCATIONS.townName}
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Button type="submit" variant="primary" disabled={add.isPending || !provinceId}>
              {ADMIN_LOCATIONS.addTown}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
