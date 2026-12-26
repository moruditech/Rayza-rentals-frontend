'use client';

import { useState } from 'react';
import { Button } from '../components/button';
import { Callout } from '../components/callout';
import { PanelEmpty } from '../components/empty-state';
import { TextField } from '../components/field';
import { KpiStrip } from '../components/kpi';
import { Menu, MenuItem } from '../components/menu';
import { Panel } from '../components/panel';
import { DashboardShell } from '../components/shell';
import { State } from '../components/state';
import { Stepper } from '../components/stepper';
import { Table } from '../components/table';
import { Tabs } from '../components/tabs';
import { Icon } from '../icons/icon';
import { IconSprite } from '../icons/icon-sprite';
import { ThemeToggle } from './theme-toggle';

export function DashboardGallery({ product }: { product: 'Landlords' | 'Admin' }) {
  const [tab, setTab] = useState<'all' | 'live' | 'drafts'>('all');
  const [step, setStep] = useState(3);

  return (
    <>
      <IconSprite />
      <DashboardShell
        product={product}
        homeHref="/preview"
        title="Overview"
        currentHref="/preview"
        mobileNav={product === 'Admin' ? 'chips' : 'tabs'}
        nav={[
          {
            items: [
              { href: '/preview', label: 'Overview', icon: 'grid', badge: 2, badgeTone: 'hot' },
              { href: '#listings', label: 'Listings', icon: 'list', badge: 4 },
              { href: '#verification', label: 'Verification', icon: 'shield' },
              { href: '#account', label: 'Account', icon: 'user' },
            ],
          },
        ]}
        sideLinks={[{ href: '#help', label: 'Contact Admin', icon: 'help' }]}
        user={{ name: 'Thandi Mokoena', detail: 'Documents checked', onSignOut: () => {} }}
        actions={
          product === 'Landlords' ? (
            <Button variant="primary" size="sm">
              <Icon name="plus" size={18} /> New listing
            </Button>
          ) : undefined
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <div>
            <ThemeToggle />
          </div>
          <KpiStrip
            items={[
              { label: 'Views', value: 128, note: 'across 4 rooms' },
              { label: 'Contact taps', value: 14, note: '11% of views' },
              { label: 'Live rooms', value: 1, note: 'visible to tenants' },
              { label: 'In review', value: 0, note: 'usually one working day' },
            ]}
          />
          <Callout>
            <b>Email is not working right now.</b> Messages are queued.
          </Callout>
          <Callout tone="bad">Photo upload is unavailable right now.</Callout>
          <Panel title="Your rooms" count={2}>
            <Tabs
              label="Listings"
              selected={tab}
              onSelect={setTab}
              tabs={[
                { id: 'all', label: 'All', count: 2 },
                { id: 'live', label: 'Live', count: 1 },
                { id: 'drafts', label: 'Drafts', count: 1 },
              ]}
            />
            <Table
              columns="minmax(0,2fr) 1fr 1fr 130px"
              headings={['Room', 'Status', 'Rent', '']}
              rows={[
                {
                  id: '1',
                  cells: [
                    'Single room in Klarinet',
                    <State key="s" status="active" />,
                    'R950',
                    <span className="c-act" key="a">
                      <Button size="xs">Edit</Button>
                      <Menu label="More actions for Single room in Klarinet">
                        <MenuItem>Pause</MenuItem>
                        <MenuItem danger>Delete</MenuItem>
                      </Menu>
                    </span>,
                  ],
                },
                {
                  id: '2',
                  cells: [
                    'Bachelor flat in Reyno Ridge',
                    <State key="s" status="rejected" />,
                    'R1 700',
                    <Button size="xs" key="a">
                      Continue editing
                    </Button>,
                  ],
                },
              ]}
            />
          </Panel>
          <Panel title="New listing">
            <Stepper
              steps={['Place', 'Room and rent', 'Terms and rules', 'Photos', 'Review']}
              current={step}
              onSelect={setStep}
            />
            <div style={{ padding: 20, maxWidth: 420 }}>
              <TextField label="Nearby landmark (public)" placeholder="Near the taxi rank" />
            </div>
          </Panel>
          <Panel title="Needs your attention">
            <PanelEmpty>
              Nothing needs your attention. We will tell you when a room needs confirming.
            </PanelEmpty>
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
