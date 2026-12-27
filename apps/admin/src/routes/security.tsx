import { TWO_STEP } from '@rayza/content';
import { TwoStepPanel } from '@rayza/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../features/session/queries';
import { AppShell } from '../layouts/app-shell';
import { adminApi } from '../lib/api';
import { twoStepProblem } from '../lib/problem';
import { SESSION_KEY } from '../lib/query-client';

export function Component() {
  const client = useQueryClient();
  const account = useSession().data;
  return (
    <AppShell title={TWO_STEP.security}>
      <div className="pn">
        {account ? (
          <section className="set">
            <h2>{TWO_STEP.title}</h2>
            <div>
              <TwoStepPanel
                on={account.twoStep}
                problem={twoStepProblem}
                actions={{
                  start: async (password) => (await adminApi.twoStep.start(password)).challenge,
                  confirm: async (challenge, code) => {
                    client.setQueryData(
                      SESSION_KEY,
                      await adminApi.twoStep.confirm(challenge, code),
                    );
                  },
                  resend: async (challenge) => {
                    await adminApi.twoStep.resend(challenge);
                  },
                  disable: async (password) => {
                    client.setQueryData(SESSION_KEY, await adminApi.twoStep.disable(password));
                  },
                }}
              />
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
