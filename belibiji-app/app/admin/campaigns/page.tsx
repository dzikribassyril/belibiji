'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import ConfirmDialog from '@/app/components/ConfirmDialog';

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
  const [filtered, setFiltered] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [donStats, setDonStats] = useState<DonationStats | null>(null);
  const [donSummary, setDonSummary] = useState<DonationSummary[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [delConfirm, setDelConfirm] = useState<Campaign | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });
  const showToast = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3500); };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/campaign/admin/conservations`, { headers: authH() }).then(r => r.json()).then(d => { const a = d.data ?? []; setCampaigns(a); setFiltered(a); }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const h = authH();
    fetch(`${API}/api/v1/campaign/admin/donations/stats`, { headers: h }).then(r => r.json()).then(d => setDonStats(d.data ?? null)).catch(() => { });
    fetch(`${API}/api/v1/campaign/admin/donations/summary`, { headers: h }).then(r => r.json()).then(d => setDonSummary(d.data ?? [])).catch(() => { });
    fetch(`${API}/api/v1/supply/seed-varieties`, { headers: h }).then(r => r.json()).then(d => setVarieties(d.data ?? [])).catch(() => { });
  }, []);

  useEffect(() => {
    if (search || statusFilter) {
      const q = search.toLowerCase();
      setFiltered(campaigns.filter(c =>
        (q === '' || c.title.toLowerCase().includes(q)) &&
        (statusFilter === '' || c.status === statusFilter)
      ));
    } else {
      setFiltered(campaigns);
    }
  }, [search, statusFilter, campaigns]);

  const uniqueStatuses = Array.from(new Set(campaigns.map(c => c.status)));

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
    if (Number(form.targetAmount) < 0) {
      showToast('error', 'Target Donasi tidak boleh bernilai negatif.');
      return;
    }
    if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
      showToast('error', 'Tanggal Selesai tidak boleh mendahului Tanggal Mulai.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      if (form.description) fd.append('description', form.description);
      fd.append('targetAmount', form.targetAmount);
      fd.append('startDate', form.startDate);
      fd.append('endDate', form.endDate);
      if (selectedFile) fd.append('imageFile', selectedFile);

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
  const inputCls = "w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400";
  const labelCls = "block text-xs font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Kelola campaign konservasi benih dan pantau statistik donasi.</p>

      {toast && <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>{toast.msg}</div>}

      {/* Donation Stats */}
      {donStats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="💰" label="Donasi Terkumpul" value={fmt(donStats.totalAmountCollected)} color="green" />
          <StatCard icon="📊" label="Total Donasi" value={donStats.total} color="blue" />
          {Object.entries(donStats.byStatus ?? {}).map(([s, c]) => (
            <StatCard key={s} icon={s === 'paid' ? '✅' : s === 'pending' ? '⏳' : '❌'} label={`Donasi ${s}`} value={c as number} color={s === 'paid' ? 'green' : s === 'pending' ? 'yellow' : 'red'} />
          ))}
        </div>
      )}

      {/* Campaign Table */}
      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg"> Campaign Konservasi</h2>
          <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-black hover:bg-green-700 transition-all active:scale-95 shadow-lg shadow-green-100 dark:shadow-green-900/20">＋ Buat Campaign</button>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 min-w-64"
            placeholder="Cari campaign..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold min-w-40"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {uniqueStatuses.map(st => (
              <option key={st} value={st}>{st.charAt(0).toUpperCase() + st.slice(1)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center"><div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" /><p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat campaign...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'Gambar', 'Judul', 'Target', 'Terkumpul', 'Progress', 'Status', 'Periode', 'Aksi'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">📣</div>
                    <p className="text-lg font-bold">Tidak ada campaign ditemukan.</p>
                  </td></tr>
                ) : filtered.map((c, i) => (
                  <tr key={c.campaignId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 text-slate-400 dark:text-slate-500 font-mono text-sm">{i + 1}</td>
                    <td className="px-6 py-4">
                      {c.image_url
                        ? <img src={c.image_url} alt={c.title} className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-gray-600 shadow-sm" />
                        : <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-xl">🌾</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-slate-900 dark:text-white max-w-[200px] truncate">{c.title}</div>
                      {c.variety && <div className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5">{c.variety.name}</div>}
                    </td>
                    <td className="px-6 py-4 font-black text-sm text-slate-800 dark:text-slate-200">{fmt(Number(c.targetAmount))}</td>
                    <td className="px-6 py-4 font-black text-sm text-green-700 dark:text-green-400">{fmt(Number(c.collectedAmount))}</td>
                    <td className="px-6 py-4 min-w-[140px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden"><div className="bg-gradient-to-r from-green-400 to-green-600 h-full rounded-full" style={{ width: `${pct(Number(c.collectedAmount), Number(c.targetAmount))}%` }} /></div>
                        <span className="text-xs font-black text-green-700 dark:text-green-400 whitespace-nowrap">{pct(Number(c.collectedAmount), Number(c.targetAmount))}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-400 dark:text-gray-500">
                      {new Date(c.startDate).toLocaleDateString('id-ID')} — {new Date(c.endDate).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all active:scale-90" title="Edit">✏️</button>
                        <button onClick={() => setDelConfirm(c)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-90" title="Hapus">🗑️</button>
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
        <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-slate-50/50 dark:bg-gray-800/50">
            <h2 className="font-black text-green-900 dark:text-green-400 text-lg">💚 Ringkasan Donasi per Campaign</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {donSummary.map(s => (
              <div key={s.campaignId} className="p-4 rounded-2xl border border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800/50 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-black text-slate-900 dark:text-white truncate pr-4">{s.title}</span>
                  <span className="text-xs font-bold bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded-lg flex-shrink-0">{s._count?.donations ?? 0} donatur</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 mb-2 font-bold uppercase tracking-wider">
                  <span>{fmt(Number(s.collectedAmount))}</span>
                  <span>dari {fmt(Number(s.targetAmount))}</span>
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden"><div className="bg-gradient-to-r from-green-400 to-green-600 h-full rounded-full transition-all duration-1000" style={{ width: `${pct(Number(s.collectedAmount), Number(s.targetAmount))}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCampaign ? '📝 Edit Campaign' : '📣 Buat Campaign Baru'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2"><label className={labelCls}>Judul Campaign *</label><input className={inputCls} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Konservasi Benih Padi Hitam Jawa" /></div>
          {!editCampaign && <div className="col-span-2"><label className={labelCls}>Varietas Benih *</label><select className={inputCls} value={form.varietyId} onChange={e => setForm({ ...form, varietyId: e.target.value })}><option value="">Pilih varietas...</option>{varieties.map(v => <option key={v.varietyId} value={v.varietyId}>{v.name}</option>)}</select></div>}
          <div><label className={labelCls}>Target Donasi (IDR) *</label><input className={inputCls} type="number" min="0" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} placeholder="10000000" /></div>
          <div className="col-span-2">
            <label className={labelCls}>Upload Gambar Campaign</label>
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
          <div><label className={labelCls}>Tanggal Mulai *</label><input className={inputCls} type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
          <div><label className={labelCls}>Tanggal Berakhir *</label><input className={inputCls} type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
          <div className="col-span-2"><label className={labelCls}>Deskripsi</label><textarea className={`${inputCls} resize-y min-h-[80px]`} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi campaign..." /></div>
        </div>
        <div className="flex gap-3 justify-end pt-5 mt-4 border-t border-gray-100 dark:border-gray-700">
          <button onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">Batal</button>
          <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-black hover:bg-green-700 shadow-lg shadow-green-100 dark:shadow-green-900/20 transition-all active:scale-95 disabled:opacity-50">{saving ? 'Menyimpan...' : editCampaign ? 'Simpan Perubahan' : 'Buat Campaign'}</button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      {delConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin menghapus campaign "${delConfirm.title}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleDelete}
          onCancel={() => setDelConfirm(null)}
        />
      )}
    </>
  );
}
