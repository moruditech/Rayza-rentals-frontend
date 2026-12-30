import type { Location } from '@rayza/api-client';
import { ADMIN_LOCATIONS } from '@rayza/content';
import { Button, Modal, useToast } from '@rayza/ui';
import { useState, type FormEvent } from 'react';
import { adminApi } from '../../lib/api';
import { useAction } from '../review/use-action';
import { hasArea, type Town } from './towns';

export function TownPanel({ town, locations }: { town: Town; locations: Location[] }) {
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(false);
  const toast = useToast();
  const switchOn = useAction(
    async (id: string) => {
      await adminApi.updateLocation(id, { active: true });
      setConfirming(false);
    },
    () => ADMIN_LOCATIONS.switchedOn,
  );
  const add = useAction(
    async (area: string) => {
      await adminApi.createLocation({ type: 'area', name: area, parentId: town.id });
      setName('');
    },
    () => ADMIN_LOCATIONS.added,
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const area = name.trim();
    if (area.length < 2 || hasArea(locations, town.id, area)) toast(ADMIN_LOCATIONS.bad, 'bad');
    else add.mutate(area);
  };

  return (
    <div className="pn">
      <div className="ph2">
        <h2>{town.title}</h2>
        <span className="d">
          {town.hidden ? `${ADMIN_LOCATIONS.hidden} · ` : null}
          {ADMIN_LOCATIONS.areas(town.areas.length)}
        </span>
        {town.hidden ? (
          <Button size="xs" variant="primary" onClick={() => setConfirming(true)}>
            {ADMIN_LOCATIONS.switchOn}
          </Button>
        ) : null}
      </div>
      <div className="chips">
        {town.areas.map((area) => (
          <span className="chip" key={area.id}>
            {area.name}
          </span>
        ))}
      </div>
      <div className="set">
        <h2>{ADMIN_LOCATIONS.add}</h2>
        <div>
          <form className="row-s" noValidate onSubmit={submit}>
            <input
              className="fi"
              aria-label={ADMIN_LOCATIONS.placeholder}
              placeholder={ADMIN_LOCATIONS.placeholder}
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Button type="submit" variant="primary" disabled={add.isPending}>
              {ADMIN_LOCATIONS.submit}
            </Button>
          </form>
        </div>
      </div>
      {confirming ? (
        <Modal
          title={ADMIN_LOCATIONS.switchOnTitle(town.name)}
          onClose={() => setConfirming(false)}
        >
          <p>{ADMIN_LOCATIONS.switchOnBody}</p>
          <div className="acts">
            <Button onClick={() => setConfirming(false)}>{ADMIN_LOCATIONS.cancel}</Button>
            <Button
              variant="primary"
              disabled={switchOn.isPending}
              onClick={() => switchOn.mutate(town.id)}
            >
              {ADMIN_LOCATIONS.switchOn}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
