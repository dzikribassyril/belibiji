'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/api/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

export interface AdminUser {
  userId: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  imageUrl?: string;
}

/**
 * Client-side admin auth guard.
 *
 * Why do we need this even though belibiji-api has auth middleware?
 * → The API middleware only protects *API routes* (Express, server-side).
 *   This hook protects the *Next.js UI pages* on the browser.
 *
 * Why not just read from localStorage?
 * → The signIn response only saves { id, email, name } — no `role` field.
 *   We need to call GET /api/v1/user to get the full profile including role.
 */
export function useAdminAuth() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const token = getToken(); // reads from belibiji_token cookie

    if (!token) {
      router.replace('/auth/login');
      return;
    }

    fetch(`${API_BASE}/api/v1/user`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        const u: AdminUser = data.data ?? data.user ?? data;
        if (u.role !== 'ADMIN') {
          router.replace('/');
        } else {
          setUser(u);
          setIsAdmin(true);
        }
      })
      .catch(() => router.replace('/auth/login'))
      .finally(() => setLoading(false));
  }, [router]);

  return { loading, isAdmin, user };
}
