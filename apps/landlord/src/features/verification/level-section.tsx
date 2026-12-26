import type { VerificationList } from '@rayza/api-client';
import { VERIFICATION } from '@rayza/content';
import { Stamp } from '@rayza/ui';
import { longDate } from './model';

const STAMP = {
  registered: 'unverified',
  documents_checked: 'documents',
  visited: 'visited',
} as const;

export function LevelSection({ tier, items }: VerificationList) {
  const approved = items.find((item) => item.kind === 'documents' && item.status === 'approved');
  const text =
    tier === 'documents_checked'
      ? VERIFICATION.levels.documents_checked(
          approved?.decidedAt ? longDate(approved.decidedAt) : null,
        )
      : VERIFICATION.levels[tier];

  return (
    <>
      <section className="set">
        <h2>{VERIFICATION.level}</h2>
        <div>
          <p>
            <Stamp tier={STAMP[tier]} />
          </p>
          <p>{text}</p>
          <p className="d">{VERIFICATION.badges}</p>
        </div>
      </section>
      <section className="set">
        <h2>{VERIFICATION.meaning}</h2>
        <div>
          <p>
            <Stamp tier="documents" /> {VERIFICATION.meansDocuments}
          </p>
          <p>
            <Stamp tier="visited" /> {VERIFICATION.meansVisited}
          </p>
        </div>
      </section>
    </>
  );
}
