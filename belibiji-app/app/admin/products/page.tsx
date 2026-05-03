'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';
type Cat = 'vegetable' | 'fruit' | 'grain' | 'herb' | 'flower' | 'other';
const CATS: Cat[] = ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'];

interface Product {
  productId: string; productName: string; category: Cat;
  price: number; quantity: number; imageUrl?: string;
  description?: string; createdAt: string;
  supplier?: { farmName: string };
  variety?: { name: string };
}
interface Supplier { supplierId: string; farmName: string; }
interface Variety  { varietyId: string; name: string; }
interface Warehouse { warehouseId: string; name: string; }

const emptyForm = { productName: '', category: 'vegetable' as Cat, price: '', quantity: '', imageUrl: '', description: '', supplierId: '', varietyId: '', warehouseId: '' };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('');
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
    fetch(`${API}/api/v1/product`).then(r => r.json()).then(d => { const a = d.data ?? []; setProducts(a); setFiltered(a); }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const h = authH();
    fetch(`${API}/api/v1/supply/admin/suppliers`, { headers: h }).then(r => r.json()).then(d => setSuppliers(d.data ?? [])).catch(() => {});
    fetch(`${API}/api/v1/supply/seed-varieties`, { headers: h }).then(r => r.json()).then(d => setVarieties(d.data ?? [])).catch(() => {});
    fetch(`${API}/api/v1/supply/warehouses`, { headers: h }).then(r => r.json()).then(d => setWarehouses(d.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    let r = products;
    if (search) { const q = search.toLowerCase(); r = r.filter(p => p.productName.toLowerCase().includes(q)); }
    if (catFilter) r = r.filter(p => p.category === catFilter);
    setFiltered(r);
  }, [search, catFilter, products]);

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
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('productName', form.productName); 
      fd.append('category', form.category);
      fd.append('price', form.price); 
      fd.append('quantity', form.quantity);
      if (form.description) fd.append('description', form.description);
      
      // Send the file as 'imageFile' as expected by the API
      if (selectedFile) {
        fd.append('imageFile', selectedFile);
      }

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

  const inputCls = "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400";
  const labelCls = "block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1";

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">Kelola katalog produk benih yang tersedia di marketplace.</p>

      {toast && <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold border ${toast.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>{toast.msg}</div>}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">🛍️ Katalog Produk</h2>
          <button onClick={openCreate} className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-bold hover:bg-green-600 transition-colors">＋ Tambah Produk</button>
        </div>
        <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 flex-wrap">
          <input 
            className="flex-1 min-w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400" 
            placeholder="Cari nama produk..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
          <select 
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 cursor-pointer" 
            value={catFilter} 
            onChange={e => setCatFilter(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center"><div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" /><p className="text-gray-400 text-xs">Memuat produk...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['Gambar', 'Nama Produk', 'Kategori', 'Harga', 'Stok', 'Supplier', 'Ditambahkan', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-16 text-center text-gray-400"><div className="text-3xl mb-2">🌱</div>Tidak ada produk ditemukan.</td></tr>
                ) : filtered.map((p, i) => (
                    <tr key={p.productId} className="border-t border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                      <td className="px-4 py-3">
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt={p.productName} className="w-11 h-11 rounded-lg object-cover border border-gray-100" />
                          : <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center text-lg">🌱</div>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-xs text-slate-900">{p.productName}</div>
                        {p.variety && <div className="font-mono text-[11px] text-slate-500">{p.variety.name}</div>}
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={p.category} /></td>
                      <td className="px-4 py-3 font-bold text-xs text-green-800">{fmt(Number(p.price))}</td>
                      <td className="px-4 py-3">
                        <span className={`font-bold text-xs ${p.quantity < 10 ? 'text-red-500' : 'text-slate-700'}`}>{p.quantity}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{p.supplier?.farmName ?? '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(p)} className="px-2.5 py-1 rounded-lg bg-yellow-100 text-yellow-700 text-xs font-bold hover:bg-yellow-200 transition-colors">✏️ Edit</button>
                        <button onClick={() => setDelConfirm(p)} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-600 text-xs font-bold hover:bg-red-200 transition-colors">🗑️</button>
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
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editProduct ? `Edit: ${editProduct.productName}` : 'Tambah Produk Baru'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className={labelCls}>Nama Produk *</label><input className={inputCls} value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} placeholder="Contoh: Benih Padi Ciherang" /></div>
          <div><label className={labelCls}>Kategori *</label><select className={inputCls} value={form.category} onChange={e => setForm({ ...form, category: e.target.value as Cat })}>{CATS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
          <div><label className={labelCls}>Harga (IDR) *</label><input className={inputCls} type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="50000" /></div>
          <div><label className={labelCls}>Stok *</label><input className={inputCls} type="number" min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="100" /></div>
          <div className="col-span-2">
            <label className={labelCls}>Upload Gambar Product</label>
            <div className="mt-1 flex items-center gap-3">
              <label className="flex-1 cursor-pointer">
                <div className="px-4 py-3 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 hover:border-green-500 transition-all text-center">
                  <span className="text-sm font-bold text-slate-600">
                    {selectedFile ? `📄 ${selectedFile.name}` : '📁 Klik untuk pilih gambar...'}
                  </span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </label>
              {previewUrl && (
                <div className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden flex-shrink-0">
                  <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5">Maks. 5MB (JPG, PNG, WebP, GIF)</p>
          </div>
          {!editProduct && (
            <>
              <div><label className={labelCls}>Supplier *</label><select className={inputCls} value={form.supplierId} onChange={e => setForm({ ...form, supplierId: e.target.value })}><option value="">Pilih supplier...</option>{suppliers.map(s => <option key={s.supplierId} value={s.supplierId}>{s.farmName}</option>)}</select></div>
              <div><label className={labelCls}>Varietas Benih *</label><select className={inputCls} value={form.varietyId} onChange={e => setForm({ ...form, varietyId: e.target.value })}><option value="">Pilih varietas...</option>{varieties.map(v => <option key={v.varietyId} value={v.varietyId}>{v.name}</option>)}</select></div>
              <div className="col-span-2"><label className={labelCls}>Gudang *</label><select className={inputCls} value={form.warehouseId} onChange={e => setForm({ ...form, warehouseId: e.target.value })}><option value="">Pilih gudang...</option>{warehouses.map(w => <option key={w.warehouseId} value={w.warehouseId}>{w.name}</option>)}</select></div>
            </>
          )}
          <div className="col-span-2"><label className={labelCls}>Deskripsi</label><textarea className={`${inputCls} resize-y min-h-[72px]`} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi produk..." /></div>
        </div>
        <div className="flex gap-2 justify-end pt-4 mt-2 border-t border-gray-100">
          <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-xl bg-green-500 text-white text-sm font-bold hover:bg-green-600 disabled:opacity-50">{saving ? 'Menyimpan...' : editProduct ? 'Simpan Perubahan' : 'Buat Produk'}</button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!delConfirm} onClose={() => setDelConfirm(null)} title="Hapus Produk" maxWidth="max-w-sm">
        <p className="text-sm text-gray-600 mb-5">Yakin ingin menghapus <strong>{delConfirm?.productName}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDelConfirm(null)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleDelete} disabled={saving} className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 disabled:opacity-50">{saving ? 'Menghapus...' : '🗑️ Ya, Hapus'}</button>
        </div>
      </Modal>
    </>
  );
}
