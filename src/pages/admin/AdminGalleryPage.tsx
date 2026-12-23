import React, { useEffect, useRef, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getGallery, saveGalleryItem, deleteGalleryItem } from '../../lib/data-service';
import { uploadInstitutionImage } from '../../lib/image-upload';
import { GalleryItem } from '../../types';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { Plus, Edit2, Trash2, X, Save, Play, Upload, Loader2 } from 'lucide-react';

export const AdminGalleryPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number } | null>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (!institution?.id) return;
    getGallery(institution.id).then(setItems);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.caption_bn?.trim()) {
      showToast('ক্যাপশন (বাংলা) আবশ্যিক', 'error');
      return;
    }
    if (!editing?.url?.trim()) {
      showToast('একটি ছবি আপলোড করুন অথবা ছবির URL দিন', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryItem(institution.id, {
        ...editing,
        alt_text: editing.alt_text?.trim() || editing.caption_bn.trim()
      });
      showToast('গ্যালারি আইটেম সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch (err) {
      console.error('Failed to save gallery item:', err);
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      showToast('অনুগ্রহ করে সঠিক ছবি ফাইল নির্বাচন করুন', 'error');
      return;
    }

    setBulkUploading(true);
    setBulkProgress({ done: 0, total: imageFiles.length });
    const today = new Date().toISOString().split('T')[0];
    let uploadedCount = 0;

    try {
      for (const file of imageFiles) {
        const uploaded = await uploadInstitutionImage(institution.id, file, 'gallery');
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'গ্যালারি ছবি';
        await saveGalleryItem(institution.id, {
          type: 'photo',
          url: uploaded.url,
          caption_bn: cleanTitle,
          alt_text: cleanTitle,
          date: today
        });
        uploadedCount += 1;
        setBulkProgress({ done: uploadedCount, total: imageFiles.length });
      }
      showToast(`${uploadedCount}টি ছবি সফলভাবে গ্যালারিতে যুক্ত হয়েছে`, 'success');
      load();
    } catch (err) {
      console.error('Bulk gallery upload failed:', err);
      showToast(
        uploadedCount > 0
          ? `${uploadedCount}টি ছবি যুক্ত হয়েছে, বাকিগুলো আপলোডে সমস্যা হয়েছে`
          : 'ছবি আপলোডে সমস্যা হয়েছে',
        'error'
      );
      if (uploadedCount > 0) load();
    } finally {
      setBulkUploading(false);
      setBulkProgress(null);
      if (bulkInputRef.current) bulkInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('আইটেমটি মুছে ফেলতে চান?')) return;
    await deleteGalleryItem(institution.id, id);
    showToast('আইটেম মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">গ্যালারি ব্যবস্থাপনা</h1>
          <p className="text-xs text-slate-500 mt-0.5">ডিভাইস থেকে ফটো আপলোড করুন এবং ভিডিও অ্যালবাম পরিচালনা করুন।</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={bulkInputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void handleBulkUpload(e.target.files)}
          />
          <button
            type="button"
            disabled={bulkUploading}
            onClick={() => bulkInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-[#0a5c9e]/30 bg-sky-50 hover:bg-sky-100 disabled:opacity-60 text-[#0a5c9e] text-xs font-semibold px-3.5 py-2 rounded-lg"
          >
            {bulkUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  আপলোড হচ্ছে ({bulkProgress?.done || 0}/{bulkProgress?.total || 0})
                </span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>একাধিক ছবি আপলোড</span>
              </>
            )}
          </button>

          <button
            onClick={() => setEditing({
              type: 'photo',
              url: '',
              caption_bn: '',
              alt_text: '',
              date: new Date().toISOString().split('T')[0]
            })}
            className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> নতুন ছবি/ভিডিও
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">{editing.id ? 'গ্যালারি আইটেম সম্পাদনা' : 'নতুন গ্যালারি আইটেম'}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <ImageUploadField
            institutionId={institution.id}
            preset="gallery"
            shape="wide"
            label={editing.type === 'video' ? 'ভিডিও থাম্বনেইল ছবি' : 'গ্যালারি ছবি আপলোড'}
            value={editing.url || ''}
            fallbackSrc="/demo/gallery-1.svg"
            onChange={(url) => setEditing({ ...editing, url })}
            helperText="JPG, PNG বা WebP ফাইল আপলোড করুন। স্বয়ংক্রিয়ভাবে ওয়েব-বান্ধব আকারে কম্প্রেস হবে।"
            onSuccess={(msg) => showToast(msg, 'success')}
            onError={(msg) => showToast(msg, 'error')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select value={editing.type || 'photo'} onChange={e => setEditing({ ...editing, type: e.target.value as 'photo' | 'video' })} className="px-3 py-2 border border-slate-300 rounded-lg">
              <option value="photo">স্থিরচিত্র (Photo)</option>
              <option value="video">ভিডিও (YouTube/Facebook)</option>
            </select>
            <input type="date" value={editing.date || ''} onChange={e => setEditing({ ...editing, date: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.caption_bn || ''} onChange={e => setEditing({ ...editing, caption_bn: e.target.value })} placeholder="ক্যাপশন (বাংলা) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.alt_text || ''} onChange={e => setEditing({ ...editing, alt_text: e.target.value })} placeholder="Alt Text (ঐচ্ছিক — খালি রাখলে ক্যাপশন ব্যবহৃত হবে)" className="px-3 py-2 border border-slate-300 rounded-lg" />
            {editing.type === 'video' && (
              <input value={editing.video_url || ''} onChange={e => setEditing({ ...editing, video_url: e.target.value })} placeholder="YouTube / Facebook ভিডিও লিংক" className="px-3 py-2 border border-slate-300 rounded-lg font-mono md:col-span-2" />
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:bg-slate-400 text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="relative h-36 bg-slate-100">
              <img
                src={item.url}
                alt={item.alt_text}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/demo/gallery-1.svg';
                }}
              />
              {item.type === 'video' && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              )}
            </div>
            <div className="p-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 truncate flex-1">{item.caption_bn}</span>
              <div className="flex items-center gap-0.5 shrink-0">
                <button onClick={() => setEditing(item)} className="p-1 text-[#0a5c9e] hover:bg-sky-50 rounded" title="সম্পাদনা">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded" title="মুছুন">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
