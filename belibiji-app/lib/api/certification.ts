import { getToken } from '@/lib/api/auth';
import { getApiBaseUrl } from '@/lib/api-config';
import type { CertificationStatus, PrivateProductCertification, ProductCertification } from '@/lib/certification';

export interface SupplierCertificationProduct {
  productId: string;
  productName: string;
  status: string;
  certification: PrivateProductCertification | null;
}

export interface CertificationProductSummary {
  productId: string;
  productName: string;
  createdAt: string;
  supplier?: { farmName: string } | null;
  certification: ProductCertification | null;
}

export class CertificationApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function certificateFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  if (!token) throw new CertificationApiError('Silakan masuk kembali untuk mengakses sertifikasi.', 401);
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${getApiBaseUrl()}${path}`, { ...options, headers, cache: 'no-store' });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new CertificationApiError(body?.message || 'Permintaan sertifikasi gagal. Silakan coba kembali.', response.status);
  }
  return response;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<{ data: T; message?: string }> {
  return (await certificateFetch(path, options)).json();
}

const supplierProducts = (supplierId: string) => `/api/v1/supply/suppliers/${encodeURIComponent(supplierId)}/products`;
const certificatePath = (productId: string) => `/api/v1/product/${encodeURIComponent(productId)}/certification`;

export const certificationApi = {
  listSupplierProducts: (supplierId: string, signal?: AbortSignal) => request<SupplierCertificationProduct[]>(supplierProducts(supplierId), { signal }),
  createProduct: (supplierId: string, data: FormData) => request<SupplierCertificationProduct>(supplierProducts(supplierId), { method: 'POST', body: data }),
  updateCertificate: (supplierId: string, productId: string, data: FormData) => request<SupplierCertificationProduct>(`${supplierProducts(supplierId)}/${encodeURIComponent(productId)}`, { method: 'PATCH', body: data }),
  listAdminProducts: (signal?: AbortSignal) => request<CertificationProductSummary[]>('/api/v1/product', { signal }),
  getCertificate: (productId: string, signal?: AbortSignal) => request<PrivateProductCertification | null>(certificatePath(productId), { signal }),
  review: (productId: string, status: Exclude<CertificationStatus, 'pending'>, reviewNotes: string, revision: number) => request<PrivateProductCertification>(`${certificatePath(productId)}/review`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reviewNotes, revision }),
  }),
  document: async (productId: string, supplierId?: string, signal?: AbortSignal) => {
    const path = supplierId ? `${supplierProducts(supplierId)}/${encodeURIComponent(productId)}/certification/document` : `${certificatePath(productId)}/document`;
    return (await certificateFetch(path, { signal })).blob();
  },
};

export async function downloadCertificate(productId: string, name: string, supplierId?: string) {
  const objectUrl = URL.createObjectURL(await certificationApi.document(productId, supplierId));
  const link = document.createElement('a');
  link.href = objectUrl; link.download = name;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
