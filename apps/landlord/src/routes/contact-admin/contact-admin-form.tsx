import { zodResolver } from '@hookform/resolvers/zod';
import { CONTACT_ADMIN } from '@rayza/content';
import { Button, Callout, TextAreaField, TextField, useToast } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toMobile } from '../../features/session/mobile';
import { contactAdminSchema, type ContactAdminValues } from '../../features/session/schemas';
import { publicApi } from '../../lib/api';
import { problemText, refusedFields } from '../../lib/problem';

const FIELDS = ['name', 'mobile', 'message'] as const;

export function ContactAdminForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactAdminSchema),
    defaultValues: { name: '', mobile: '', message: '' },
  });
  const send = useMutation({
    mutationFn: (values: ContactAdminValues) =>
      publicApi.contactAdmin({ ...values, mobile: toMobile(values.mobile) ?? values.mobile }),
    onSuccess: () => {
      toast(CONTACT_ADMIN.sent);
      // A visitor who is not signed in lands on the sign-in page.
      void navigate('/');
    },
    onError: (error) => {
      for (const field of refusedFields(error, FIELDS)) {
        setError(field, { message: CONTACT_ADMIN.errors[field] }, { shouldFocus: true });
      }
    },
  });

  return (
    <form
      noValidate
      className="pn pn-form"
      onSubmit={handleSubmit((values) => send.mutate(values))}
    >
      <p className="lede lede-form">{CONTACT_ADMIN.lede}</p>
      {send.error && refusedFields(send.error, FIELDS).length === 0 ? (
        <Callout tone="bad">{problemText(send.error)}</Callout>
      ) : null}
      <TextField
        label={CONTACT_ADMIN.name}
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <TextField
        label={CONTACT_ADMIN.mobile}
        type="tel"
        inputMode="tel"
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <TextAreaField
        label={CONTACT_ADMIN.message}
        placeholder={CONTACT_ADMIN.messagePlaceholder}
        maxLength={1000}
        error={errors.message?.message}
        {...register('message')}
      />
      <Button type="submit" variant="primary" disabled={send.isPending}>
        {CONTACT_ADMIN.send}
      </Button>
    </form>
  );
}
