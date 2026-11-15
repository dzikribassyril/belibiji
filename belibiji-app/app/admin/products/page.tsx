'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '@/app/components/ConfirmDialog';
import CertificationBadge from '@/app/components/CertificationBadge';
import type { ProductCertification } from '@/lib/certification';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';
type Cat = 'vegetable' | 'fruit' | 'grain' | 'herb' | 'flower' | 'other';
const CATS: Cat[] = ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'];
const STATUSES = ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'];

interface Product {
  certification?: ProductCertification | null;
  productId: string; productName: string; category: Cat;
  status: string; price: number; quantity: number; imageUrl?: string;
  description?: string; createdAt: string;
  supplier?: { farmName: string };
  variety?: { name: string };
}
interface Supplier { supplierId: string; farmName: string; }
interface Variety { varietyId: string; name: string; }
interface Warehouse { warehouseId: string; name: string; }

const emptyForm = { productName: '', category: 'vegetable' as Cat, status: 'requested', price: '', quantity: '', imageUrl: '', description: '', supplierId: '', varietyId: '', warehouseId: '' };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [delConfirm, setDelConfirm] = useState<Product | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });
  const showToast = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3500); };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/product/admin/all`, { headers: authH() }).then(r => r.json()).then(d => { const a = d.data ?? []; setProducts(a); setFiltered(a); }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const h = authH();
    fetch(`${API}/api/v1/supply/admin/suppliers`, { headers: h }).then(r => r.json()).then(d => setSuppliers(d.data ?? [])).catch(() => { });
    fetch(`${API}/api/v1/supply/seed-varieties`, { headers: h }).then(r => r.json()).then(d => setVarieties(d.data ?? [])).catch(() => { });
    fetch(`${API}/api/v1/supply/warehouses`, { headers: h }).then(r => r.json()).then(d => setWarehouses(d.data ?? [])).catch(() => { });
  }, []);

  useEffect(() => {
    let r = products;
    if (search) { const q = search.toLowerCase(); r = r.filter(p => p.productName.toLowerCase().includes(q)); }
    if (catFilter) r = r.filter(p => p.category === catFilter);
    if (statusFilter) r = r.filter(p => p.status === statusFilter);
    setFiltered(r);
  }, [search, catFilter, statusFilter, products]);

  const resetForm = () => {
    setForm(emptyForm);
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const openCreate = () => {
    setEditProduct(null);
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({
      productName: p.productName,
      category: p.category,
      status: p.status,
      price: String(p.price),
      quantity: String(p.quantity),
      imageUrl: p.imageUrl ?? '',
      description: p.description ?? '',
      supplierId: '',
      varietyId: '',
      warehouseId: ''
    });
    setSelectedFile(null);
    setPreviewUrl(p.imageUrl ?? '');
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (Number(form.quantity) < 0) {
      showToast('error', 'Stok (kuantitas) tidak boleh bernilai negatif.');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('productName', form.productName);
      fd.append('category', form.category);
      fd.append('status', form.status);
      fd.append('price', form.price);
      fd.append('quantity', form.quantity);
      if (form.description) fd.append('description', form.description);
      if (selectedFile) fd.append('imageFile', selectedFile);

      let res: Response;
      if (editProduct) {
        res = await fetch(`${API}/api/v1/product/${editProduct.productId}`, { method: 'PATCH', headers: authH(), body: fd });
      } else {
        fd.append('supplierId', form.supplierId); fd.append('varietyId', form.varietyId); fd.append('warehouseId', form.warehouseId);
        res = await fetch(`${API}/api/v1/product`, { method: 'POST', headers: authH(), body: fd });
      }
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', editProduct ? 'Produk berhasil diperbarui.' : 'Produk berhasil dibuat.');
      setModalOpen(false); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal menyimpan.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!delConfirm) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/product/${delConfirm.productId}`, { method: 'DELETE', headers: authH() });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', 'Produk berhasil dihapus.'); setDelConfirm(null); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal menghapus.'); }
    finally { setSaving(false); }
  };

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

  const inputCls = "w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400";
  const labelCls = "block text-xs font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-gray-400 font-medium">Kelola katalog produk benih yang tersedia di marketplace.</p><Link href="/admin/certifications" className="text-sm font-bold text-green-700 dark:text-green-300 underline">Tinjauan Sertifikasi Benih →</Link></div>

      {toast && <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>{toast.msg}</div>}

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Katalog Produk</h2>
          <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-black hover:bg-green-700 transition-all active:scale-95 shadow-lg shadow-green-100 dark:shadow-green-900/20">＋ Tambah Produk</button>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-56 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400"
            placeholder="Cari nama produk..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center"><div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" /><p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat produk...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'Gambar', 'Nama Produk', 'Kategori', 'Status', 'Harga', 'Stok', 'Supplier', 'Aksi'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">🌱</div>
                    <p className="text-lg font-bold">Tidak ada produk ditemukan.</p>
                  </td></tr>
                ) : filtered.map((p, i) => (
                  <tr key={p.productId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 text-slate-400 dark:text-slate-500 font-mono text-sm">{i + 1}</td>
                    <td className="px-6 py-4">
                      {p.imageUrl
                        ? <img src={p.imageUrl} alt={p.productName} className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-gray-600 shadow-sm" />
                        : <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xl">🌱</div>}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/products/${p.productId}`}
                        className="font-black text-sm text-slate-900 dark:text-white hover:text-green-700 dark:hover:text-green-400 transition-colors"
                      >
                        {p.productName}
                      </Link>
                      {p.variety && <div className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5">{p.variety.name}</div>}
                      <div className="mt-2"><CertificationBadge certification={p.certification} /></div>
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={p.category} /></td>
                    <td className="px-6 py-4"><StatusBadge status={p.status} /></td>
                    <td className="px-6 py-4 font-black text-sm text-green-700 dark:text-green-400">{fmt(Number(p.price))}</td>
                    <td className="px-6 py-4">
                      <span className={`font-black text-sm ${p.quantity < 10 ? 'text-red-500 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}`}>{p.quantity}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-medium">{p.supplier?.farmName ?? '—'}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/admin/products/${p.productId}`}
                          className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all active:scale-90"
                          title="Detail, Sertifikasi & Ulasan"
                        >
                          🧾
                        </Link>
                        <button onClick={() => openEdit(p)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all active:scale-90" title="Edit">✏️</button>
                        <button onClick={() => setDelConfirm(p)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-90" title="Hapus">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editProduct ? `📝 Edit Product` : '🌱 Tambah Produk Baru'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2"><label className={labelCls}>Nama Produk *</label><input className={inputCls} value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} placeholder="Contoh: Benih Padi Ciherang" /></div>
          <div><label className={labelCls}>Kategori *</label><select className={inputCls} value={form.category} onChange={e => setForm({ ...form, category: e.target.value as Cat })}>{CATS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
          <div><label className={labelCls}>Status *</label><select className={inputCls} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</select></div>
          <div><label className={labelCls}>Harga (IDR) *</label><input className={inputCls} type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="50000" /></div>
          <div><label className={labelCls}>Stok *</label><input className={inputCls} type="number" min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="100" /></div>
          <div className="col-span-2">
            <label className={labelCls}>Upload Gambar Product</label>
            <div className="mt-1 flex items-center gap-4">
              <label className="flex-1 cursor-pointer">
                <div className="px-5 py-4 border-2 border-dashed border-slate-200 dark:border-gray-600 rounded-2xl bg-slate-50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 hover:border-green-500 hover:shadow-lg hover:shadow-green-50/50 transition-all text-center">
                  <span className="text-sm font-black text-slate-500 dark:text-gray-400">
                    {selectedFile ? `📄 ${selectedFile.name}` : '📁 Klik untuk pilih gambar...'}
                  </span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </label>
              {previewUrl && (
                <div className="w-20 h-20 rounded-2xl border border-slate-100 dark:border-gray-600 overflow-hidden flex-shrink-0 shadow-sm">
                  <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-2 font-medium">Maks. 5MB (JPG, PNG, WebP, GIF)</p>
          </div>
          {!editProduct && (
            <>
              <div><label className={labelCls}>Supplier *</label><select className={inputCls} value={form.supplierId} onChange={e => setForm({ ...form, supplierId: e.target.value })}><option value="">Pilih supplier...</option>{suppliers.map(s => <option key={s.supplierId} value={s.supplierId}>{s.farmName}</option>)}</select></div>
              <div><label className={labelCls}>Varietas Benih *</label><select className={inputCls} value={form.varietyId} onChange={e => setForm({ ...form, varietyId: e.target.value })}><option value="">Pilih varietas...</option>{varieties.map(v => <option key={v.varietyId} value={v.varietyId}>{v.name}</option>)}</select></div>
              <div className="col-span-2"><label className={labelCls}>Gudang *</label><select className={inputCls} value={form.warehouseId} onChange={e => setForm({ ...form, warehouseId: e.target.value })}><option value="">Pilih gudang...</option>{warehouses.map(w => <option key={w.warehouseId} value={w.warehouseId}>{w.name}</option>)}</select></div>
            </>
          )}
          <div className="col-span-2"><label className={labelCls}>Deskripsi</label><textarea className={`${inputCls} resize-y min-h-[80px]`} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi produk..." /></div>
          {editProduct?.certification && <div className="col-span-2 rounded-xl bg-green-50 dark:bg-green-900/20 p-4 text-sm text-green-900 dark:text-green-200">
            <CertificationBadge certification={editProduct.certification} />
            <p className="mt-2">Periksa dokumen sebelum menayangkan produk. Perubahan nama atau kategori memerlukan pemeriksaan ulang dan akan mengembalikan produk yang tayang ke tahap pengajuan.</p>
            <Link href={`/admin/products/${editProduct.productId}`} className="inline-block mt-2 font-bold underline">Buka pemeriksaan dokumen</Link>
          </div>}
        </div>
        <div className="flex gap-3 justify-end pt-5 mt-4 border-t border-gray-100 dark:border-gray-700">
          <button onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">Batal</button>
          <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-black hover:bg-green-700 transition-all active:scale-95 shadow-lg shadow-green-100 dark:shadow-green-900/20 disabled:opacity-50">{saving ? 'Menyimpan...' : editProduct ? 'Simpan Perubahan' : 'Buat Produk'}</button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      {delConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin menghapus produk "${delConfirm.productName}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleDelete}
          onCancel={() => setDelConfirm(null)}
        />
      )}
    </>
  );
}
