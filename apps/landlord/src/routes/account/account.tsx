import { ACCOUNT, LANDLORD_NAV } from '@rayza/content';
import { Button, useToast } from '@rayza/ui';
import { DeleteData } from '../../features/account/delete-data';
import { DetailsForm } from '../../features/account/details-form';
import { PasswordForm } from '../../features/account/password-form';
import { useListings } from '../../features/listings/queries';
import { useSession, useSignOut } from '../../features/session/queries';
import { SignedInPage } from '../../layouts/signed-in-page';
import { problemText } from '../../lib/problem';

export function Component() {
  const signOut = useSignOut();
  const toast = useToast();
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
                <p className="hint">{ACCOUNT.emailHint}</p>
              </div>
            </section>
            <section className="set">
              <h2>{ACCOUNT.password}</h2>
              <div>
                <PasswordForm />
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
