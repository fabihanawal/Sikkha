import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getCustomPages, saveCustomPage, deleteCustomPage } from '../../lib/data-service';
import { CustomPage } from '../../types';
import { TipTapEditor } from '../../components/common/TipTapEditor';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';

export const AdminPagesPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [editing, setEditing] = useState<Partial<CustomPage> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getCustomPages(institution.id, false).then(setPages);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const toSlug = (val: string) =>
    val.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title_bn?.trim()) return;
    setSaving(true);
    try {
      await saveCustomPage(institution.id, {
        ...editing,
        slug: editing.slug || toSlug(editing.title_en || `page-${Date.now()}`)
      });
      showToast('কাস্টম পেজ সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('পেজটি মুছে ফেলতে চান?')) return;
    await deleteCustomPage(institution.id, id);
    showToast('পেজ মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">কাস্টম পেজ</h1>
          <p className="text-xs text-slate-500 mt-0.5">প্রতিষ্ঠানের জন্য অতিরিক্ত তথ্যমূলক পেজ তৈরি করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            title_bn: '',
            title_en: '',
            slug: '',
            body: '<p></p>',
            published: true,
            show_in_menu: false
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন পেজ
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">{editing.id ? 'পেজ সম্পাদনা' : 'নতুন পেজ তৈরি'}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              value={editing.title_bn || ''}
              onChange={(e) => setEditing({ ...editing, title_bn: e.target.value })}
              placeholder="শিরোনাম (বাংলা) *"
              required
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              value={editing.title_en || ''}
              onChange={(e) => {
                const val = e.target.value;
                setEditing({ ...editing, title_en: val, slug: editing.id ? editing.slug : toSlug(val) });
              }}
              placeholder="Title (English)"
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              value={editing.slug || ''}
              onChange={(e) => setEditing({ ...editing, slug: toSlug(e.target.value) })}
              placeholder="url-slug"
              className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <TipTapEditor value={editing.body || ''} onChange={(html) => setEditing({ ...editing, body: html })} />
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              <span>প্রকাশিত</span>
            </label>
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.show_in_menu)}
                onChange={(e) => setEditing({ ...editing, show_in_menu: e.target.checked })}
              />
              <span>মেনুতে দেখান</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">শিরোনাম</th>
              <th className="p-3.5 font-semibold">URL স্লাগ</th>
              <th className="p-3.5 font-semibold">মেনু</th>
              <th className="p-3.5 font-semibold">অবস্থা</th>
              <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pages.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-800">{p.title_bn}</td>
                <td className="p-3.5 font-mono text-slate-500">/page/{p.slug}</td>
                <td className="p-3.5 text-slate-600">{p.show_in_menu ? 'হ্যাঁ' : 'না'}</td>
                <td className="p-3.5 font-semibold">
                  <span className={p.published ? 'text-emerald-700' : 'text-amber-700'}>
                    {p.published ? 'প্রকাশিত' : 'খসড়া'}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button onClick={() => setEditing(p)} className="p-1.5 text-[#0a5c9e] hover:bg-sky-50 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
