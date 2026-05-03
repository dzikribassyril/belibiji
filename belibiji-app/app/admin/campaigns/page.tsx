'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface Campaign {
  campaignId: string; title: string; description?: string;
  targetAmount: number; collectedAmount: number; image_url?: string;
  startDate: string; endDate: string; status: string;
  variety?: { name: string };
}
interface DonationStats { total: number; byStatus: Record<string, number>; totalAmountCollected: number; }
interface DonationSummary { campaignId: string; title: string; targetAmount: number; collectedAmount: number; _count: { donations: number }; }
interface Variety { varietyId: string; name: string; }

const emptyForm = { title: '', description: '', targetAmount: '', startDate: '', endDate: '', image_url: '', varietyId: '' };

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filtered, setFiltered]   = useState<Campaign[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [donStats, setDonStats]   = useState<DonationStats | null>(null);
  const [donSummary, setDonSummary] = useState<DonationSummary[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | null>(null);
  const [form, setForm]           = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [saving, setSaving]       = useState(false);
  const [delConfirm, setDelConfirm] = useState<Campaign | null>(null);
  const [toast, setToast]         = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });
  const showToast = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3500); };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/campaign/conservations`).then(r => r.json()).then(d => { const a = d.data ?? []; setCampaigns(a); setFiltered(a); }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const h = authH();
    fetch(`${API}/api/v1/campaign/admin/donations/stats`, { headers: h }).then(r => r.json()).then(d => setDonStats(d.data ?? null)).catch(() => {});
    fetch(`${API}/api/v1/campaign/admin/donations/summary`, { headers: h }).then(r => r.json()).then(d => setDonSummary(d.data ?? [])).catch(() => {});
    fetch(`${API}/api/v1/supply/seed-varieties`, { headers: h }).then(r => r.json()).then(d => setVarieties(d.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!search) { setFiltered(campaigns); return; }
    const q = search.toLowerCase(); setFiltered(campaigns.filter(c => c.title.toLowerCase().includes(q)));
  }, [search, campaigns]);

  const resetForm = () => {
    setForm(emptyForm);
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const openCreate = () => { 
    setEditCampaign(null); 
    resetForm();
    setModalOpen(true); 
  };
  
  const openEdit = (c: Campaign) => { 
    setEditCampaign(c); 
    setForm({ 
      title: c.title, 
      description: c.description ?? '', 
      targetAmount: String(c.targetAmount), 
      startDate: c.startDate?.slice(0, 10) ?? '', 
      endDate: c.endDate?.slice(0, 10) ?? '', 
      image_url: c.image_url ?? '', 
      varietyId: '' 
    }); 
    setSelectedFile(null);
    setPreviewUrl(c.image_url ?? '');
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
      fd.append('title', form.title);
      if (form.description) fd.append('description', form.description);
      fd.append('targetAmount', form.targetAmount);
      fd.append('startDate', form.startDate);
      fd.append('endDate', form.endDate);

      // Send the file as 'imageFile' as expected by the API
      if (selectedFile) {
        fd.append('imageFile', selectedFile);
      }

      let res: Response;
      if (editCampaign) {
        res = await fetch(`${API}/api/v1/campaign/conservations/${editCampaign.campaignId}`, { method: 'PATCH', headers: authH(), body: fd });
      } else {
        fd.append('varietyId', form.varietyId);
        res = await fetch(`${API}/api/v1/campaign/conservations`, { method: 'POST', headers: authH(), body: fd });
      }
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', editCampaign ? 'Campaign diperbarui.' : 'Campaign dibuat.'); setModalOpen(false); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal menyimpan.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!delConfirm) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/campaign/conservations/${delConfirm.campaignId}`, { method: 'DELETE', headers: authH() });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', 'Campaign dihapus.'); setDelConfirm(null); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal menghapus.'); }
    finally { setSaving(false); }
  };

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
  const pct = (c: number, t: number) => t > 0 ? Math.min(Math.round((c / t) * 100), 100) : 0;
  const inputCls = "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400";
  const labelCls = "block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1";

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">Kelola campaign konservasi benih dan pantau statistik donasi.</p>

      {toast && <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold border ${toast.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>{toast.msg}</div>}

      {/* Donation Stats */}
      {donStats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon="💰" label="Dana Terkumpul" value={fmt(donStats.totalAmountCollected)} color="green" />
          <StatCard icon="📊" label="Total Donasi" value={donStats.total} color="blue" />
          {Object.entries(donStats.byStatus ?? {}).map(([s, c]) => (
            <StatCard key={s} icon={s === 'paid' ? '✅' : s === 'pending' ? '⏳' : '❌'} label={`Donasi ${s}`} value={c as number} color={s === 'paid' ? 'green' : s === 'pending' ? 'yellow' : 'red'} />
          ))}
        </div>
      )}

      {/* Campaign Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">📣 Campaign Konservasi</h2>
          <button onClick={openCreate} className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-bold hover:bg-green-600 transition-colors">＋ Buat Campaign</button>
        </div>
        <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 flex-wrap">
          <input 
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400" 
            placeholder="Cari campaign..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>

        {loading ? (
          <div className="py-16 text-center"><div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" /><p className="text-gray-400 text-xs">Memuat campaign...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['Gambar', 'Judul', 'Target', 'Terkumpul', 'Progress', 'Status', 'Periode', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-16 text-center text-gray-400"><div className="text-3xl mb-2">📣</div>Tidak ada campaign ditemukan.</td></tr>
                ) : filtered.map((c, i) => (
                  <tr key={c.campaignId} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3">
                      {c.image_url
                        ? <img src={c.image_url} alt={c.title} className="w-11 h-11 rounded-lg object-cover border border-gray-100" />
                        : <div className="w-11 h-11 rounded-lg bg-green-50 flex items-center justify-center text-lg">🌾</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-xs text-slate-900 max-w-[160px] truncate">{c.title}</div>
                      {c.variety && <div className="font-mono text-[11px] text-slate-500">{c.variety.name}</div>}
                    </td>
                    <td className="px-4 py-3 font-bold text-xs text-slate-800">{fmt(Number(c.targetAmount))}</td>
                    <td className="px-4 py-3 font-bold text-xs text-green-800">{fmt(Number(c.collectedAmount))}</td>
                    <td className="px-4 py-3 min-w-[120px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2"><div className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full" style={{ width: `${pct(Number(c.collectedAmount), Number(c.targetAmount))}%` }} /></div>
                        <span className="text-[11px] font-bold text-green-700 whitespace-nowrap">{pct(Number(c.collectedAmount), Number(c.targetAmount))}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 font-mono text-[11px] text-gray-400">
                      {new Date(c.startDate).toLocaleDateString('id-ID')} — {new Date(c.endDate).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(c)} className="px-2.5 py-1 rounded-lg bg-yellow-100 text-yellow-700 text-xs font-bold hover:bg-yellow-200">✏️</button>
                        <button onClick={() => setDelConfirm(c)} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-600 text-xs font-bold hover:bg-red-200">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Donation Summary per Campaign */}
      {donSummary.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-black text-green-900 text-sm">💚 Ringkasan Donasi per Campaign</h2>
          </div>
          <div className="p-5 space-y-4">
            {donSummary.map(s => (
              <div key={s.campaignId}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-700 truncate max-w-[60%]">{s.title}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0">{s._count?.donations ?? 0} donatur</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1.5">
                  <span>{fmt(Number(s.collectedAmount))}</span>
                  <span>dari {fmt(Number(s.targetAmount))}</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2"><div className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all" style={{ width: `${pct(Number(s.collectedAmount), Number(s.targetAmount))}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCampaign ? 'Edit Campaign' : 'Buat Campaign Baru'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className={labelCls}>Judul Campaign *</label><input className={inputCls} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Konservasi Benih Padi Hitam Jawa" /></div>
          {!editCampaign && <div className="col-span-2"><label className={labelCls}>Varietas Benih *</label><select className={inputCls} value={form.varietyId} onChange={e => setForm({ ...form, varietyId: e.target.value })}><option value="">Pilih varietas...</option>{varieties.map(v => <option key={v.varietyId} value={v.varietyId}>{v.name}</option>)}</select></div>}
          <div><label className={labelCls}>Target Donasi (IDR) *</label><input className={inputCls} type="number" min="0" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} placeholder="10000000" /></div>
          <div className="col-span-2">
            <label className={labelCls}>Upload Gambar Campaign</label>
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
          <div><label className={labelCls}>Tanggal Mulai *</label><input className={inputCls} type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
          <div><label className={labelCls}>Tanggal Berakhir *</label><input className={inputCls} type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
          <div className="col-span-2"><label className={labelCls}>Deskripsi</label><textarea className={`${inputCls} resize-y min-h-[72px]`} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi campaign..." /></div>
        </div>
        <div className="flex gap-2 justify-end pt-4 mt-2 border-t border-gray-100">
          <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-xl bg-green-500 text-white text-sm font-bold hover:bg-green-600 disabled:opacity-50">{saving ? 'Menyimpan...' : editCampaign ? 'Simpan Perubahan' : 'Buat Campaign'}</button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!delConfirm} onClose={() => setDelConfirm(null)} title="Hapus Campaign" maxWidth="max-w-sm">
        <p className="text-sm text-gray-600 mb-5">Yakin ingin menghapus campaign <strong>{delConfirm?.title}</strong>?</p>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setDelConfirm(null)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleDelete} disabled={saving} className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 disabled:opacity-50">{saving ? 'Menghapus...' : '🗑️ Ya, Hapus'}</button>
        </div>
      </Modal>
    </>
  );
}
