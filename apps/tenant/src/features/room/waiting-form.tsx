'use client';

import { WAITING } from '@rayza/content';
import { browserApi } from '../../lib/browser-api';
import { EmailForm } from '../site/email-form';

/** For a rented or coming soon room: leave an email address to hear when it is listed again. */
export function WaitingForm({ slug }: { slug: string }) {
  return (
    <EmailForm
      title={WAITING.title}
      kept={WAITING.kept}
      send={async (email) => (await browserApi()).joinWaitingList(slug, email)}
    />
  );
}
