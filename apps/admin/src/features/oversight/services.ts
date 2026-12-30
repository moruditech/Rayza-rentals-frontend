import type { SystemStatus } from '@rayza/api-client';
import { ADMIN_SYSTEM } from '@rayza/content';

type Health = SystemStatus['database'];
type Key = keyof typeof ADMIN_SYSTEM.services | keyof typeof ADMIN_SYSTEM.others;

export interface Service {
  key: Key;
  name: string;
  short: string;
  without: string;
  health: Health;
}

export const HEALTH_LABELS: Record<Health, string> = {
  ready: ADMIN_SYSTEM.ready,
  not_configured: ADMIN_SYSTEM.missing,
  failing: ADMIN_SYSTEM.failing,
};

/** The four main services, then any other setting that is not ready. */
export function services(status: SystemStatus): Service[] {
  const main = (Object.keys(ADMIN_SYSTEM.services) as (keyof typeof ADMIN_SYSTEM.services)[]).map(
    (key) => {
      const { name, overview, without } = ADMIN_SYSTEM.services[key];
      const provider = key === 'storage' ? status.storageProvider : null;
      return {
        key,
        name: provider ? `${name} (${ADMIN_SYSTEM.storageProviders[provider]})` : name,
        short: overview,
        without,
        health: status[key],
      };
    },
  );
  const others = (Object.keys(ADMIN_SYSTEM.others) as (keyof typeof ADMIN_SYSTEM.others)[])
    .filter((key) => status[key] !== 'ready')
    .map((key) => ({
      key,
      name: ADMIN_SYSTEM.others[key],
      short: ADMIN_SYSTEM.others[key],
      without: ADMIN_SYSTEM.otherWithout,
      health: status[key],
    }));
  return [...main, ...others];
}

export function notReady(status: SystemStatus): number {
  return services(status).filter((service) => service.health !== 'ready').length;
}
