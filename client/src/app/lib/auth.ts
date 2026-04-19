export type UserRole = 'student' | 'staff' | 'registrar' | 'admin';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studentId: string | null;
  department: string | null;
  assignedOffice: unknown | null;
};

const TOKEN_KEY = 'clearance_token';
const USER_KEY = 'clearance_user';

export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const getUser = (): AuthUser | null => {
  if (typeof window === 'undefined') return null;

  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    clearAuthSession();
    return null;
  }
};

export const setAuthSession = (token: string, user: AuthUser) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isAuthenticated = () => Boolean(getToken() && getUser());

export const getRedirectPath = (role: string) => {
  switch (role) {
    case 'student':
      return '/student';
    case 'staff':
      return '/office';
    case 'registrar':
      return '/registrar';
    case 'admin':
      return '/admin';
    default:
      return '/login';
  }
};

export const fetchWithAuth = async (input: RequestInfo, init: RequestInit = {}) => {
  const token = getToken();
  const headers = new Headers(init.headers ?? {});

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(input, { ...init, headers });

  if (response.status === 401) {
    clearAuthSession();
  }

  return response;
};
