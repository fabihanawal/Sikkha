import React, { useRef, useState } from 'react';
import { Upload, Link2, Trash2, Loader2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { uploadInstitutionImage, UploadPreset } from '../../lib/image-upload';

interface ImageUploadFieldProps {
  institutionId: string;
  preset: UploadPreset;
  value: string;
  onChange: (url: string) => void;
  label: string;
  helperText?: string;
  shape?: 'square' | 'circle' | 'wide';
  fallbackSrc?: string;
  allowUrlInput?: boolean;
  onError?: (message: string) => void;
  onSuccess?: (message: string) => void;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  institutionId,
  preset,
  value,
  onChange,
  label,
  helperText,
  shape = 'square',
  fallbackSrc = '/demo/avatar-placeholder.svg',
  allowUrlInput = true,
  onError,
  onSuccess
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<{ sizeKB: number; mode: 'storage' | 'inline' } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const previewClass =
    shape === 'circle'
      ? 'w-20 h-20 rounded-full'
      : shape === 'wide'
      ? 'w-full sm:w-56 h-28 rounded-lg'
      : 'w-24 h-24 rounded-lg';

  const hasCustomImage = Boolean(value && value.trim() && value !== fallbackSrc);

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setLocalError(null);
    setUploadMeta(null);
    setUploading(true);
    try {
      const result = await uploadInstitutionImage(institutionId, file, preset);
      onChange(result.url);
      setUploadMeta({ sizeKB: result.sizeKB, mode: result.mode });
      const msg = `ছবি আপলোড সম্পন্ন (${result.sizeKB} KB)`;
      onSuccess?.(msg);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।';
      setLocalError(message);
      onError?.(message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        {allowUrlInput && (
          <button
            type="button"
            onClick={() => setShowUrlInput((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0a5c9e] hover:underline"
          >
            <Link2 className="w-3 h-3" />
            <span>{showUrlInput ? 'লিংক ইনপুট লুকান' : 'অথবা ছবির URL দিন'}</span>
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-xl border-2 border-dashed transition-colors ${
          dragging
            ? 'border-[#0a5c9e] bg-sky-50'
            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
        }`}
      >
        {/* Preview box */}
        <div
          className={`${previewClass} bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center relative`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = fallbackSrc;
              }}
            />
          ) : (
            <ImageIcon className="w-7 h-7 text-slate-300" />
          )}

          {uploading && (
            <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          )}
        </div>

        {/* Upload actions */}
        <div className="flex-1 min-w-0 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a5c9e] hover:bg-[#084b81] disabled:bg-slate-400 text-white text-xs font-semibold transition-colors"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>আপলোড হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{hasCustomImage ? 'ছবি পরিবর্তন করুন' : 'ডিভাইস থেকে ছবি আপলোড'}</span>
                </>
              )}
            </button>

            {hasCustomImage && !uploading && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setUploadMeta(null);
                  setLocalError(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>সরান</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-500">
            {helperText || 'JPG, PNG বা WebP ফাইল (সর্বোচ্চ ১২ MB)। আপলোড করলে স্বয়ংক্রিয়ভাবে অপটিমাইজ হবে।'}
          </p>

          {uploadMeta && (
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                প্রস্তুত ({uploadMeta.sizeKB} KB) — সংরক্ষণ বাটনে ক্লিক করে প্রকাশ করুন
              </span>
            </p>
          )}

          {localError && (
            <p className="text-[11px] font-medium text-rose-600">{localError}</p>
          )}
        </div>
      </div>

      {showUrlInput && (
        <input
          type="text"
          value={value.startsWith('data:') ? '' : value}
          onChange={(e) => {
            onChange(e.target.value);
            setUploadMeta(null);
            setLocalError(null);
          }}
          placeholder="https://example.com/photo.jpg (সরাসরি ছবির লিংক)"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/30"
        />
      )}
    </div>
  );
};
