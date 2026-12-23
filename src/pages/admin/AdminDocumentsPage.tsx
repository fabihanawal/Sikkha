import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getDocuments, saveDocument, deleteDocument } from '../../lib/data-service';
import { DocumentItem } from '../../types';
import { Plus, Trash2, X, Save, FileText } from 'lucide-react';

export const AdminDocumentsPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [editing, setEditing] = useState<Partial<DocumentItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getDocuments(institution.id, false).then(setDocs);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title_bn?.trim()) return;
    setSaving(true);
    try {
      await saveDocument(institution.id, editing);
      showToast('ডকুমেন্ট সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ডকুমেন্টটি মুছে ফেলতে চান?')) return;
    await deleteDocument(institution.id, id);
    showToast('ডকুমেন্ট মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ডাউনলোড ডকুমেন্টস</h1>
          <p className="text-xs text-slate-500 mt-0.5">সিলেবাস, রুটিন ও ফরম আপলোড এবং পরিচালনা করুন।</p>
        </div>
        <button
          onClick={() => setEditing({
            title_bn: '',
            category: 'syllabus',
            file_name: 'document.pdf',
            file_url: '#',
            file_size: '1.0 MB',
            public: true
          })}
          className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> নতুন ফাইল
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">নতুন ডকুমেন্ট যোগ করুন</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={editing.title_bn || ''} onChange={e => setEditing({ ...editing, title_bn: e.target.value })} placeholder="শিরোনাম *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <select value={editing.category || 'syllabus'} onChange={e => setEditing({ ...editing, category: e.target.value as DocumentItem['category'] })} className="px-3 py-2 border border-slate-300 rounded-lg">
              <option value="syllabus">সিলেবাস</option>
              <option value="routine">রুটিন</option>
              <option value="forms">ফরম</option>
              <option value="notices">অন্যান্য</option>
            </select>
            <input value={editing.file_name || ''} onChange={e => setEditing({ ...editing, file_name: e.target.value })} placeholder="ফাইলের নাম (file.pdf)" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
            <input value={editing.file_url || ''} onChange={e => setEditing({ ...editing, file_url: e.target.value })} placeholder="ফাইল URL" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          </div>
          <label className="flex items-center gap-2 font-medium cursor-pointer">
            <input type="checkbox" checked={editing.public !== false} onChange={e => setEditing({ ...editing, public: e.target.checked })} />
            <span>পাবলিক ডাউনলোডের জন্য উন্মুক্ত</span>
          </label>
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
              <th className="p-3.5 font-semibold">বিভাগ</th>
              <th className="p-3.5 font-semibold">ডাউনলোড</th>
              <th className="p-3.5 font-semibold">অবস্থা</th>
              <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {docs.map(d => (
              <tr key={d.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-800 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0a5c9e] shrink-0" />
                  <span>{d.title_bn}</span>
                </td>
                <td className="p-3.5 text-slate-500">{d.category}</td>
                <td className="p-3.5 font-mono text-slate-600">{d.download_count}</td>
                <td className="p-3.5 font-semibold">{d.public ? 'উন্মুক্ত' : 'গোপন'}</td>
                <td className="p-3.5 text-right">
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
