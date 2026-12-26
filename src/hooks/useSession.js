import { useSyncExternalStore } from 'react';
import { getSession, subscribeToSession } from '../services/session';

/** { status, user, message } of whoever is signed in. */
export default function useSession() {
  return useSyncExternalStore(subscribeToSession, getSession);
}
