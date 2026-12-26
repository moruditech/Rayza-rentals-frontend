import { ROOMS } from '@rayza/content';
import { useParams } from 'react-router';
import { EditorLoader } from '../../features/editor/editor-loader';
import { SignedInPage } from '../../layouts/signed-in-page';

export function Component() {
  const { listingId } = useParams();
  return (
    <SignedInPage title={listingId ? ROOMS.editListing : ROOMS.newListing} editor>
      <EditorLoader listingId={listingId} />
    </SignedInPage>
  );
}
