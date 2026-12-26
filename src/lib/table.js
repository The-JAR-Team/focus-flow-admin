/** Rows as objects with a property per column. */
export const toRecords = ({ columns, rows }) => rows.map((row) => Object.fromEntries(row.map((value, i) => [columns[i], value])));

const isNumber = (text) => /^-?\d+(\.\d+)?$/.test(text);

/** Is there a number in every row that has something in this column? */
export const isNumeric = (values) => {
  const filled = values.filter((value) => value !== '');
  return filled.length > 0 && filled.every(isNumber);
};

/** A spreadsheet runs a cell that starts like a formula, and names can be anything. */
const asCell = (text) => {
  const line = text.replace(/\s+/g, ' ');
  return /^[=+\-@]/.test(line) && !isNumber(line) ? `'${line}` : line;
};

/** Tab separated, which spreadsheets paste as a table. */
export const toClipboardText = ({ columns, rows }) => [columns, ...rows].map((row) => row.map(asCell).join('\t')).join('\n');

/** The database's "2025-06-20 10:04:05.123" without the seconds. */
export const formatTime = (text) => {
  const [, minutes] = /^(\d{4}-\d\d-\d\d[ T]\d\d:\d\d)/.exec(text) || [];
  return minutes ? minutes.replace('T', ' ') : text;
};

const PERMISSIONS = { 0: 'Guest', 1: 'Member', 2: 'Admin' };
export const permissionName = (value) => PERMISSIONS[value] || value;

/** How the server writes a yes or no. */
export const isTrue = (text) => /^t(rue)?$/i.test(text);
