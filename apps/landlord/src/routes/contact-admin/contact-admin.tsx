import { LANDLORD_NAV } from '@rayza/content';
import { PublicPage } from '../../layouts/public-page';
import { ContactAdminForm } from './contact-admin-form';

export function Component() {
  return (
    <PublicPage title={LANDLORD_NAV.contact}>
      <ContactAdminForm />
    </PublicPage>
  );
}
