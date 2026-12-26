export interface Kpi {
  label: string;
  value: number | string;
  note: string;
  href?: string;
}

export function KpiStrip({ items }: { items: Kpi[] }) {
  return (
    <div className="kpis">
      {items.map(({ label, value, note, href }) => {
        const body = (
          <>
            <div className="kpi-l">{label}</div>
            <div className="kpi-v">{value}</div>
            <div className="kpi-s">{note}</div>
          </>
        );
        return href ? (
          <a href={href} key={label}>
            {body}
          </a>
        ) : (
          <div key={label}>{body}</div>
        );
      })}
    </div>
  );
}
