import { TenantGallery } from '@rayza/ui/preview';
import { notFound } from 'next/navigation';

/** Component preview, for development only. */
export default function PreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <TenantGallery />;
}
