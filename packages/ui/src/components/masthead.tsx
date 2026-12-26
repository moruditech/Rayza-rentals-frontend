import { MASTHEAD, SAFETY } from '@rayza/content';
import { plural } from '@rayza/utils';
import { Stamp } from './stamp';

export function Masthead({
  roomCount,
  titleLines = MASTHEAD.titleLines,
}: {
  roomCount: number;
  titleLines?: readonly [string, string];
}) {
  return (
    <>
      <section className="mast">
        <div className="wrap mast-in">
          <div>
            <h1>
              {titleLines[0]}
              <br />
              {titleLines[1]}
            </h1>
            <p className="dek">
              <b>{plural(roomCount, 'room')}</b>
              {MASTHEAD.dekAfterCount}
            </p>
          </div>
          <details className="legend">
            <summary>{MASTHEAD.legendTitle}</summary>
            <dl>
              <div>
                <dt>
                  <Stamp tier="visited" />
                </dt>
                <dd>{MASTHEAD.visited}</dd>
              </div>
              <div>
                <dt>
                  <Stamp tier="documents" />
                </dt>
                <dd>{MASTHEAD.documents}</dd>
              </div>
              <div>
                <dt>{MASTHEAD.confirmedTerm}</dt>
                <dd>{MASTHEAD.confirmed}</dd>
              </div>
            </dl>
          </details>
        </div>
      </section>
      <div className="strip">
        <div className="wrap">
          {SAFETY.strip} <a href="/safety">{SAFETY.linkText}</a>
        </div>
      </div>
    </>
  );
}
