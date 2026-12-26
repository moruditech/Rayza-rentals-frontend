import { FOOTER } from '@rayza/content';
import { Wordmark } from './wordmark';

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <Wordmark href="/" />
          <p>{FOOTER.about}</p>
          <p>{FOOTER.operator}</p>
        </div>
        {FOOTER.columns.map((column) => (
          <div key={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
