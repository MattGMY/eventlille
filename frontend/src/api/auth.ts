export type AccountRole = 'CLIENT' | 'ORGANISATEUR' | 'ADMINISTRATEUR';

export interface RegisterAccountInput {
  firstname: string;
  lastname: string;
  mail: string;
  tel: string;
  password: string;
  role_name: AccountRole;
}

interface RegisterAccountResponse {
  id: number;
  mail: string;
  firstname: string | null;
  lastname: string | null;
  role_name: AccountRole;
}

export async function registerAccount(
  account: RegisterAccountInput,
): Promise<RegisterAccountResponse> {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(account),
  });

  if (!response.ok) {
    const body: { detail?: string } = await response.json();
    throw new Error(body.detail ?? `La création du compte a échoué (HTTP ${response.status}).`);
  }

  return response.json() as Promise<RegisterAccountResponse>;
}
