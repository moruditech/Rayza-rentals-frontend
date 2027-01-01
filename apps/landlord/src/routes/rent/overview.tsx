import { RENT } from '@rayza/content';
import { Button, Panel } from '@rayza/ui';
import { monthText } from '@rayza/utils';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { downloadCsv, rentCsv } from '../../features/rent/csv';
import { money } from '../../features/rent/money';
import { Problem } from '../../layouts/problem';
import { SignedInPage } from '../../layouts/signed-in-page';
import { landlordApi } from '../../lib/api';

function Overview() {
  const overview = useQuery({
    queryKey: ['rent', 'overview'],
    queryFn: ({ signal }) => landlordApi.rentOverview({ signal }),
  });

  if (overview.error)
    return <Problem error={overview.error} onRetry={() => void overview.refetch()} />;
  if (!overview.data) return null;
  const data = overview.data;

  return (
    <div className="rent-page">
      <Panel title={monthText(data.month)}>
        <div className="rent-b">
          <p>
            {RENT.expected}: <b>{money(data.expectedCents)}</b>
            <br />
            {RENT.received}: <b>{money(data.receivedCents)}</b>
            <br />
            {RENT.owed}: <b>{money(data.owedCents)}</b>
          </p>
          {data.items.length > 0 ? (
            <div className="rent-acts">
              <Button onClick={() => downloadCsv(rentCsv(data), `rent-${data.month}.csv`)}>
                {RENT.export}
              </Button>
            </div>
          ) : null}
        </div>
        {data.items.length === 0 ? (
          <p className="rent-b">{RENT.noTenants}</p>
        ) : (
          <ul className="pays">
            {data.items.map((item) => (
              <li key={item.tenantId}>
                <div>
                  <b>
                    <Link className="rent-link" to={`/listings/${item.listingId}/rent`}>
                      {item.name}
                    </Link>
                  </b>
                  <span>
                    {item.room} · {RENT.states[item.state]}
                  </span>
                </div>
                <b>{money(item.owedCents)}</b>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

export function Component() {
  return (
    <SignedInPage title={RENT.overview}>
      <Overview />
    </SignedInPage>
  );
}
