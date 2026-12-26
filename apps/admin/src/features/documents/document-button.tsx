import { ADMIN_VERIFY } from '@rayza/content';
import { Button, Icon, useToast } from '@rayza/ui';
import { adminApi } from '../../lib/api';
import { env } from '../../lib/env';

/**
 * Opens a document through a single-use link, in a new tab. The app never reads or stores the file.
 * The tab is opened during the click, so the browser does not block it.
 */
export function DocumentButton({
  verificationId,
  documentId,
  name,
  available,
}: {
  verificationId: string;
  documentId: string;
  name: string;
  available: boolean;
}) {
  const toast = useToast();

  const open = async () => {
    const tab = window.open('', '_blank');
    if (!tab) {
      toast(ADMIN_VERIFY.openFailed, 'bad');
      return;
    }
    // The document page must not be able to reach back into the console.
    tab.opener = null;
    try {
      const { url } = await adminApi.documentLink(verificationId, documentId);
      tab.location.replace(new URL(url, env.VITE_API_URL).href);
    } catch {
      tab.close();
      toast(ADMIN_VERIFY.openFailed, 'bad');
    }
  };

  return (
    <Button size="xs" disabled={!available} onClick={() => void open()}>
      <Icon name="file" size={14} /> {name}
    </Button>
  );
}
