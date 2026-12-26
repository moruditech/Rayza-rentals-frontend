import { POPIA } from '@rayza/content';
import { DocPage } from '../../features/site/doc-page';
import { SiteShell } from '../../features/site/site-shell';
import { pageMetadata } from '../../features/seo/metadata';

export const metadata = pageMetadata({
  title: POPIA.title,
  description: POPIA.lede,
  path: '/popia',
});

export default function PopiaPage() {
  return (
    <SiteShell currentPath="/popia">
      <DocPage content={POPIA} />
    </SiteShell>
  );
}
