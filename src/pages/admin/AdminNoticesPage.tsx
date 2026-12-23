import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getNotices, saveNotice, deleteNotice } from '../../lib/data-service';
import { Notice, NoticeCategory } from '../../types';
import { TipTapEditor } from '../../components/common/TipTapEditor';
import { formatDateNumeric } from '../../lib/format';
import { Plus, Edit2, Trash2, Search, X, Save } from 'lucide-react';

export const AdminNoticesPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [editing, setEditing] = useState<Partial<Notice> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getNotices(institution.id, 'all', false).then(setNotices);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const filtered = notices.filter(n => {
    const matchCat = catFilter === 'all' || n.category === catFilter;
    const matchQ = !search.trim() || n.title_bn.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title_bn?.trim()) {
      showToast('নোটিশের শিরোনাম আবশ্যিক', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveNotice(institution.id, editing);
      showToast('নোটিশ সফলভাবে সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিত যে এই নোটিশটি মুছে ফেলতে চান?')) return;
    await deleteNotice(institution.id, id);
    showToast('নোটিশ মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">নোটিশ ব্যবস্থাপনা</h1>
          <p className="text-xs text-slate-500 mt-0.5">নোটিশ প্রকাশ, সম্পাদনা ও বিভাগভিত্তিক পরিচালনা করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            title_bn: '',
            title_en: '',
            body: '<p></p>',
            category: 'notices',
            pinned: false,
            published: true,
            publishedAt: new Date().toISOString()
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন নোটিশ
        </button>
      </div>

      {/* Editor Modal */}
      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {editing.id ? 'নোটিশ সম্পাদনা' : 'নতুন নোটিশ তৈরি করুন'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">শিরোনাম (বাংলা) *</label>
              <input
                value={editing.title_bn || ''}
                onChange={(e) => setEditing({ ...editing, title_bn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">শিরোনাম (English)</label>
              <input
                value={editing.title_en || ''}
                onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">বিভাগ</label>
              <select
                value={editing.category || 'notices'}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as NoticeCategory })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="notices">সাধারণ নোটিশ</option>
                <option value="admission">ভর্তি</option>
                <option value="exam">পরীক্ষা</option>
                <option value="results">ফলাফল</option>
                <option value="vacation">ছুটি</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">বিস্তারিত বিবরণ</label>
            <TipTapEditor
              value={editing.body || ''}
              onChange={(html) => setEditing({ ...editing, body: html })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">সংযুক্তি নাম (ঐচ্ছিক)</label>
              <input
                value={editing.attachment_name || ''}
                onChange={(e) => setEditing({ ...editing, attachment_name: e.target.value })}
                placeholder="notice.pdf"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">সংযুক্তি URL (ঐচ্ছিক)</label>
              <input
                value={editing.attachment_url || ''}
                onChange={(e) => setEditing({ ...editing, attachment_url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.pinned)}
                onChange={(e) => setEditing({ ...editing, pinned: e.target.checked })}
                className="rounded border-slate-300"
              />
              <span>শীর্ষে পিন করুন</span>
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="rounded border-slate-300"
              />
              <span>প্রকাশিত (Published)</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white font-semibold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নোটিশ খুঁজুন..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="all">সকল বিভাগ</option>
          <option value="notices">নোটিশ</option>
          <option value="admission">ভর্তি</option>
          <option value="exam">পরীক্ষা</option>
          <option value="results">ফলাফল</option>
          <option value="vacation">ছুটি</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">শিরোনাম</th>
              <th className="p-3.5 font-semibold">বিভাগ</th>
              <th className="p-3.5 font-semibold">তারিখ</th>
              <th className="p-3.5 font-semibold">অবস্থা</th>
              <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(n => (
              <tr key={n.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-800 max-w-md">
                  {n.pinned && <span className="text-amber-600 font-semibold mr-1">[পিন]</span>}
                  {n.title_bn}
                </td>
                <td className="p-3.5 text-slate-500">{n.category}</td>
                <td className="p-3.5 font-mono text-slate-500">{formatDateNumeric(n.publishedAt, institution.digit_style || 'bn')}</td>
                <td className="p-3.5">
                  <span className={`font-semibold ${n.published ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {n.published ? 'প্রকাশিত' : 'খসড়া'}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => setEditing(n)}
                    className="p-1.5 text-[#0a5c9e] hover:bg-sky-50 rounded"
                    aria-label="সম্পাদনা"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    aria-label="মুছুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">কোনো নোটিশ পাওয়া যায়নি</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
