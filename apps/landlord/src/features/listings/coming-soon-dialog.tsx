import type { Listing } from '@rayza/api-client';
import { SOON } from '@rayza/content';
import { Button, Modal, TextField, useToast } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';

export function ComingSoonDialog({ listing, onClose }: { listing: Listing; onClose: () => void }) {
  const client = useQueryClient();
  const toast = useToast();
  const [date, setDate] = useState(listing.freeFrom ?? '');
  const [invalid, setInvalid] = useState(false);

  const save = useMutation({
    mutationFn: (freeFrom: string | null) => landlordApi.comingSoon(listing.id, freeFrom),
    onSuccess: (_reply, freeFrom) => {
      client.invalidateQueries({ queryKey: ['listings'] });
      toast(freeFrom === null ? SOON.removed : SOON.saved);
      onClose();
    },
    onError: (error) =>
      toast(hasCode(error, 'CONFLICT') ? SOON.needsReview : problemText(error), 'bad'),
  });

  return (
    <Modal title={SOON.title} onClose={onClose}>
      <TextField
        label={SOON.date}
        type="date"
        min={sastDate()}
        max={sastDate(90)}
        value={date}
        error={invalid ? SOON.badDate : undefined}
        onChange={(event) => setDate(event.target.value)}
      />
      <div className="acts">
        {listing.freeFrom ? (
          <Button variant="danger" disabled={save.isPending} onClick={() => save.mutate(null)}>
            {SOON.remove}
          </Button>
        ) : null}
        <Button
          variant="primary"
          disabled={save.isPending}
          onClick={() => {
            const ok = date >= sastDate() && date <= sastDate(90);
            setInvalid(!ok);
            if (ok) save.mutate(date);
          }}
        >
          {SOON.save}
        </Button>
      </div>
    </Modal>
  );
}
