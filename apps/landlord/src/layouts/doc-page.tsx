import type { DocPageContent } from '@rayza/content';
import { PublicPage } from './public-page';

export function DocPage({ content }: { content: DocPageContent }) {
  return (
    <PublicPage title={content.title}>
      <p className="lede lede-doc">{content.lede}</p>
      <div className="pn pn-doc">
        {content.sections.map(({ heading, text }) => (
          <section className="set" key={heading}>
            <h2>{heading}</h2>
            <div>{text}</div>
          </section>
        ))}
      </div>
    </PublicPage>
  );
}
