import { PROBLEMS } from '@rayza/content';
import { buttonClass } from '@rayza/ui';
import { BareLayout } from '../layouts/bare-layout';
import { useSession } from '../features/session/queries';

export function Component() {
  const session = useSession();
  return (
    <BareLayout title={PROBLEMS.notFoundTitle} signedIn={Boolean(session.data)}>
      <p className="lede">{PROBLEMS.notFound}</p>
      <a className={buttonClass({ variant: 'primary' })} href="/">
        {PROBLEMS.home}
      </a>
    </BareLayout>
  );
}
