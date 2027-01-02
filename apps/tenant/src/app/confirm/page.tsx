import { WAITING } from '@rayza/content';
import { pageMetadata } from '../../features/seo/metadata';
import { SiteShell } from '../../features/site/site-shell';
import { Confirm } from './confirm';

export const metadata = pageMetadata({
  title: WAITING.confirmTitle,
  description: WAITING.confirmTitle,
  path: '/confirm',
  index: false,
});

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <SiteShell>
      <div className="wrap doc">
        <h1>{WAITING.confirmTitle}</h1>
        {token ? <Confirm token={token} /> : <p className="lede">{WAITING.noLink}</p>}
      </div>
    </SiteShell>
  );
}
