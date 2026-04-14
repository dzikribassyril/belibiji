const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';


export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  city: string;
  province: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
  token: string;
}

// ── Helper fetch internal ─────────────────────────────────
// kirim POST request dan lempar error kalau gagal.

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  // Kalau status bukan 2xx, lempar error dengan pesan dari backend
  if (!res.ok) {
    throw new Error(data.message ?? 'Terjadi kesalahan.');
  }

  return data as T;
}

// ── Fungsi yang dipakai di halaman ────────────────────────

export function signIn(payload: SignInPayload): Promise<AuthResponse> {
  return post<AuthResponse>('/api/v1/auth/sign-in', payload);
}

export function signUp(payload: SignUpPayload): Promise<AuthResponse> {
  return post<AuthResponse>('/api/v1/auth/sign-up', payload);
}

// ── Manajemen sesi di localStorage ───────────────────────
// Token JWT disimpan di sini setelah login/register berhasil.

export function saveSession(token: string, user: AuthUser): void {
  localStorage.setItem('belibiji_token', token);
  localStorage.setItem('belibiji_user', JSON.stringify(user));
}

export function getToken(): string | null {
  return localStorage.getItem('belibiji_token');
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem('belibiji_user');
  return raw ? JSON.parse(raw) : null;
}

export function clearSession(): void {
  localStorage.removeItem('belibiji_token');
  localStorage.removeItem('belibiji_user');
}