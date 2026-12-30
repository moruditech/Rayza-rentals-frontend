import { FOOTER, LANDLORD_LINK } from '@rayza/content';
import { Wordmark } from './wordmark';

export function SiteFooter({ landlordUrl }: { landlordUrl?: string }) {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <Wordmark href="/" />
          <p>{FOOTER.about}</p>
          <p>{FOOTER.operator}</p>
          <p>{FOOTER.notAdvice}</p>
        </div>
        {FOOTER.columns.map((column, index) => (
          <div key={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
              {landlordUrl && index === FOOTER.columns.length - 1 ? (
                <li>
                  <a href={landlordUrl}>{LANDLORD_LINK}</a>
                </li>
              ) : null}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
