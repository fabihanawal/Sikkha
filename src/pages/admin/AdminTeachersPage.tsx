import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getTeachers, saveTeacher, deleteTeacher } from '../../lib/data-service';
import { Teacher } from '../../types';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { Plus, Edit2, Trash2, X, Save, UserRound } from 'lucide-react';

export const AdminTeachersPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { institution, showToast } = useInstitution();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [editing, setEditing] = useState<Partial<Teacher> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!institution?.id) return;
    getTeachers(institution.id).then(setTeachers);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name_bn?.trim()) return;
    setSaving(true);
    try {
      await saveTeacher(institution.id, {
        ...editing,
        photo_url: editing.photo_url?.trim() || '/demo/avatar-placeholder.svg'
      });
      showToast('শিক্ষকের তথ্য সংরক্ষণ করা হয়েছে', 'success');
      setEditing(null);
      load();
    } catch (err) {
      console.error('Failed to save teacher:', err);
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('শিক্ষকের তথ্য মুছে ফেলতে চান?')) return;
    await deleteTeacher(institution.id, id);
    showToast('তথ্য মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">শিক্ষক-কর্মচারী তালিকা</h1>
          <p className="text-xs text-slate-500 mt-0.5">শিক্ষক ও কর্মচারীদের প্রোফাইল ছবি, বিভাগ এবং মোবাইল নম্বর পরিচালনা করুন।</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/admin/${slug || institution.slug}/settings#principal-message`}
            className="inline-flex items-center gap-1.5 border border-[#0a5c9e]/30 bg-sky-50 hover:bg-sky-100 text-[#0a5c9e] text-xs font-semibold px-3 py-2 rounded-lg"
          >
            <UserRound className="w-4 h-4" /> প্রধান শিক্ষকের বাণী ও ছবি
          </Link>
          <button
            onClick={() => setEditing({
              name_bn: '',
              name_en: '',
              designation: '',
              department: '',
              subject: '',
              phone: '',
              email: '',
              photo_url: '/demo/avatar-placeholder.svg',
              is_leader: false,
              show_phone: true,
              sort_order: teachers.length + 1
            })}
            className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> নতুন শিক্ষক
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold">{editing.id ? 'তথ্য সম্পাদনা' : 'নতুন শিক্ষক/কর্মচারী'}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <ImageUploadField
            institutionId={institution.id}
            preset="teacher"
            shape="circle"
            label="প্রোফাইল ছবি"
            value={editing.photo_url || ''}
            onChange={(url) => setEditing({ ...editing, photo_url: url })}
            helperText="শিক্ষক/কর্মচারীর স্পষ্ট মুখাবয়বের ছবি (JPG, PNG বা WebP) আপলোড করুন।"
            onSuccess={(msg) => showToast(msg, 'success')}
            onError={(msg) => showToast(msg, 'error')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={editing.name_bn || ''} onChange={e => setEditing({ ...editing, name_bn: e.target.value })} placeholder="নাম (বাংলা) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.name_en || ''} onChange={e => setEditing({ ...editing, name_en: e.target.value })} placeholder="Name (EN)" className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.designation || ''} onChange={e => setEditing({ ...editing, designation: e.target.value })} placeholder="পদবি *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.department || ''} onChange={e => setEditing({ ...editing, department: e.target.value })} placeholder="বিভাগ *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.subject || ''} onChange={e => setEditing({ ...editing, subject: e.target.value })} placeholder="বিষয়" className="px-3 py-2 border border-slate-300 rounded-lg" />
            <input value={editing.phone || ''} onChange={e => setEditing({ ...editing, phone: e.target.value })} placeholder="মোবাইল নম্বর" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
            <input value={editing.email || ''} onChange={e => setEditing({ ...editing, email: e.target.value })} placeholder="ইমেইল" className="px-3 py-2 border border-slate-300 rounded-lg md:col-span-2" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.is_leader)} onChange={e => setEditing({ ...editing, is_leader: e.target.checked })} />
              <span>প্রতিষ্ঠান প্রধান</span>
            </label>
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.show_phone)} onChange={e => setEditing({ ...editing, show_phone: e.target.checked })} />
              <span>পাবলিক সাইটে ফোন দেখান</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="font-medium">ক্রম:</span>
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">নাম</th>
              <th className="p-3.5 font-semibold">পদবি ও বিভাগ</th>
              <th className="p-3.5 font-semibold">ফোন</th>
              <th className="p-3.5 font-semibold">ক্রম</th>
              <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.map(tch => (
              <tr key={tch.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 flex items-center gap-2.5">
                  <img
                    src={tch.photo_url || '/demo/avatar-placeholder.svg'}
                    alt={tch.name_bn}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/demo/avatar-placeholder.svg';
                    }}
                  />
                  <span className="font-medium text-slate-900">{tch.name_bn}</span>
                </td>
                <td className="p-3.5 text-slate-600">{tch.designation} · {tch.department}</td>
                <td className="p-3.5 font-mono text-slate-500">{tch.phone || '—'} {!tch.show_phone && '(গোপন)'}</td>
                <td className="p-3.5 font-mono">{tch.sort_order}</td>
                <td className="p-3.5 text-right space-x-2">
                  <button onClick={() => setEditing(tch)} className="p-1.5 text-[#0a5c9e] hover:bg-sky-50 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(tch.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
