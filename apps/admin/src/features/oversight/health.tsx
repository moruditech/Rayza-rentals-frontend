import type { SystemStatus } from '@rayza/api-client';
import { HEALTH_LABELS } from './services';

export function Health({ value }: { value: SystemStatus['database'] }) {
  return (
    <span className={`state st-${value === 'ready' ? 'active' : 'suspended'}`}>
      {HEALTH_LABELS[value]}
    </span>
  );
}
