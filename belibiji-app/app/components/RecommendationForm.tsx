"use client";

import { FormEvent, useState } from 'react';

interface RecommendationFormProps {
  onSubmit: (values: { temperature: number; rainfall: number; altitude: number; soilPh: number; category?: string }) => void;
  loading?: boolean;
}

export default function RecommendationForm({ onSubmit, loading = false }: RecommendationFormProps) {
  const [values, setValues] = useState({ temperature: '26', rainfall: '180', altitude: '100', soilPh: '6.5', category: '' });

  const update = (field: keyof typeof values, value: string) => setValues((current) => ({ ...current, [field]: value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      temperature: Number(values.temperature),
      rainfall: Number(values.rainfall),
      altitude: Number(values.altitude),
      soilPh: Number(values.soilPh),
      ...(values.category && { category: values.category }),
    });
  };

  const inputClass = 'w-full rounded-xl border border-green-100 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-white outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100';

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-5 items-end">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Suhu udara (°C)<input required min="-10" max="60" step="0.1" type="number" value={values.temperature} onChange={(event) => update('temperature', event.target.value)} className={inputClass} /></label>
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Hujan (mm/bulan)<input required min="0" max="5000" step="1" type="number" value={values.rainfall} onChange={(event) => update('rainfall', event.target.value)} className={inputClass} /></label>
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ketinggian (mdpl)<input required min="0" max="9000" step="1" type="number" value={values.altitude} onChange={(event) => update('altitude', event.target.value)} className={inputClass} /></label>
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">pH tanah<input required min="0" max="14" step="0.1" type="number" value={values.soilPh} onChange={(event) => update('soilPh', event.target.value)} className={inputClass} /></label>
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Kategori<select value={values.category} onChange={(event) => update('category', event.target.value)} className={inputClass}><option value="">Semua kategori</option><option value="grain">Biji-bijian (Serealia)</option><option value="vegetable">Sayuran</option><option value="fruit">Buah</option><option value="herb">Herbal</option><option value="flower">Bunga</option></select></label>
      <button disabled={loading} className="md:col-span-5 justify-self-start rounded-xl bg-green-600 px-5 py-2.5 font-bold text-white transition hover:bg-green-700 disabled:bg-gray-400">{loading ? 'Mencari...' : 'Cari rekomendasi'}</button>
    </form>
  );
}
