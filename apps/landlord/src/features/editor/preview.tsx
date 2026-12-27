import { EDITOR, INCLUSION_LABELS, ROOM_TYPE_LABELS, ROOMS, TERM_LABELS } from '@rayza/content';
import { Stamp } from '@rayza/ui';
import { formatRand } from '@rayza/utils';
import { OFFERED, type EditorValues } from './form';
import type { Tier } from '../listings/model';

const STAMP = {
  registered: 'unverified',
  documents_checked: 'documents',
  visited: 'visited',
} as const;

export function Preview({
  values,
  area,
  cover,
  tier,
}: {
  values: EditorValues;
  area: string;
  cover: string | null;
  tier: Tier;
}) {
  const terms = (Object.keys(TERM_LABELS) as (keyof typeof TERM_LABELS)[])
    .filter((term) => values[term])
    .map((term, index) => (index ? TERM_LABELS[term].toLowerCase() : TERM_LABELS[term]))
    .join(', ');
  const included = [
    ...OFFERED.filter((name) => values[name]).map((name) => INCLUSION_LABELS[name]),
    ...values.otherInclusions,
  ]
    .slice(0, 3)
    .join(', ');

  return (
    <div className="row-a">
      <span className="ph">
        {cover ? (
          <img width="208" height="156" alt={EDITOR.coverAlt} src={cover} />
        ) : (
          <span className="ph-none" />
        )}
      </span>
      <span className="rb">
        <span className="t">
          {ROOM_TYPE_LABELS[values.roomType]} in {area || ROOMS.yourArea}
        </span>
        <span className="d">{terms || EDITOR.noTerms}</span>
        <span className="d">{included || EDITOR.nothingIncluded}</span>
        <span className="meta">
          <Stamp tier={STAMP[tier]} />
          <span>{EDITOR.confirmedToday}</span>
        </span>
      </span>
      <span className="rr">
        <span className="rent">{formatRand(Number(values.rent) * 100)}</span>
        <span className="per">{EDITOR.perMonth}</span>
      </span>
    </div>
  );
}
