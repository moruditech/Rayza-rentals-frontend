import { MY_ACCOUNT, TWO_STEP } from '@rayza/content';
import { TwoStepPanel } from '@rayza/ui';
import { useQueryClient } from '@tanstack/react-query';
import { EmailForm, NameForm, PasswordForm } from '../features/account/my-details';
import { useSession } from '../features/session/queries';
import { AppShell } from '../layouts/app-shell';
import { adminApi } from '../lib/api';
import { twoStepProblem } from '../lib/problem';
import { SESSION_KEY } from '../lib/query-client';

export function Component() {
  const client = useQueryClient();
  const account = useSession().data;
  return (
    <AppShell title={MY_ACCOUNT.title}>
      <div className="pn">
        {account ? (
          <>
            <section className="set">
              <h2>{MY_ACCOUNT.name}</h2>
              <div>
                <NameForm account={account} />
              </div>
            </section>
            <section className="set">
              <h2>{MY_ACCOUNT.email}</h2>
              <div>
                <p>{account.email}</p>
                <EmailForm />
              </div>
            </section>
            <section className="set">
              <h2>{MY_ACCOUNT.password}</h2>
              <div>
                <PasswordForm />
              </div>
            </section>
            {account.staffRole === 'super_admin' ? (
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
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
