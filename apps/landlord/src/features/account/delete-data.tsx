import { ACCOUNT } from '@rayza/content';
import { Button, Modal, useToast } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';

export function DeleteData() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const remove = useMutation({
    mutationFn: () => landlordApi.deleteAccount(),
    // A full reload, so nothing about this landlord stays in memory.
    onSuccess: () => window.location.assign('/login?deleted=1'),
    onError: (error) => {
      setOpen(false);
      toast(problemText(error), 'bad');
    },
  });

  return (
    <>
      <p>{ACCOUNT.dataText}</p>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {ACCOUNT.delete}
      </Button>
      {open ? (
        <Modal title={ACCOUNT.deleteTitle} onClose={() => setOpen(false)}>
          <p>{ACCOUNT.deleteBody}</p>
          <div className="acts">
            <Button onClick={() => setOpen(false)}>{ACCOUNT.cancel}</Button>
            <Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate()}>
              {ACCOUNT.deleteOk}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
