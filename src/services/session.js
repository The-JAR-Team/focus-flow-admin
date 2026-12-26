// Who is signed in. The session itself is a cookie only the server can read.
// The FocusFlow client is on the same site and shares that cookie.
import { ADMIN } from '../config/server';
import { ApiError, onSignedOut, request } from './http';

const SIGNED_OUT = { status: 'signed-out', user: null, message: null };

/** status: "checking", "signed-out" or "signed-in". `message` says why, if there is a reason. */
let session = { ...SIGNED_OUT, status: 'checking' };
const listeners = new Set();

export const subscribeToSession = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getSession = () => session;

const setSession = (next) => {
  session = next;
  listeners.forEach((listener) => listener());
};

const loadUser = async () => {
  const { user } = await request('GET', '/user_info', { isSignIn: true });
  if (user.permission < ADMIN) {
    // Only hides the pages. The server checks the permission for every query.
    throw new ApiError(`${user.email} is not an admin account.`, 403);
  }
  setSession({ status: 'signed-in', user, message: null });
};

/** Is there a session from an earlier visit? */
export const checkSession = async () => {
  try {
    await loadUser();
  } catch (error) {
    setSession({ ...SIGNED_OUT, message: error.status === 401 ? null : error.message });
  }
};

export const signIn = async (email, password) => {
  await request('POST', `/login?min_permission=${ADMIN}`, { body: { email, password }, isSignIn: true });
  try {
    await loadUser();
  } catch (error) {
    if (error.status !== 401) throw error;
    throw new ApiError('Your browser blocked the sign-in cookie. Allow cookies for this site and try again.', 401);
  }
};

export const signOut = async () => {
  try {
    await request('POST', '/logout', { isSignIn: true });
  } catch (error) {
    // Without this the next person at this computer could still be signed in.
    if (error.status !== 401 && error.status !== 404) throw error;
  }
  setSession(SIGNED_OUT);
};

onSignedOut(() => {
  if (session.status !== 'signed-in') return;
  setSession({ ...SIGNED_OUT, message: 'Your session has ended. Please sign in again.' });
});
