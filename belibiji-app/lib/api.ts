const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// ── Helper cookies ────────────────────────────────────

function setCookie(name: string, value: string, days: number = 7): void {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = `expires=${date.toUTCString()}`;
  document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=/`;
}

function getCookie(name: string): string | null {
  const nameEQ = `${name}=`;
  const cookies = document.cookie.split(';');
  
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(nameEQ)) {
      return decodeURIComponent(cookie.substring(nameEQ.length));
    }
  }
  
  return null;
}

function deleteCookie(name: string): void {
  setCookie(name, '', -1);
}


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

export interface SignUpResponse {
  message: string;
  user: AuthUser;
}

export interface ResendVerificationResponse {
  message: string;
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

export function signUp(payload: SignUpPayload): Promise<SignUpResponse> {
  return post<SignUpResponse>('/api/v1/auth/sign-up', payload);
}

export function resendVerification(email: string): Promise<ResendVerificationResponse> {
  return post<ResendVerificationResponse>('/api/v1/auth/resend-verification', { email });
}

// ── Manajemen sesi di Cookies ───────────────────────
// Token JWT disimpan di cookies setelah login/register berhasil.

export function saveSession(token: string, user: AuthUser): void {
  // Simpan token ke cookies (valid 7 hari)
  setCookie('belibiji_token', token, 7);
  // Simpan user data ke localStorage
  localStorage.setItem('belibiji_user', JSON.stringify(user));
}

export function getToken(): string | null {
  return getCookie('belibiji_token');
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem('belibiji_user');
  return raw ? JSON.parse(raw) : null;
}

export function clearSession(): void {
  deleteCookie('belibiji_token');
  deleteCookie('belibiji_cart');
  localStorage.removeItem('belibiji_user');
}