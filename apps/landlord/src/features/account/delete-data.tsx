import { ACCOUNT, EMAIL_CHANGE } from '@rayza/content';
import { Button, Modal, TextField, useToast } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { problemText, refusedFields } from '../../lib/problem';

export function DeleteData() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const remove = useMutation({
    mutationFn: () => landlordApi.deleteAccount(password),
    // A full reload, so nothing about this landlord stays in memory.
    onSuccess: () => window.location.assign('/login?deleted=1'),
    onError: (failure) => {
      if (refusedFields(failure, ['password']).length > 0) {
        setError(EMAIL_CHANGE.wrongPassword);
        return;
      }
      close();
      toast(problemText(failure), 'bad');
    },
  });

  function close() {
    setOpen(false);
    setPassword('');
    setError(undefined);
  }

  return (
    <>
      <p>{ACCOUNT.dataText}</p>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {ACCOUNT.delete}
      </Button>
      {open ? (
        <Modal title={ACCOUNT.deleteTitle} onClose={close}>
          <p>{ACCOUNT.deleteBody}</p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (password === '') setError(EMAIL_CHANGE.needPassword);
              else remove.mutate();
            }}
          >
            <TextField
              label={EMAIL_CHANGE.password}
              type="password"
              autoComplete="current-password"
              error={error}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(undefined);
              }}
            />
            <div className="acts">
              <Button onClick={close}>{ACCOUNT.cancel}</Button>
              <Button type="submit" variant="danger" disabled={remove.isPending}>
                {ACCOUNT.deleteOk}
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
