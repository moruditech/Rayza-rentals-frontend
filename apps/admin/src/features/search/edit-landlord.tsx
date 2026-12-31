import type { AdminLandlord } from '@rayza/api-client';
import { ADD_LANDLORD, ADMIN_DIALOG, LANDLORD_SUPPORT } from '@rayza/content';
import { TextField } from '@rayza/ui';
import { useState } from 'react';
import { localMobile } from '../../lib/mobile';
import { ConfirmDialog } from '../review/confirm-dialog';
import { addLandlordSchema } from './add-schema';

export interface LandlordEdit {
  fullName?: string;
  mobile?: string;
  whatsappNumber?: string | null;
  reason: string;
}

/** 082 123 4567 as +27821234567, so an unchanged number is not sent. */
const international = (value: string) =>
  value.replace(/[\s()-]/g, '').replace(/^(\+27|27|0)/, '+27');

export function EditLandlordDialog({
  landlord,
  onConfirm,
  onClose,
}: {
  landlord: AdminLandlord;
  onConfirm: (body: LandlordEdit) => void;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(landlord.fullName);
  const [mobile, setMobile] = useState(localMobile(landlord.mobile ?? ''));
  const [whatsapp, setWhatsapp] = useState(localMobile(landlord.whatsappNumber ?? ''));
  const [errors, setErrors] = useState<{ name?: string; mobile?: string; whatsapp?: string }>({});

  const check = () => {
    const fields = addLandlordSchema.shape;
    const next = {
      name: fields.fullName.safeParse(fullName).success ? undefined : ADD_LANDLORD.badName,
      mobile: fields.mobile.safeParse(mobile).success ? undefined : ADD_LANDLORD.badMobile,
      whatsapp: fields.whatsappNumber.safeParse(whatsapp).success
        ? undefined
        : ADD_LANDLORD.badMobile,
    };
    setErrors(next);
    return !next.name && !next.mobile && !next.whatsapp;
  };

  return (
    <ConfirmDialog
      title={LANDLORD_SUPPORT.editTitle}
      body={LANDLORD_SUPPORT.editBody}
      ok={LANDLORD_SUPPORT.save}
      reasonLabel={ADMIN_DIALOG.reason}
      check={check}
      onClose={onClose}
      onConfirm={(reason) => {
        const body: LandlordEdit = { reason };
        if (fullName.trim() !== landlord.fullName) body.fullName = fullName.trim();
        if (international(mobile) !== landlord.mobile) body.mobile = international(mobile);
        const other = whatsapp.trim() === '' ? null : international(whatsapp);
        if (other !== landlord.whatsappNumber) body.whatsappNumber = other;
        if (Object.keys(body).length === 1) onClose();
        else onConfirm(body);
      }}
    >
      <TextField
        label={ADD_LANDLORD.name}
        autoComplete="off"
        error={errors.name}
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
      />
      <TextField
        label={ADD_LANDLORD.mobile}
        type="tel"
        autoComplete="off"
        error={errors.mobile}
        value={mobile}
        onChange={(event) => setMobile(event.target.value)}
      />
      <TextField
        label={ADD_LANDLORD.whatsApp}
        type="tel"
        autoComplete="off"
        error={errors.whatsapp}
        value={whatsapp}
        onChange={(event) => setWhatsapp(event.target.value)}
      />
    </ConfirmDialog>
  );
}
