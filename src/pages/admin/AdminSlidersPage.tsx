import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getSliders, saveSlider, deleteSlider } from '../../lib/data-service';
import { Slider } from '../../types';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';

export const AdminSlidersPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [editing, setEditing] = useState<Partial<Slider> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getSliders(institution.id, false).then(setSliders);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title_bn?.trim()) return;
    if (!editing?.image_url?.trim()) {
      showToast('একটি স্লাইড ছবি আপলোড করুন অথবা ছবির URL দিন', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveSlider(institution.id, editing);
      showToast('স্লাইডার সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch (err) {
      console.error('Failed to save slider:', err);
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('স্লাইডারটি মুছে ফেলতে চান?')) return;
    await deleteSlider(institution.id, id);
    showToast('স্লাইডার মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">হিরো ব্যানার স্লাইডার</h1>
          <p className="text-xs text-slate-500 mt-0.5">হোম পেজের প্রধান স্লাইড ছবি আপলোড ও শিরোনাম পরিচালনা করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            title_bn: '',
            title_en: '',
            image_url: '',
            link: '',
            sort_order: sliders.length + 1,
            active: true
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন স্লাইড
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">{editing.id ? 'স্লাইড সম্পাদনা' : 'নতুন স্লাইড'}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <ImageUploadField
            institutionId={institution.id}
            preset="slider"
            shape="wide"
            label="স্লাইড শো ব্যানার ছবি"
            value={editing.image_url || ''}
            fallbackSrc="/demo/slider-1.svg"
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            helperText="আড়াআড়ি (১৬:৫ বা ১৬:৬) ওয়াইড ছবি সবচেয়ে ভালো দেখাবে। স্বয়ংক্রিয়ভাবে অপটিমাইজ হবে।"
            onSuccess={(msg) => showToast(msg, 'success')}
            onError={(msg) => showToast(msg, 'error')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={editing.title_bn || ''} onChange={e => setEditing({ ...editing, title_bn: e.target.value })} placeholder="শিরোনাম (বাংলা) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.title_en || ''} onChange={e => setEditing({ ...editing, title_en: e.target.value })} placeholder="Title (EN)" className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.link || ''} onChange={e => setEditing({ ...editing, link: e.target.value })} placeholder="লিংক (ঐচ্ছিক)" className="px-3 py-2 border border-slate-300 rounded-lg font-mono md:col-span-2" />
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input type="checkbox" checked={editing.active !== false} onChange={e => setEditing({ ...editing, active: e.target.checked })} />
              <span>সক্রিয়</span>
            </label>
            <div className="flex items-center gap-2">
              <span>ক্রম:</span>
              <input type="number" value={editing.sort_order || 1} onChange={e => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="w-20 px-2 py-1 border border-slate-300 rounded" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:bg-slate-400 text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sliders.map(s => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <img
              src={s.image_url}
              alt={s.title_bn}
              className="w-full h-40 object-cover bg-slate-100"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/demo/slider-1.svg';
              }}
            />
            <div className="p-4 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">{s.title_bn}</p>
                <p className="text-slate-400">ক্রম: {s.sort_order} · {s.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => setEditing(s)} className="p-1.5 text-[#0a5c9e] hover:bg-sky-50 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(s.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
