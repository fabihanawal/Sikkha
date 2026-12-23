import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getAdmissionsForAdmin, updateAdmissionStatus } from '../../lib/data-service';
import { AdmissionApplication, AdmissionStatus } from '../../types';
import { Download, Eye, X, Save } from 'lucide-react';

export const AdminAdmissionsPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [list, setList] = useState<AdmissionApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<AdmissionApplication | null>(null);
  const [notes, setNotes] = useState('');
  const [nextStatus, setNextStatus] = useState<AdmissionStatus>('pending');

  const load = () => {
    if (!institution?.id) return;
    getAdmissionsForAdmin(institution.id, statusFilter).then(setList);
  };

  useEffect(load, [institution?.id, statusFilter]);

  if (!institution) return null;

  const openDetail = (app: AdmissionApplication) => {
    setSelected(app);
    setNextStatus(app.status);
    setNotes(app.notes || '');
  };

  const handleUpdate = async () => {
    if (!selected) return;
    await updateAdmissionStatus(institution.id, selected.id, nextStatus, notes);
    showToast('আবেদনের অবস্থা হালনাগাদ করা হয়েছে', 'success');
    setSelected(null);
    load();
  };

  const exportCsv = () => {
    const headers = ['Application ID', 'Student Name', 'Father', 'Mother', 'Mobile', 'Class', 'Status'];
    const rows = list.map(a => [
      a.application_id,
      `"${a.student_name}"`,
      `"${a.father_name}"`,
      `"${a.mother_name}"`,
      a.guardian_mobile,
      `"${a.target_class}"`,
      a.status
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admissions-${institution.slug}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ভর্তি আবেদনসমূহ</h1>
          <p className="text-xs text-slate-500 mt-0.5">আবেদন যাচাই, অনুমোদন ও CSV এক্সপোর্ট করুন।</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="all">সকল অবস্থা</option>
            <option value="pending">অপেক্ষমাণ (pending)</option>
            <option value="reviewing">যাচাইাধীন (reviewing)</option>
            <option value="accepted">মনোনীত (accepted)</option>
            <option value="waitlist">অপেক্ষমাণ তালিকা (waitlist)</option>
            <option value="rejected">বাতিল (rejected)</option>
          </select>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg"
          >
            <Download className="w-3.5 h-3.5" /> CSV এক্সপোর্ট
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">{selected.student_name}</h2>
              <p className="font-mono text-slate-500">{selected.application_id}</p>
            </div>
            <button onClick={() => setSelected(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div><span className="text-slate-400 block">পিতা:</span><strong>{selected.father_name}</strong></div>
            <div><span className="text-slate-400 block">মাতা:</span><strong>{selected.mother_name}</strong></div>
            <div><span className="text-slate-400 block">মোবাইল:</span><strong className="font-mono">{selected.guardian_mobile}</strong></div>
            <div><span className="text-slate-400 block">শ্রেণি:</span><strong>{selected.target_class}</strong></div>
            <div><span className="text-slate-400 block">জন্ম তারিখ:</span><strong className="font-mono">{selected.dob}</strong></div>
            <div><span className="text-slate-400 block">পূর্ববর্তী প্রতিষ্ঠান:</span><strong>{selected.prev_school || '—'}</strong></div>
            <div className="sm:col-span-3"><span className="text-slate-400 block">ঠিকানা:</span><strong>{selected.present_address}</strong></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
            <select value={nextStatus} onChange={e => setNextStatus(e.target.value as AdmissionStatus)} className="px-3 py-2 border border-slate-300 rounded-lg">
              <option value="pending">pending</option>
              <option value="reviewing">reviewing</option>
              <option value="accepted">accepted</option>
              <option value="waitlist">waitlist</option>
              <option value="rejected">rejected</option>
            </select>
            <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="অফিসিয়াল মন্তব্য / নির্দেশনা" className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setSelected(null)} className="px-4 py-2 border border-slate-300 rounded-lg">বন্ধ করুন</button>
            <button onClick={handleUpdate} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] text-white px-4 py-2 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> অবস্থা হালনাগাদ করুন
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">আবেদন আইডি</th>
              <th className="p-3.5 font-semibold">শিক্ষার্থী</th>
              <th className="p-3.5 font-semibold">শ্রেণি</th>
              <th className="p-3.5 font-semibold">মোবাইল</th>
              <th className="p-3.5 font-semibold">অবস্থা</th>
              <th className="p-3.5 font-semibold text-right">বিস্তারিত</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map(a => (
              <tr key={a.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-mono text-slate-700">{a.application_id}</td>
                <td className="p-3.5 font-medium text-slate-900">{a.student_name}</td>
                <td className="p-3.5 text-slate-600">{a.target_class}</td>
                <td className="p-3.5 font-mono text-slate-600">{a.guardian_mobile}</td>
                <td className="p-3.5 font-semibold text-[#0a5c9e]">{a.status}</td>
                <td className="p-3.5 text-right">
                  <button onClick={() => openDetail(a)} className="inline-flex items-center gap-1 text-[#0a5c9e] hover:underline font-semibold">
                    <Eye className="w-3.5 h-3.5" /> দেখুন
                  </button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">কোনো ভর্তি আবেদন পাওয়া যায়নি</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
