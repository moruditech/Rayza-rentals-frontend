import { AVAILABILITY, ROOM_TYPE_LABELS } from '@rayza/content';
import { Button, Callout, useToast } from '@rayza/ui';
import { formatRand } from '@rayza/utils';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { publicApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';

const BAD_LINK = ['LINK_INVALID', 'NOT_FOUND', 'VALIDATION_FAILED'];

const failure = (error: unknown) =>
  hasCode(error, ...BAD_LINK) ? AVAILABILITY.badLink : problemText(error);

/** The page from the email link. Works without signing in. */
export function AvailabilityAnswer({ token }: { token: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const room = useQuery({
    queryKey: ['availability', token],
    queryFn: () => publicApi.availability(token),
  });
  const answer = useMutation({
    mutationFn: (value: 'available' | 'rented') => publicApi.answerAvailability(token, value),
    onSuccess: (_reply, value) => {
      toast(value === 'available' ? AVAILABILITY.confirmed : AVAILABILITY.rented);
      void navigate('/', { replace: true });
    },
  });

  if (room.isPending) return null;
  if (room.isError) return <Callout tone="bad">{failure(room.error)}</Callout>;

  const { areaName, roomType, rentCents } = room.data;

  return (
    <div className="pn pn-ask">
      <h2 className="ask-h">{AVAILABILITY.title}</h2>
      <p className="lede">
        <b>
          {roomType ? ROOM_TYPE_LABELS[roomType] : AVAILABILITY.room} in {areaName}
        </b>
        {rentCents === null ? null : `, ${formatRand(rentCents)} ${AVAILABILITY.perMonth}`}
      </p>
      {answer.error ? <Callout tone="bad">{failure(answer.error)}</Callout> : null}
      <div className="acts acts-ask">
        <Button
          variant="primary"
          disabled={answer.isPending}
          onClick={() => answer.mutate('available')}
        >
          {AVAILABILITY.yes}
        </Button>
        <Button disabled={answer.isPending} onClick={() => answer.mutate('rented')}>
          {AVAILABILITY.no}
        </Button>
      </div>
      <p className="hint hint-ask">{AVAILABILITY.note}</p>
    </div>
  );
}
