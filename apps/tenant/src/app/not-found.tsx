import { SiteShell } from '../features/site/site-shell';

export default function NotFound() {
  return (
    <SiteShell>
      <div className="wrap doc">
        <h1>Page not found</h1>
        <p className="lede">
          There is nothing at this address. Browse the rooms that are free now.
        </p>
        <a className="btn pri" href="/">
          Browse rooms
        </a>
      </div>
    </SiteShell>
  );
}
