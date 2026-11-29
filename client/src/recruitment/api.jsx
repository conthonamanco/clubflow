import { createContext, useCallback, useContext, useState } from 'react';

export const API = {
  campaign: '/api/campaign',
  draft: '/api/campaign/draft',
  setup: '/api/setup',
  applications: '/api/applications',
  schedule: '/api/schedule',
  notifications: '/api/notifications',
};

export const applicationPath = (id, action = '') =>
  API.applications + '/' + encodeURIComponent(id) + (action ? '/' + action : '');

export async function send(path, { token, method = 'GET', body, signal, file = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, {
    method, headers, signal,
    body: body instanceof FormData ? body : JSON.stringify(body),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw Object.assign(new Error(data?.error?.message || 'ClubFlow could not complete the request.'), {
      ...data?.error, status: response.status,
    });
  }
  return file ? response.blob() : response.json();
}

const sessionKey = 'clubflow-pa3-session';
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(sessionKey)); } catch { return null; }
  });
  const [notice, setNotice] = useState('');
  const token = session?.token;

  const signOut = useCallback(() => {
    sessionStorage.removeItem(sessionKey);
    setSession(null);
    setNotice('');
  }, []);

  async function signIn(body) {
    const result = await send('/api/auth/login', { method: 'POST', body });
    sessionStorage.setItem(sessionKey, JSON.stringify(result));
    setSession(result);
    setNotice('');
    return result.user;
  }

  const request = useCallback(async (path, options) => {
    try {
      return await send(path, { ...options, token });
    } catch (error) {
      if (token && error.status === 401) {
        sessionStorage.removeItem(sessionKey);
        setSession(null);
        setNotice('Your session ended. Sign in to continue.');
      }
      throw error;
    }
  }, [token]);

  return <SessionContext.Provider value={{ user: session?.user, notice, signIn, signOut, request }}>
    {children}
  </SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
