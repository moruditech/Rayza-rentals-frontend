import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ListingRow } from './listing-row';
import { Masthead } from './masthead';
import { DashboardShell } from './shell';
import { Stamp } from './stamp';
import { Table } from './table';

describe('components', () => {
  it('uses green stamps only for verified tiers', () => {
    expect(renderToStaticMarkup(<Stamp tier="visited" />)).toContain('stamp s-vis');
    expect(renderToStaticMarkup(<Stamp tier="documents" />)).toContain('stamp s-doc');
    expect(renderToStaticMarkup(<Stamp tier="unverified" />)).toContain('stamp s-reg');
  });

  it('always shows the safety notice under the masthead', () => {
    expect(renderToStaticMarkup(<Masthead roomCount={1} />)).toContain('Never pay before');
  });

  it('marks a listing confirmed more than 10 days ago as late', () => {
    const row = (days: number) =>
      renderToStaticMarkup(
        <ListingRow
          href="/rooms/a"
          title="Single room"
          image={{ src: 'a.jpg', alt: 'Room' }}
          rentCents={95000}
          terms=""
          inclusions={[]}
          tier="visited"
          confirmedDaysAgo={days}
        />,
      );
    expect(row(10)).not.toContain('class="late"');
    expect(row(11)).toContain('class="late"');
    expect(row(1)).toContain('No special terms');
  });

  it('labels table cells for phones', () => {
    const html = renderToStaticMarkup(
      <Table columns="1fr" headings={['Room']} rows={[{ id: '1', cells: ['A'] }]} />,
    );
    expect(html).toContain('data-l="Room"');
  });

  it('marks the current page in the dashboard navigation', () => {
    const html = renderToStaticMarkup(
      <DashboardShell
        product="Landlords"
        homeHref="/"
        title="Overview"
        currentHref="/"
        mobileNav="tabs"
        nav={[{ items: [{ href: '/', label: 'Overview', icon: 'grid' }] }]}
      >
        x
      </DashboardShell>,
    );
    expect(html).toContain('aria-current="page"');
  });
});
