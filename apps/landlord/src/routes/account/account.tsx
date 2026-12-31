import { ACCOUNT, LANDLORD_NAV, TWO_STEP } from '@rayza/content';
import { Button, TwoStepPanel, useToast } from '@rayza/ui';
import { useQueryClient } from '@tanstack/react-query';
import { DeleteData } from '../../features/account/delete-data';
import { DetailsForm } from '../../features/account/details-form';
import { EmailForm } from '../../features/account/email-form';
import { PasswordForm } from '../../features/account/password-form';
import { useListings } from '../../features/listings/queries';
import { useSession, useSignOut } from '../../features/session/queries';
import { SignedInPage } from '../../layouts/signed-in-page';
import { landlordApi } from '../../lib/api';
import { problemText, twoStepProblem } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

export function Component() {
  const signOut = useSignOut();
  const toast = useToast();
  const client = useQueryClient();
  const { data: account } = useSession();
  const listings = useListings();
  const liveRooms = listings.data?.items.filter((item) => item.status === 'active').length ?? 0;

  return (
    <SignedInPage title={LANDLORD_NAV.account}>
      <div className="pn">
        {account && listings.data ? (
          <>
            <section className="set">
              <h2>{ACCOUNT.contact}</h2>
              <div>
                <DetailsForm account={account} liveRooms={liveRooms} />
              </div>
            </section>
            <section className="set">
              <h2>{ACCOUNT.email}</h2>
              <div>
                <p>{account.email}</p>
                <EmailForm />
              </div>
            </section>
            <section className="set">
              <h2>{ACCOUNT.password}</h2>
              <div>
                <PasswordForm />
              </div>
            </section>
            <section className="set">
              <h2>{TWO_STEP.title}</h2>
              <div>
                <TwoStepPanel
                  on={account.twoStep}
                  problem={twoStepProblem}
                  actions={{
                    start: async (password) =>
                      (await landlordApi.twoStep.start(password)).challenge,
                    confirm: async (challenge, code) => {
                      client.setQueryData(
                        SESSION_KEY,
                        await landlordApi.twoStep.confirm(challenge, code),
                      );
                    },
                    resend: async (challenge) => {
                      await landlordApi.twoStep.resend(challenge);
                    },
                    disable: async (password) => {
                      client.setQueryData(SESSION_KEY, await landlordApi.twoStep.disable(password));
                    },
                  }}
                />
              </div>
            </section>
            <section className="set">
              <h2>{ACCOUNT.data}</h2>
              <div>
                <DeleteData />
              </div>
            </section>
          </>
        ) : null}
        <section className="set">
          <h2>{LANDLORD_NAV.session}</h2>
          <div>
            <Button
              disabled={signOut.isPending}
              onClick={() =>
                signOut.mutate(undefined, {
                  onError: (error) => toast(problemText(error), 'bad'),
                })
              }
            >
              {LANDLORD_NAV.signOut}
            </Button>
          </div>
        </section>
      </div>
    </SignedInPage>
  );
}
