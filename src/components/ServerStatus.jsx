import { useEffect, useState } from 'react';
import { API_URL } from '../config/server';
import { formatTime } from '../lib/table';
import { fetchHealth } from '../services/database';

const CHECK_EVERY_MS = 60000;

function ServerStatus() {
  const [{ health, problem }, setState] = useState({ health: null, problem: null });

  useEffect(() => {
    let isCurrent = true;
    const check = () => fetchHealth().then(
      (answer) => isCurrent && setState({ health: answer, problem: null }),
      (error) => isCurrent && setState({ health: null, problem: error.message }),
    );
    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, []);

  if (problem) return <p className="notice problem" role="alert">{problem}</p>;
  const isRunning = health?.state === 'running';
  return (
    <dl className="stats plain">
      <div>
        <dt>Status</dt>
        <dd className={`status ${isRunning ? 'good' : ''}`}>{!health ? 'Checking' : isRunning ? 'Running' : health.state}</dd>
      </div>
      <div><dt>Version</dt><dd>{health?.version || '–'}</dd></div>
      <div><dt>Built</dt><dd>{health ? formatTime(health.build_timestamp) : '–'}</dd></div>
      <div><dt>Address</dt><dd>{new URL(API_URL).host}</dd></div>
    </dl>
  );
}

export default ServerStatus;
