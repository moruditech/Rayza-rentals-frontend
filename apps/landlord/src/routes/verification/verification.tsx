import { LANDLORD_NAV } from '@rayza/content';
import { useRooms, useVerifications } from '../../features/listings/queries';
import { DocumentsSection } from '../../features/verification/documents-section';
import { LevelSection } from '../../features/verification/level-section';
import { newest } from '../../features/verification/model';
import { VisitSection } from '../../features/verification/visit-section';
import { Problem } from '../../layouts/problem';
import { SignedInPage } from '../../layouts/signed-in-page';

function Verification() {
  const verifications = useVerifications();
  const { rooms } = useRooms();
  const { data, error, refetch } = verifications;
  if (!data) return error ? <Problem error={error} onRetry={() => void refetch()} /> : null;

  return (
    <div className="pn">
      <LevelSection {...data} />
      <DocumentsSection latest={newest(data.items, 'documents')} />
      <VisitSection latest={newest(data.items, 'visit')} rooms={rooms} />
    </div>
  );
}

export function Component() {
  return (
    <SignedInPage title={LANDLORD_NAV.verification}>
      <Verification />
    </SignedInPage>
  );
}
