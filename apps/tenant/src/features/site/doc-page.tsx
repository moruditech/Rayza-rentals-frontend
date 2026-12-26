import type { DocPageContent } from '@rayza/content';

export function DocPage({ content }: { content: DocPageContent }) {
  return (
    <article className="wrap doc">
      <h1>{content.title}</h1>
      <p className="lede">{content.lede}</p>
      {content.sections.map((section) => (
        <section className="sec" key={section.heading}>
          <h2>{section.heading}</h2>
          <div className="sec-b">
            <p>{section.text}</p>
          </div>
        </section>
      ))}
    </article>
  );
}
