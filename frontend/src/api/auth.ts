export type AccountRole = 'CLIENT' | 'ORGANISATEUR' | 'ADMINISTRATEUR';
export type AuthMode = 'login' | 'register';

export interface AuthenticatedUser {
  id: number;
  mail: string;
  firstname: string | null;
  lastname: string | null;
  role_name: AccountRole;
}

export interface RegisterAccountInput {
  firstname: string;
  lastname: string;
  mail: string;
  tel: string;
  password: string;
  role_name: AccountRole;
}

export interface AuthSession {
  access_token: string;
  token_type: 'bearer';
  user: AuthenticatedUser;
}

interface RegistrationResponse {
  id: number;
  mail: string;
  firstname: string | null;
  lastname: string | null;
  role_name: AccountRole;
  access_token: string;
  token_type: 'bearer';
}

const TOKEN_STORAGE_KEY = 'eventlille_access_token';

export class AuthApiError extends Error {
  public readonly status: number;

  constructor(
    message: string,
    status: number,
  ) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
  }
}

function getApiUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  return apiUrl.replace(/\/$/, '');
}

async function readError(response: Response): Promise<AuthApiError> {
  let message = `La requête a échoué (HTTP ${response.status}).`;

  try {
    const body: { detail?: string | { msg: string }[] } = await response.json();
    if (typeof body.detail === 'string') {
      message = body.detail;
    } else if (Array.isArray(body.detail)) {
      message = body.detail.map((error) => error.msg).join(', ');
    }
  } catch {
    // Keep the HTTP status message when the server does not return JSON.
  }

  return new AuthApiError(message, response.status);
}

async function postAuth<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${getApiUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) throw await readError(response);
  return response.json() as Promise<T>;
}

export function loginAccount(mail: string, password: string): Promise<AuthSession> {
  return postAuth<AuthSession>('/auth/login', { mail, password });
}

export async function registerAccount(
  account: RegisterAccountInput,
): Promise<AuthSession> {
  const response = await postAuth<RegistrationResponse>('/auth/register', account);
  return {
    access_token: response.access_token,
    token_type: response.token_type,
    user: {
      id: response.id,
      mail: response.mail,
      firstname: response.firstname,
      lastname: response.lastname,
      role_name: response.role_name,
    },
  };
}

export async function fetchCurrentUser(
  token: string,
  signal?: AbortSignal,
): Promise<AuthenticatedUser> {
  const response = await fetch(`${getApiUrl()}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!response.ok) throw await readError(response);
  return response.json() as Promise<AuthenticatedUser>;
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function saveAccessToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}
