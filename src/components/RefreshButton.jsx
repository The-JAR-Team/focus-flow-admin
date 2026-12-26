import { RefreshCw } from 'lucide-react';

function RefreshButton({ onClick }) {
  return (
    <button type="button" className="icon-button" onClick={onClick} aria-label="Refresh" title="Refresh">
      <RefreshCw aria-hidden />
    </button>
  );
}

export default RefreshButton;
