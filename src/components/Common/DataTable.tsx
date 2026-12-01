import React from 'react';
import './DataTable.css';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  headerClassName?: string;
  cellClassName?: string;
  render: (item: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (item: T) => string | number;
  caption: string;
  isLoading?: boolean;
  skeletonRows?: React.ReactNode;
  emptyState?: React.ReactNode;
  rowClassName?: (item: T) => string;
}

/**
 * Reusable accessible DataTable component (Day 4).
 * Generic over row item type T. Uses semantic <caption>, <th scope="col">, and aria-busy.
 */
export default function DataTable<T>({
  data,
  columns,
  keyExtractor,
  caption,
  isLoading = false,
  skeletonRows,
  emptyState,
  rowClassName
}: DataTableProps<T>): React.JSX.Element {
  return (
    <div className="data-table">
      <div className="data-table__wrapper">
        <table className="data-table__table" aria-busy={isLoading}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={[
                    'data-table__th',
                    col.align === 'center' ? 'data-table__th--center' : '',
                    col.align === 'right' ? 'data-table__th--right' : '',
                    col.headerClassName || ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              skeletonRows
            ) : data.length > 0 ? (
              data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className={[
                    'data-table__row',
                    rowClassName ? rowClassName(item) : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[
                        'data-table__td',
                        col.align === 'center' ? 'data-table__td--center' : '',
                        col.align === 'right' ? 'data-table__td--right' : '',
                        col.cellClassName || ''
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))
            ) : null}
          </tbody>
        </table>
      </div>

      {!isLoading && data.length === 0 && emptyState}
    </div>
  );
}
