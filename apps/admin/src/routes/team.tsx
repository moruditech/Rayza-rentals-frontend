import { TEAM } from '@rayza/content';
import { useTeam } from '../features/oversight/queries';
import { InviteForm } from '../features/team/invite-form';
import { TeamTable } from '../features/team/team-table';
import { AppShell } from '../layouts/app-shell';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useTeam();
  return (
    <AppShell title={TEAM.title}>
      <InviteForm />
      <div className="stack">
        <Loaded query={query}>{({ items }) => <TeamTable items={items} />}</Loaded>
      </div>
    </AppShell>
  );
}
