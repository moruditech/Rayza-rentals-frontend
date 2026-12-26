import { SAFETY_GUIDE as guide } from '@rayza/content';
import { Stamp } from '@rayza/ui';
import { Section } from '../../features/room/section';
import { SiteShell } from '../../features/site/site-shell';
import { pageMetadata } from '../../features/seo/metadata';

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.lede,
  path: '/safety',
});

export default function SafetyPage() {
  return (
    <SiteShell currentPath="/safety">
      <article className="wrap doc">
        <h1>{guide.title}</h1>
        <p className="lede">{guide.lede}</p>
        <Section title={guide.payHeading}>
          <p>{guide.pay}</p>
        </Section>
        <Section title={guide.badgeHeading}>
          <p>
            <Stamp tier="documents" /> {guide.documents}
          </p>
          <p>
            <Stamp tier="visited" /> {guide.visited}
          </p>
        </Section>
        <Section title={guide.viewHeading}>
          <ul className="plain">
            {guide.view.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </Section>
        <Section title={guide.paying}>
          <p>{guide.payingText}</p>
        </Section>
        <Section title={guide.signsHeading}>
          <ul className="plain">
            {guide.signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </Section>
        <Section title={guide.reportHeading}>
          <p>{guide.report}</p>
        </Section>
        <Section title={guide.scamHeading}>
          <p>{guide.scam}</p>
        </Section>
        <Section title={guide.notHeading}>
          <p>{guide.not}</p>
        </Section>
      </article>
    </SiteShell>
  );
}
