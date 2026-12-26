import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useSession from '../hooks/useSession';
import { signIn } from '../services/session';
import { LoadingPage, Page } from './Page';

function Login() {
  const { status, message } = useSession();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  if (status === 'checking') return <LoadingPage message="Connecting" />;
  if (status === 'signed-in') return <Navigate to={state?.from || '/dashboard'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsBusy(true);
    setProblem(null);
    try {
      await signIn(email.trim(), password); // the session changes, which leaves this page
    } catch (error) {
      setProblem(error.message);
      setIsBusy(false);
    }
  };

  const notice = problem || message;
  return (
    <Page className="page sign-in">
      <h1>Admin sign in</h1>
      <p className="muted">Users, sessions and data of Focus Flow. This needs an admin account.</p>
      {notice && <p className="notice problem" role="alert">{notice}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" className="input" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="button primary" disabled={isBusy}>{isBusy ? 'Signing in' : 'Sign in'}</button>
      </form>
    </Page>
  );
}

export default Login;
