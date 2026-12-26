import { TERMS } from '@rayza/content';
import { DocPage } from '../../features/site/doc-page';
import { SiteShell } from '../../features/site/site-shell';
import { pageMetadata } from '../../features/seo/metadata';

export const metadata = pageMetadata({
  title: TERMS.title,
  description: TERMS.lede,
  path: '/terms',
});

export default function TermsPage() {
  return (
    <SiteShell currentPath="/terms">
      <DocPage content={TERMS} />
    </SiteShell>
  );
}
