import type { CSSProperties, ReactNode } from 'react';

export interface TableRow {
  id: string;
  cells: ReactNode[];
}

/** Columns on desktop, labelled stacked rows on phones. */
export function Table({
  columns,
  headings,
  rows,
}: {
  columns: string;
  headings: string[];
  rows: TableRow[];
}) {
  return (
    <div className="gt" role="table" style={{ '--cols': columns } as CSSProperties}>
      <div className="th-r2" role="row">
        {headings.map((heading, index) => (
          <span key={index} role="columnheader">
            {heading}
          </span>
        ))}
      </div>
      {rows.map((row) => (
        <div className="tr-r2" role="row" key={row.id}>
          {row.cells.map((cell, index) => (
            <div className="td" role="cell" data-l={headings[index]} key={index}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
