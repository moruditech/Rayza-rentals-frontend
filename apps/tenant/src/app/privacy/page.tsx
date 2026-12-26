import { PRIVACY } from '@rayza/content';
import { DocPage } from '../../features/site/doc-page';
import { SiteShell } from '../../features/site/site-shell';
import { pageMetadata } from '../../features/seo/metadata';

export const metadata = pageMetadata({
  title: PRIVACY.title,
  description: PRIVACY.lede,
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <SiteShell currentPath="/privacy">
      <DocPage content={PRIVACY} />
    </SiteShell>
  );
}
