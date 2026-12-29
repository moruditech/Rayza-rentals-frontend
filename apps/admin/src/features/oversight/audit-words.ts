import type { AuditPage } from '@rayza/api-client';
import { ADMIN_AUDIT, ADMIN_CONTACT } from '@rayza/content';

type Entry = AuditPage['items'][number];

/** "Account email changed (Video call)". A code without wording is shown as it is. */
export function actionText(entry: Entry): string {
  const label = ADMIN_AUDIT.actions[entry.action] ?? entry.action;
  const method = ADMIN_CONTACT.methods.find((m) => m.value === entry.meta.identityCheck);
  return method ? `${label} (${method.label})` : label;
}

/** "listing …a1b2c3": enough to match entries about the same thing. */
export function itemText({ entity }: Entry): string {
  const type = entity.type.replaceAll('_', ' ');
  return entity.id ? `${type} …${entity.id.slice(-6)}` : type;
}

export function whoText(
  entry: Entry,
  accountId: string | undefined,
  names?: ReadonlyMap<string, string>,
): string {
  if (entry.actorId && entry.actorId === accountId) return ADMIN_AUDIT.you;
  return (
    (entry.actorId ? names?.get(entry.actorId) : undefined) ?? ADMIN_AUDIT.who[entry.actorRole]
  );
}
