import { WAITING } from '@rayza/content';
import { pageMetadata } from '../../features/seo/metadata';
import { SiteShell } from '../../features/site/site-shell';
import { Leave } from './leave';

export const metadata = pageMetadata({
  title: WAITING.leaveTitle,
  description: WAITING.leaveTitle,
  path: '/unsubscribe',
  index: false,
});

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <SiteShell>
      <div className="wrap doc">
        <h1>{WAITING.leaveTitle}</h1>
        {token ? <Leave token={token} /> : <p className="lede">{WAITING.noLink}</p>}
      </div>
    </SiteShell>
  );
}
