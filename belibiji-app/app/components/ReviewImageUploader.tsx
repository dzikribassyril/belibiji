"use client";

import React, { useRef, useState, useEffect } from 'react';

interface ReviewImageUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
}

export default function ReviewImageUploader({
  files,
  onChange,
  maxFiles = 5,
  maxSizeMB = 5,
}: ReviewImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Generate object URLs for image preview
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;

    const newFiles: File[] = [];
    const remainingSlots = maxFiles - files.length;

    if (selected.length > remainingSlots) {
      setErrorMsg(`Maksimal ${maxFiles} foto. Hanya ${remainingSlots} foto pertama yang ditambahkan.`);
    }

    for (let i = 0; i < Math.min(selected.length, remainingSlots); i++) {
      const file = selected[i];
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.');
        continue;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        setErrorMsg(`Ukuran foto "${file.name}" melebihi batas ${maxSizeMB}MB.`);
        continue;
      }
      newFiles.push(file);
    }

    if (newFiles.length > 0) {
      onChange([...files, ...newFiles]);
    }

    // Reset input so re-selecting same file works
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (indexToRemove: number) => {
    const updated = files.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
    setErrorMsg(null);
  };

  return (
    <div className="w-full my-3">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
          Foto Bukti / Hasil Semai <span className="text-xs font-normal text-gray-500">(Opsional, Maks. {maxFiles})</span>
        </label>
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {files.length} / {maxFiles} Foto
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Previews and Add Button Grid */}
      <div className="flex flex-wrap gap-3 items-center">
        {previews.map((previewUrl, idx) => (
          <div
            key={idx}
            className="relative w-20 h-20 rounded-2xl overflow-hidden border border-emerald-200 dark:border-gray-700 shadow-xs group bg-gray-50"
          >
            <img
              src={previewUrl}
              alt={`Preview ${idx + 1}`}
              className="w-full h-full object-cover"
            />
            {/* Delete badge button */}
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center text-xs transition cursor-pointer"
              title="Hapus foto"
            >
              ✕
            </button>
            <span className="absolute bottom-1 left-1.5 px-1 rounded text-[9px] font-bold bg-black/60 text-white backdrop-blur-xs">
              #{idx + 1}
            </span>
          </div>
        ))}

        {/* Add photo trigger button */}
        {files.length < maxFiles && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-20 h-20 rounded-2xl border-2 border-dashed border-emerald-300 dark:border-gray-600 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-gray-700/50 flex flex-col items-center justify-center text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-all cursor-pointer group"
          >
            <span className="text-xl group-hover:scale-110 transition-transform">📷</span>
            <span className="text-[10px] font-semibold mt-1">+ Foto</span>
          </button>
        )}
      </div>

      {/* Error alert if any */}
      {errorMsg && (
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
          <span>⚠️</span> {errorMsg}
        </p>
      )}
    </div>
  );
}
