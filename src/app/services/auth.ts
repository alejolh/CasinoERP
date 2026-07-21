import { apiRequest, ApiError } from './api';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  username: string;
  role: string;
  name: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  name?: string;
}

export interface AuthSession {
  token: string;
  role: string;
  username: string;
  name?: string;
}

const AUTH_STORAGE_KEY = 'casino_auth_session';

function mapAuthError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      if (err.message.includes('inactive')) {
        return new Error('Esta cuenta ha sido desactivada por el administrador.');
      }
      return new Error('Usuario o contraseña incorrectos.');
    }
    return new Error(err.message || fallback);
  }
  if (err instanceof Error) {
    if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
      return new Error('No se pudo conectar con el servidor. Verifica que la API esté encendida.');
    }
    return err;
  }
  return new Error(fallback);
}

export async function loginWithCredentials(username: string, password: string): Promise<AuthSession> {
  try {
    const data = await apiRequest<LoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: username.trim(), password }),
    });

    const session: AuthSession = {
      token: data.access_token,
      role: data.role,
      username: data.username,
      name: data.name,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    return session;
  } catch (err) {
    throw mapAuthError(err, 'No se pudo iniciar sesión');
  }
}

export async function registerAccount(payload: {
  username: string;
  email: string;
  password: string;
  role?: string;
}): Promise<RegisterResponse> {
  try {
    return await apiRequest<RegisterResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: payload.username.trim(),
        email: payload.email.trim(),
        password: payload.password,
        role: payload.role ?? 'cashier',
        name: payload.username.trim(),
      }),
    });
  } catch (err) {
    throw mapAuthError(err, 'No se pudo crear la cuenta');
  }
}

export function getStoredSession(): AuthSession | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getAuthHeaders() {
  const session = getStoredSession();
  return session ? { Authorization: `Bearer ${session.token}` } : {};
}
