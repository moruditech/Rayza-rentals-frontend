import type { CSSProperties, ReactNode } from 'react';

/** Columns on wide screens; a stacked card with labels on phones. */
export function GridTable({
  columns,
  heads,
  rows,
}: {
  columns: string;
  heads: readonly string[];
  rows: { id: string; cells: ReactNode[] }[];
}) {
  return (
    <div className="gt" role="table" style={{ '--cols': columns } as CSSProperties}>
      <div className="th-r2" role="row">
        {heads.map((head, index) => (
          <span role="columnheader" key={index}>
            {head}
          </span>
        ))}
      </div>
      {rows.map((row) => (
        <div className="tr-r2" role="row" key={row.id}>
          {row.cells.map((cell, index) => (
            <div className="td" role="cell" data-l={heads[index]} key={index}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
