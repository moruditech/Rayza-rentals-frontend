import { ADMIN_LANDLORDS } from '@rayza/content';
import { Button, TextField } from '@rayza/ui';
import { useState, type FormEvent } from 'react';
import { adminApi } from '../../lib/api';
import { toMobile } from '../../lib/mobile';
import { useAction } from '../review/use-action';

function download(data: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** For a POPIA access request. The person does not need to have an account. */
export function ExportData() {
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState<{ email?: string; mobile?: string }>({});
  const run = useAction(
    async (body: { email: string; mobile?: string }) => {
      download(await adminApi.exportData(body), 'rayza-data-export.json');
    },
    () => ADMIN_LANDLORDS.exported,
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim();
    const number = mobile.trim() ? toMobile(mobile) : undefined;
    const next = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
        ? undefined
        : ADMIN_LANDLORDS.exportBadEmail,
      mobile: number === null ? ADMIN_LANDLORDS.exportBadMobile : undefined,
    };
    setErrors(next);
    if (!next.email && number !== null) {
      run.mutate({ email: address, ...(number === undefined ? {} : { mobile: number }) });
    }
  }

  return (
    <div className="pn export-data">
      <h2>{ADMIN_LANDLORDS.exportTitle}</h2>
      <form noValidate onSubmit={submit}>
        <TextField
          label={ADMIN_LANDLORDS.exportEmail}
          type="email"
          error={errors.email}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label={ADMIN_LANDLORDS.exportMobile}
          type="tel"
          error={errors.mobile}
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
        />
        <Button type="submit" disabled={run.isPending}>
          {ADMIN_LANDLORDS.exportAction}
        </Button>
      </form>
    </div>
  );
}
