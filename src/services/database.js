import { queryBody } from '../lib/queries';
import { request } from './http';

const TIMEOUT_MS = 60000;

/**
 * The server answers with an HTML table. It holds names and titles that anybody
 * can choose, so it is never put into the page: a parsed document runs no
 * scripts and loads no images, and only the text of its cells is used.
 */
const parseTable = (html) => {
  const table = new DOMParser().parseFromString(html, 'text/html').querySelector('table');
  if (!table) return { columns: [], rows: [] }; // "No results found."
  const [head, ...body] = [...table.rows].map((row) => [...row.cells].map((cell) => cell.textContent.trim()));
  return { columns: head, rows: body };
};

/**
 * Resolves to { columns, rows }; every value is a text. The database refuses
 * changes unless `canChange` is set, whatever the query says.
 */
export const runQuery = async (sql, { canChange = false } = {}) => {
  const body = queryBody(sql, canChange);
  return parseTable(await request('POST', '/debug/sql?type=html', { body, asText: true, timeoutMs: TIMEOUT_MS }));
};

export const fetchHealth = () => request('GET', '/health');
