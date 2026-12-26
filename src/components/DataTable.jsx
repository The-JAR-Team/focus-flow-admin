import { isNumeric } from '../lib/table';

/**
 * `columns` are { name, label, render?(value, row) } and `rows` hold a value per
 * name. Values are shown as text, never as HTML.
 */
function DataTable({ label, columns, rows }) {
  // A `render` can turn a number into a word.
  const numeric = columns.map(({ name, render }) => !render && isNumeric(rows.map((row) => row[name])));
  const align = (i) => (numeric[i] ? 'number' : undefined);
  return (
    <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map((column, i) => <th key={column.name} scope="col" className={align(i)}>{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map(({ name, render }, i) => (
                <td key={name} className={align(i)}>{render ? render(row[name], row) : <bdi>{row[name]}</bdi>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
