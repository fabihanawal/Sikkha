import React, { useState, useEffect } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { updateInstitutionSettings } from '../../lib/data-service';
import { Institution } from '../../types';
import geoBd from '../../data/geo-bd.json';
import { EDUCATION_BOARDS } from '../../data/education-boards';
import { Save } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { institution, refreshInstitution, showToast } = useInstitution();
  const [form, setForm] = useState<Institution | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (institution) setForm(institution);
  }, [institution]);

  if (!form) return null;

  const selectedDiv = geoBd.divisions.find(d => d.id === form.division);
  const districts = selectedDiv?.districts || [];
  const selectedDist = districts.find(d => d.id === form.district);
  const upazilas = selectedDist?.upazilas || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateInstitutionSettings(form.id, {
        name_bn: form.name_bn,
        name_en: form.name_en,
        eiin: form.eiin,
        mpo_code: form.mpo_code,
        board: form.board,
        division: form.division,
        district: form.district,
        upazila: form.upazila,
        address: form.address,
        phone: form.phone,
        email: form.email,
        logo_url: form.logo_url,
        digit_style: form.digit_style,
        theme: form.theme,
        footer_disclaimer: form.footer_disclaimer,
        is_admission_open: form.is_admission_open,
        admission_open_date: form.admission_open_date,
        admission_close_date: form.admission_close_date,
        lat: form.lat,
        lng: form.lng
      });
      await refreshInstitution();
      showToast('প্রতিষ্ঠান সেটিংস সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl text-xs">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">প্রতিষ্ঠান সেটিংস</h1>
          <p className="text-slate-500 mt-0.5">প্রোফাইল, থিম রঙ, ভর্তি সময়সীমা ও ফুটার তথ্য হালনাগাদ করুন।</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white font-semibold px-4 py-2 rounded-lg">
          <Save className="w-4 h-4" /> সংরক্ষণ করুন
        </button>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0a5c9e] border-b border-slate-100 pb-2">সাধারণ তথ্য</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={form.name_bn} onChange={e => setForm({ ...form, name_bn: e.target.value })} placeholder="প্রতিষ্ঠানের নাম (বাংলা)" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} placeholder="Institution Name (EN)" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.eiin || ''} onChange={e => setForm({ ...form, eiin: e.target.value })} placeholder="EIIN" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <input value={form.mpo_code || ''} onChange={e => setForm({ ...form, mpo_code: e.target.value })} placeholder="MPO Code" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <select value={form.board} onChange={e => setForm({ ...form, board: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg">
            {EDUCATION_BOARDS.map(b => <option key={b.id} value={b.id}>{b.name_bn}</option>)}
          </select>
          <input value={form.logo_url || ''} onChange={e => setForm({ ...form, logo_url: e.target.value })} placeholder="লোগো URL" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <select value={form.division} onChange={e => setForm({ ...form, division: e.target.value, district: '', upazila: '' })} className="px-3 py-2 border border-slate-300 rounded-lg">
            {geoBd.divisions.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
          </select>
          <select value={form.district} onChange={e => setForm({ ...form, district: e.target.value, upazila: '' })} className="px-3 py-2 border border-slate-300 rounded-lg">
            <option value="">জেলা নির্বাচন করুন</option>
            {districts.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
          </select>
          <select value={form.upazila || ''} onChange={e => setForm({ ...form, upazila: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg">
            <option value="">উপজেলা নির্বাচন করুন</option>
            {upazilas.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="ফোন নম্বর" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="ইমেইল" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="ঠিকানা" className="px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>

      {/* Theme & Digit Style */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0a5c9e] border-b border-slate-100 pb-2">থিম রঙ ও সংখ্যা পদ্ধতি</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">ব্র্যান্ড রঙ</span>
            <input type="color" value={form.theme.brand} onChange={e => setForm({ ...form, theme: { ...form.theme, brand: e.target.value } })} className="w-full h-9 rounded border border-slate-300 cursor-pointer" />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">অ্যাকসেন্ট রঙ</span>
            <input type="color" value={form.theme.accent} onChange={e => setForm({ ...form, theme: { ...form.theme, accent: e.target.value } })} className="w-full h-9 rounded border border-slate-300 cursor-pointer" />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">হালকা ব্যাকগ্রাউন্ড</span>
            <input type="color" value={form.theme.soft} onChange={e => setForm({ ...form, theme: { ...form.theme, soft: e.target.value } })} className="w-full h-9 rounded border border-slate-300 cursor-pointer" />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">সংখ্যা পদ্ধতি</span>
            <select value={form.digit_style} onChange={e => setForm({ ...form, digit_style: e.target.value as 'bn' | 'en' })} className="w-full h-9 px-2 border border-slate-300 rounded-lg">
              <option value="bn">বাংলা (০-৯)</option>
              <option value="en">ইংরেজি (0-9)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Admission & Disclaimer */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0a5c9e] border-b border-slate-100 pb-2">ভর্তি ও ফুটার</h2>
        <label className="flex items-center gap-2 font-medium cursor-pointer">
          <input type="checkbox" checked={Boolean(form.is_admission_open)} onChange={e => setForm({ ...form, is_admission_open: e.target.checked })} />
          <span>অনলাইন ভর্তি আবেদন চালু রাখুন</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="date" value={form.admission_open_date || ''} onChange={e => setForm({ ...form, admission_open_date: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input type="date" value={form.admission_close_date || ''} onChange={e => setForm({ ...form, admission_close_date: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <textarea rows={2} value={form.footer_disclaimer || ''} onChange={e => setForm({ ...form, footer_disclaimer: e.target.value })} placeholder="ফুটার ডিসক্লেইমার টেক্সট" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
    </form>
  );
};
