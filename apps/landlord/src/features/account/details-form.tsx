import { zodResolver } from '@hookform/resolvers/zod';
import type { Account } from '@rayza/api-client';
import { ACCOUNT } from '@rayza/content';
import { Button, Callout, Modal, TextField, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { problemText, refusedFields } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';
import { detailsBody, detailsSchema, localMobile, type DetailsValues } from './schemas';

export function DetailsForm({ account, liveRooms }: { account: Account; liveRooms: number }) {
  const client = useQueryClient();
  const toast = useToast();
  const [asked, setAsked] = useState<DetailsValues | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      fullName: account.fullName,
      mobile: localMobile(account.mobile),
      whatsapp: localMobile(account.whatsappNumber),
    },
  });

  const save = useMutation({
    mutationFn: (values: DetailsValues) => landlordApi.updateAccount(detailsBody(values)),
    onSuccess: (next) => {
      client.setQueryData(SESSION_KEY, next);
      client.invalidateQueries({ queryKey: ['listings'] });
      toast(ACCOUNT.saved);
    },
    onError: (error) => {
      for (const field of refusedFields(error, ['fullName', 'mobile'])) {
        setError(field, {
          message: field === 'mobile' ? ACCOUNT.errors.mobile : ACCOUNT.errors.name,
        });
      }
      if (refusedFields(error, ['whatsappNumber']).length > 0) {
        setError('whatsapp', { message: ACCOUNT.errors.whatsapp });
      }
    },
  });

  function submit(values: DetailsValues) {
    const body = detailsBody(values);
    const numbersChanged =
      body.mobile !== account.mobile || body.whatsappNumber !== account.whatsappNumber;
    if (numbersChanged && liveRooms > 0) setAsked(values);
    else save.mutate(values);
  }

  const failed =
    save.error && refusedFields(save.error, ['fullName', 'mobile', 'whatsappNumber']).length === 0
      ? problemText(save.error)
      : null;

  return (
    <form noValidate onSubmit={handleSubmit(submit)}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={ACCOUNT.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        label={ACCOUNT.mobile}
        type="tel"
        autoComplete="tel"
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <TextField
        label={ACCOUNT.whatsapp}
        type="tel"
        error={errors.whatsapp?.message}
        {...register('whatsapp')}
      />
      <p className="hint">{ACCOUNT.numbersHint}</p>
      <Button type="submit" variant="primary" disabled={save.isPending}>
        {ACCOUNT.save}
      </Button>
      {asked ? (
        <Modal title={ACCOUNT.numbersTitle} onClose={() => setAsked(null)}>
          <p>{ACCOUNT.numbersBody(liveRooms)}</p>
          <div className="acts">
            <Button onClick={() => setAsked(null)}>{ACCOUNT.cancel}</Button>
            <Button
              variant="primary"
              onClick={() => {
                setAsked(null);
                save.mutate(asked);
              }}
            >
              {ACCOUNT.numbersOk}
            </Button>
          </div>
        </Modal>
      ) : null}
    </form>
  );
}
