import { ABOUT } from '@rayza/content';
import { DocPage } from '../../features/site/doc-page';
import { SiteShell } from '../../features/site/site-shell';
import { pageMetadata } from '../../features/seo/metadata';

export const metadata = pageMetadata({
  title: ABOUT.title,
  description: ABOUT.lede,
  path: '/about',
});

export default function AboutPage() {
  return (
    <SiteShell currentPath="/about">
      <DocPage content={ABOUT} />
    </SiteShell>
  );
}
