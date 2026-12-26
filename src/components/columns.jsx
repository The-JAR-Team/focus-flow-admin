import { formatTime, isTrue } from '../lib/table';

// Ways to show a value in a DataTable, and columns that several tables have.

export const renderTime = (value) => <time>{formatTime(value)}</time>;

export const SESSION_COLUMNS = [
  { name: 'created_at', label: 'Started', render: renderTime },
  { name: 'expires_at', label: 'Expires', render: renderTime },
  {
    name: 'is_active',
    label: 'Status',
    render: (value) => (isTrue(value) ? <span className="status good">Active</span> : <span className="status">Expired</span>),
  },
];
