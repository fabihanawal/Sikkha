import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getNews, saveNews, deleteNews } from '../../lib/data-service';
import { NewsItem } from '../../types';
import { TipTapEditor } from '../../components/common/TipTapEditor';
import { formatDateNumeric } from '../../lib/format';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';

export const AdminNewsPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [editing, setEditing] = useState<Partial<NewsItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getNews(institution.id, false).then(setItems);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title_bn?.trim()) return;
    setSaving(true);
    try {
      await saveNews(institution.id, editing);
      showToast('সংবাদ সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('সংবাদটি মুছে ফেলতে চান?')) return;
    await deleteNews(institution.id, id);
    showToast('সংবাদ মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">সংবাদ ও ইভেন্ট</h1>
          <p className="text-xs text-slate-500 mt-0.5">প্রতিষ্ঠানের সাম্প্রতিক খবর ও অর্জন প্রকাশ করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            title_bn: '',
            excerpt: '',
            cover_image: '/demo/gallery-1.svg',
            body: '<p></p>',
            published: true,
            publishedAt: new Date().toISOString()
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন সংবাদ
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">{editing.id ? 'সংবাদ সম্পাদনা' : 'নতুন সংবাদ'}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <input
            value={editing.title_bn || ''}
            onChange={(e) => setEditing({ ...editing, title_bn: e.target.value })}
            placeholder="সংবাদের শিরোনাম *"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            value={editing.cover_image || ''}
            onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
            placeholder="কভার ছবির URL"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
          />
          <textarea
            rows={2}
            value={editing.excerpt || ''}
            onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            placeholder="সংক্ষিপ্ত সারসংক্ষেপ"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
          <TipTapEditor value={editing.body || ''} onChange={(html) => setEditing({ ...editing, body: html })} />
          <label className="flex items-center gap-2 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={editing.published !== false}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <span>প্রকাশিত</span>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <img src={item.cover_image || '/demo/gallery-1.svg'} alt={item.title_bn} className="h-36 w-full object-cover" />
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
              <div>
                <p className="font-bold text-slate-900 line-clamp-2">{item.title_bn}</p>
                <p className="text-slate-400 mt-1 font-mono">{formatDateNumeric(item.publishedAt, institution.digit_style || 'bn')}</p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                <span className={`font-semibold ${item.published ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {item.published ? 'প্রকাশিত' : 'খসড়া'}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setEditing(item)} className="p-1.5 text-[#0a5c9e] hover:bg-sky-50 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
