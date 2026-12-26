import { TIER_LABELS, type Tier } from '@rayza/content';
import { Icon } from '../icons/icon';

export function Stamp({ tier }: { tier: Tier }) {
  if (tier === 'unverified') return <span className="stamp s-reg">{TIER_LABELS.unverified}</span>;
  const visited = tier === 'visited';
  return (
    <span className={visited ? 'stamp s-vis' : 'stamp s-doc'}>
      <Icon name={visited ? 'eye' : 'check'} size={15} /> {TIER_LABELS[tier]}
    </span>
  );
}
