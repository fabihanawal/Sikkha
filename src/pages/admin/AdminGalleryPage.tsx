import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getGallery, saveGalleryItem, deleteGalleryItem } from '../../lib/data-service';
import { GalleryItem } from '../../types';
import { Plus, Trash2, X, Save, Play } from 'lucide-react';

export const AdminGalleryPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getGallery(institution.id).then(setItems);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.caption_bn?.trim() || !editing?.alt_text?.trim()) {
      showToast('ক্যাপশন ও অল্ট টেক্সট (Alt Text) আবশ্যিক', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryItem(institution.id, editing);
      showToast('গ্যালারি আইটেম সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">গ্যালারি ব্যবস্থাপনা</h1>
          <p className="text-xs text-slate-500 mt-0.5">ফটো এবং ভিডিও অ্যালবাম পরিচালনা করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            type: 'photo',
            url: '/demo/gallery-1.svg',
            caption_bn: '',
            alt_text: '',
            date: new Date().toISOString().split('T')[0]
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন ছবি/ভিডিও
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">নতুন গ্যালারি আইটেম</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select value={editing.type || 'photo'} onChange={e => setEditing({ ...editing, type: e.target.value as 'photo' | 'video' })} className="px-3 py-2 border border-slate-300 rounded-lg">
              <option value="photo">স্থিরচিত্র (Photo)</option>
              <option value="video">ভিডিও (YouTube/Facebook)</option>
            </select>
            <input type="date" value={editing.date || ''} onChange={e => setEditing({ ...editing, date: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.caption_bn || ''} onChange={e => setEditing({ ...editing, caption_bn: e.target.value })} placeholder="ক্যাপশন (বাংলা) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.alt_text || ''} onChange={e => setEditing({ ...editing, alt_text: e.target.value })} placeholder="Alt Text (অ্যাক্সেসিবিলিটির জন্য আবশ্যিক) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.url || ''} onChange={e => setEditing({ ...editing, url: e.target.value })} placeholder="ছবি/থাম্বনেইল URL *" required className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
            {editing.type === 'video' && (
              <input value={editing.video_url || ''} onChange={e => setEditing({ ...editing, video_url: e.target.value })} placeholder="YouTube / Facebook ভিডিও লিংক" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="relative h-36 bg-slate-100">
              <img src={item.url} alt={item.alt_text} className="w-full h-full object-cover" />
              {item.type === 'video' && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              )}
            </div>
            <div className="p-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 truncate">{item.caption_bn}</span>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
