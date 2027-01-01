import { zodResolver } from '@hookform/resolvers/zod';
import type { Listing, Location, Property } from '@rayza/api-client';
import { EDITOR } from '@rayza/content';
import { Button, Callout, Icon, Stepper } from '@rayza/ui';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { Tier } from '../listings/model';
import { editorSchema, hasPlace, propertyValues, toForm, type EditorValues } from './form';
import { Preview } from './preview';
import { PhotosStep } from './photos-step';
import { PlaceStep } from './place-step';
import { ReviewStep } from './review-step';
import { RoomStep } from './room-step';
import { TermsStep } from './terms-step';
import { useEditorSave } from './use-editor-save';

export function Editor({
  listing,
  properties,
  towns,
  areas,
  tier,
  hasDocuments,
}: {
  listing?: Listing;
  properties: Property[];
  towns: Location[];
  areas: Location[];
  tier: Tier;
  hasDocuments: boolean;
}) {
  const [step, setStep] = useState(1);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editorSchema),
    defaultValues: toForm(
      listing,
      properties.find((property) => property.id === listing?.propertyId),
    ),
  });
  const values = useWatch({ control }) as EditorValues;
  const saver = useEditorSave(listing, properties, (id) => setValue('propertyId', id));

  const photos = saver.listing?.photos ?? [];
  const area = areas.find((item) => item.id === values.areaId)?.name ?? '';
  const cover = photos[0]?.thumbUrl ?? null;
  const checks = [
    { label: EDITOR.checks.area, ok: values.areaId !== '' },
    { label: EDITOR.checks.rent, ok: Number(values.rent) > 0 },
    { label: EDITOR.checks.photos, ok: photos.length >= 3 },
    { label: EDITOR.checks.documents, ok: tier !== 'registered' || hasDocuments },
  ];
  const ready = checks.every((check) => check.ok) && hasPlace(values);
  // A rented room is not submitted. It is reviewed, if needed, when relisted.
  const rented = listing?.status === 'rented';
  const preview = <Preview values={values} area={area} cover={cover} tier={tier} />;

  // A mistake on this step keeps you on it.
  const go = (next: number) =>
    handleSubmit((valid) => {
      void saver.keep(valid);
      setStep(Math.min(5, Math.max(1, next)));
      window.scrollTo(0, 0);
    })();

  function pickProperty(id: string) {
    const chosen = propertyValues(saver.properties.find((property) => property.id === id));
    for (const [name, value] of Object.entries(chosen)) {
      setValue(name as keyof typeof chosen, value);
    }
  }

  const fields = { register, errors };

  return (
    <>
      <a className="back" href="/listings">
        <Icon name="back" size={16} /> {EDITOR.back}
      </a>
      <div className="ed2">
        <form
          className="pn"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <Stepper steps={EDITOR.steps} current={step} onSelect={(next) => void go(next)} />
          <div className="fm">
            <h2>{EDITOR.steps[step - 1]}</h2>
            <div className="d">{EDITOR.intros[step - 1]}</div>
            {step === 1 ? (
              <PlaceStep
                {...fields}
                towns={towns}
                areas={areas}
                areaId={values.areaId}
                onClearArea={() => setValue('areaId', '')}
                properties={saver.properties}
                propertyId={values.propertyId}
                onPickProperty={pickProperty}
              />
            ) : null}
            {step === 2 ? (
              <RoomStep
                {...fields}
                other={values.otherInclusions}
                onOther={(items) => setValue('otherInclusions', items)}
              />
            ) : null}
            {step === 3 ? (
              <TermsStep
                {...fields}
                rules={values.rules}
                onRules={(rules) => setValue('rules', rules)}
              />
            ) : null}
            {step === 4 ? (
              <PhotosStep listing={saver.listing} onListing={saver.setListing} />
            ) : null}
            {step === 5 ? (
              <>
                <div className="pv-m">{preview}</div>
                <ReviewStep checks={checks} />
              </>
            ) : null}
            {saver.failed ? <Callout tone="bad">{saver.failed}</Callout> : null}
            <div className="bar-a">
              <Button disabled={step === 1} onClick={() => void go(step - 1)}>
                {EDITOR.backStep}
              </Button>
              {rented ? null : (
                <button
                  type="button"
                  className="lnk"
                  disabled={saver.busy}
                  onClick={() => void handleSubmit((valid) => saver.save(valid))()}
                >
                  {EDITOR.saveDraft}
                </button>
              )}
              {step === 5 ? (
                <Button
                  variant="primary"
                  disabled={(!rented && !ready) || saver.busy}
                  onClick={() => void handleSubmit((valid) => saver.submit(valid))()}
                >
                  {rented ? EDITOR.save : EDITOR.submit}
                </Button>
              ) : (
                <Button variant="primary" onClick={() => void go(step + 1)}>
                  {EDITOR.next}
                </Button>
              )}
            </div>
          </div>
        </form>
        <aside className="pv pn" aria-label={EDITOR.preview}>
          <h2>{EDITOR.preview}</h2>
          {preview}
          <p className="d pv-saved">{saver.savedText}</p>
        </aside>
      </div>
    </>
  );
}
