import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getMembers, saveMember } from '../../lib/data-service';
import { Member, MemberRole } from '../../types';
import { Plus, UserCheck } from 'lucide-react';

export const AdminMembersPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('editor');

  const load = () => {
    if (!institution?.id) return;
    getMembers(institution.id).then(setMembers);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    await saveMember(institution.id, {
      email: email.trim().toLowerCase(),
      name: name.trim(),
      role,
      active: true,
      created_at: new Date().toISOString()
    });
    showToast('সদস্য আমন্ত্রণ সফল হয়েছে', 'success');
    setEmail('');
    setName('');
    load();
  };

  const toggleActive = async (m: Member) => {
    await saveMember(institution.id, { ...m, active: !m.active });
    showToast('সদস্যের অবস্থা পরিবর্তন করা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">টিম মেম্বার ও ভূমিকা</h1>
        <p className="text-xs text-slate-500 mt-0.5">ইমেইল ও রোল নির্ধারণ করে প্রশাসনিক সদস্য যুক্ত করুন (কেবল প্রধান শিক্ষক)।</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="পূর্ণ নাম *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ইমেইল এড্রেস *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
        <select value={role} onChange={e => setRole(e.target.value as MemberRole)} className="px-3 py-2 border border-slate-300 rounded-lg">
          <option value="editor">সম্পাদক (editor)</option>
          <option value="teacher">শিক্ষক (teacher)</option>
          <option value="admission">ভর্তি কর্মকর্তা (admission)</option>
          <option value="accountant">হিসাবরক্ষক (accountant)</option>
          <option value="principal">প্রধান শিক্ষক (principal)</option>
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white font-semibold px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> আমন্ত্রণ পাঠান
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">নাম</th>
              <th className="p-3.5 font-semibold">ইমেইল</th>
              <th className="p-3.5 font-semibold">ভূমিকা</th>
              <th className="p-3.5 font-semibold">অবস্থা</th>
              <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map(m => (
              <tr key={m.email} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-medium text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#0a5c9e]" /> {m.name}
                </td>
                <td className="p-3.5 font-mono text-slate-600">{m.email}</td>
                <td className="p-3.5 font-semibold text-[#0a5c9e]">{m.role}</td>
                <td className="p-3.5 font-semibold">
                  <span className={m.active ? 'text-emerald-700' : 'text-rose-600'}>
                    {m.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button onClick={() => toggleActive(m)} className="text-xs font-semibold text-slate-600 hover:text-[#0a5c9e] hover:underline">
                    {m.active ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
