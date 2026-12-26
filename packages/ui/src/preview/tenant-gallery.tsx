'use client';

import { useState } from 'react';
import { Button } from '../components/button';
import { Dock } from '../components/dock';
import { EmptyState } from '../components/empty-state';
import { Checkbox, MoneyField, SelectField, TextAreaField } from '../components/field';
import { SiteFooter } from '../components/footer';
import { ListingRow, ListingRows } from '../components/listing-row';
import { Masthead } from '../components/masthead';
import { Modal } from '../components/modal';
import { SaveButton } from '../components/save-button';
import { SiteHeader } from '../components/site-header';
import { Stamp } from '../components/stamp';
import { ToastProvider, useToast } from '../components/toast';
import { Icon } from '../icons/icon';
import { SAMPLE_IMAGE } from './sample-image';
import { ThemeToggle } from './theme-toggle';

function Pieces() {
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const toggle = () => setSaved((value) => !value);

  return (
    <div className="site">
      <SiteHeader currentPath="/" savedCount={saved ? 1 : 0} />
      <main id="main" className="site-main">
        <Masthead roomCount={10} />
        <div className="wrap" style={{ paddingTop: 24, paddingBottom: 24 }}>
          <ThemeToggle />
          <ListingRows>
            <ListingRow
              href="/preview"
              title="Single room in Klarinet"
              image={{ src: SAMPLE_IMAGE, alt: 'Sample photo of the single room' }}
              rentCents={95000}
              terms="Month-to-month, No payslip required"
              inclusions={['Water included', 'Prepaid electricity', 'Own entrance']}
              tier="visited"
              confirmedDaysAgo={2}
              action={
                <SaveButton saved={saved} title="Single room in Klarinet" onToggle={toggle} />
              }
            />
            <ListingRow
              href="/preview"
              title="Shared room in Tasbet Park"
              image={{ src: SAMPLE_IMAGE, alt: 'Sample photo of the shared room' }}
              rentCents={75000}
              terms="Month-to-month, Short stay accepted"
              inclusions={['Water included']}
              tier="documents"
              confirmedDaysAgo={12}
            />
          </ListingRows>
          <p>
            <Stamp tier="visited" /> <Stamp tier="documents" /> <Stamp tier="unverified" />
          </p>
          <p>
            <Button variant="primary">Primary</Button> <Button>Secondary</Button>{' '}
            <Button size="sm" onClick={() => setOpen(true)}>
              Open dialog
            </Button>{' '}
            <Button size="sm" onClick={() => toast('Link copied.')}>
              Show toast
            </Button>
          </p>
          <div style={{ maxWidth: 420 }}>
            <SelectField label="Room type">
              <option>Single room</option>
              <option>Bachelor flat</option>
            </SelectField>
            <MoneyField label="To" placeholder="No limit" />
            <TextAreaField label="What is wrong?" error="Tell us what is wrong." />
            <Checkbox label="Month-to-month" />
          </div>
          <EmptyState
            title="No rooms match these filters"
            action={<Button variant="primary">Clear all filters</Button>}
          >
            Remove a filter to see more rooms.
          </EmptyState>
        </div>
      </main>
      <Dock>
        <Button variant="primary">
          <Icon name="chat" /> WhatsApp
        </Button>
        <Button>
          <Icon name="phone" /> Call
        </Button>
      </Dock>
      <SiteFooter />
      {open ? (
        <Modal title="Report this listing" onClose={() => setOpen(false)}>
          <p>Tell us what is wrong.</p>
          <div className="row-e">
            <Button size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={() => setOpen(false)}>
              Send report
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

export function TenantGallery() {
  return (
    <ToastProvider>
      <Pieces />
    </ToastProvider>
  );
}
