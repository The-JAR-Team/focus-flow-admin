// Every request to the server goes through here.
import { API_URL } from '../config/server';

/** `message` can be shown to the user. `status` is 0 when there was no answer. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const TIMEOUT_MS = 20000;

let handleSignedOut = () => {};
/** Called when the server no longer accepts the session cookie. */
export const onSignedOut = (handler) => { handleSignedOut = handler; };

const parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * Resolves to the answer's JSON (with `asText`, to its text), or throws an
 * ApiError. With `isSignIn`, a 401 is about the password and not the session.
 */
export const request = async (method, path, {
  body, asText = false, isSignIn = false, timeoutMs = TIMEOUT_MS,
} = {}) => {
  let response;
  let text;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
    text = await response.text();
  } catch (error) {
    throw new ApiError(error.name === 'TimeoutError'
      ? 'The FocusFlow server is taking too long to answer.'
      : 'The FocusFlow server cannot be reached.', 0);
  }

  if (response.ok && asText) return text;
  const data = parseJson(text);
  if (response.ok && data?.status !== 'failed') return data;
  if (response.status === 401 && !isSignIn) handleSignedOut();
  throw new ApiError(
    data?.reason || data?.error || data?.message || `The FocusFlow server answered with an error (${response.status}).`,
    response.status,
  );
};
