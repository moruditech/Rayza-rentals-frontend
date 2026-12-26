import { VERIFICATION } from '@rayza/content';
import { Button, Modal, SelectField, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import type { Room } from '../listings/model';
import { DAYS, nextDate } from './model';

export function VisitDialog({ rooms, onClose }: { rooms: Room[]; onClose: () => void }) {
  const client = useQueryClient();
  const toast = useToast();
  const [day, setDay] = useState<(typeof DAYS)[number]>('Monday');
  const [listingId, setListingId] = useState(rooms[0]?.listing.id ?? '');

  const send = useMutation({
    mutationFn: () =>
      landlordApi.requestVisit({ listingId, preferredDay: nextDate(day, new Date()) }),
    onSuccess: () => {
      toast(VERIFICATION.visitSent);
      client.invalidateQueries({ queryKey: ['verifications'] });
      onClose();
    },
    onError: (error) =>
      toast(hasCode(error, 'CONFLICT') ? VERIFICATION.alreadySent : problemText(error), 'bad'),
  });

  return (
    <Modal title={VERIFICATION.visit} onClose={onClose}>
      <p>{VERIFICATION.visitBody}</p>
      <SelectField
        label={VERIFICATION.day}
        value={day}
        onChange={(event) => setDay(event.target.value as (typeof DAYS)[number])}
      >
        {DAYS.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </SelectField>
      <SelectField
        label={VERIFICATION.room}
        value={listingId}
        onChange={(event) => setListingId(event.target.value)}
      >
        {rooms.length === 0 ? <option value="">{VERIFICATION.noLiveRoom}</option> : null}
        {rooms.map((room) => (
          <option key={room.listing.id} value={room.listing.id}>
            {room.title}
          </option>
        ))}
      </SelectField>
      <div className="acts">
        <Button onClick={onClose}>{VERIFICATION.cancel}</Button>
        <Button
          variant="primary"
          disabled={!listingId || send.isPending}
          onClick={() => send.mutate()}
        >
          {VERIFICATION.sendRequest}
        </Button>
      </div>
    </Modal>
  );
}
