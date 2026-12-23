import React, { useState, useEffect } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { updateInstitutionSettings } from '../../lib/data-service';
import { Institution } from '../../types';
import {
  BD_DIVISIONS,
  getDistrictsByDivision,
  getUpazilasByDistrict,
  findUpazila,
  useGeoUnions
} from '../../lib/geo';
import { EDUCATION_BOARDS } from '../../data/education-boards';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { Save, UserRound } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { institution, refreshInstitution, showToast } = useInstitution();
  const [form, setForm] = useState<Institution | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (institution) setForm(institution);
  }, [institution]);

  useEffect(() => {
    if (window.location.hash === '#principal-message') {
      const el = document.getElementById('principal-message');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      }
    }
  }, [Boolean(form)]);

  const districts = getDistrictsByDivision(form?.division);
  const upazilas = getUpazilasByDistrict(form?.district, form?.division);
  const selectedUpazila = findUpazila(form?.upazila, form?.district, form?.division);
  const { unions, loading: loadingUnions } = useGeoUnions(selectedUpazila?.id);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<Institution> = {
        name_bn: form.name_bn,
        name_en: form.name_en || '',
        eiin: form.eiin || '',
        mpo_code: form.mpo_code || '',
        board: form.board,
        division: form.division,
        district: form.district,
        upazila: form.upazila || '',
        union: form.union || '',
        address: form.address || '',
        phone: form.phone || '',
        email: form.email || '',
        logo_url: form.logo_url || '',
        principal_name: form.principal_name || '',
        principal_designation: form.principal_designation || '',
        principal_photo_url: form.principal_photo_url || '',
        principal_message_bn: form.principal_message_bn || '',
        principal_message_en: form.principal_message_en || '',
        digit_style: form.digit_style,
        theme: form.theme,
        footer_disclaimer: form.footer_disclaimer || '',
        is_admission_open: Boolean(form.is_admission_open),
        admission_open_date: form.admission_open_date || '',
        admission_close_date: form.admission_close_date || ''
      };
      if (typeof form.lat === 'number' && !Number.isNaN(form.lat)) {
        payload.lat = form.lat;
      }
      if (typeof form.lng === 'number' && !Number.isNaN(form.lng)) {
        payload.lng = form.lng;
      }
      await updateInstitutionSettings(form.id, payload);
      await refreshInstitution();
      showToast('প্রতিষ্ঠান সেটিংস সংরক্ষণ করা হয়েছে', 'success');
    } catch (err) {
      console.error('Failed to save institution settings:', err);
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl text-xs">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">প্রতিষ্ঠান সেটিংস</h1>
          <p className="text-slate-500 mt-0.5">প্রোফাইল, লোগো, প্রধান শিক্ষকের বাণী ও ছবি, থিম রঙ এবং ভর্তি তথ্য হালনাগাদ করুন।</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:bg-slate-400 text-white font-semibold px-4 py-2 rounded-lg shrink-0">
          <Save className="w-4 h-4" /> {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
        </button>
      </div>

      {/* Principal's Message & Photo */}
      <div id="principal-message" className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 scroll-mt-20">
        <h2 className="text-sm font-bold text-[#0a5c9e] border-b border-slate-100 pb-2 flex items-center gap-2">
          <UserRound className="w-4 h-4" />
          <span>প্রধান শিক্ষকের বাণী ও পরিচিতি</span>
        </h2>

        <ImageUploadField
          institutionId={form.id}
          preset="principal"
          shape="circle"
          label="প্রধান শিক্ষকের ছবি"
          value={form.principal_photo_url || ''}
          onChange={(url) => setForm({ ...form, principal_photo_url: url })}
          helperText="পাসপোর্ট বা বর্গাকার (১:১) ছবি সবচেয়ে ভালো দেখাবে। আপলোডের পর সংরক্ষণ করুন।"
          onSuccess={(msg) => showToast(msg, 'success')}
          onError={(msg) => showToast(msg, 'error')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">প্রধান শিক্ষকের নাম</span>
            <input
              value={form.principal_name || ''}
              onChange={e => setForm({ ...form, principal_name: e.target.value })}
              placeholder="যেমন: মো. আব্দুল করিম"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium text-slate-700 block">পদবি</span>
            <input
              value={form.principal_designation || ''}
              onChange={e => setForm({ ...form, principal_designation: e.target.value })}
              placeholder="যেমন: প্রধান শিক্ষক / অধ্যক্ষ"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </label>
        </div>

        <label className="space-y-1 block">
          <span className="font-medium text-slate-700 block">প্রধান শিক্ষকের বাণী (বাংলা)</span>
          <textarea
            rows={5}
            value={form.principal_message_bn || ''}
            onChange={e => setForm({ ...form, principal_message_bn: e.target.value })}
            placeholder="ওয়েবসাইটের হোম পেজ ও পরিচিতি পেজে প্রদর্শনের জন্য প্রধান শিক্ষকের বাণী লিখুন..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg leading-relaxed"
          />
        </label>

        <label className="space-y-1 block">
          <span className="font-medium text-slate-700 block">Principal&apos;s Message (English - ঐচ্ছিক)</span>
          <textarea
            rows={3}
            value={form.principal_message_en || ''}
            onChange={e => setForm({ ...form, principal_message_en: e.target.value })}
            placeholder="Optional English message..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg leading-relaxed"
          />
        </label>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0a5c9e] border-b border-slate-100 pb-2">সাধারণ তথ্য ও লোগো</h2>

        <ImageUploadField
          institutionId={form.id}
          preset="logo"
          shape="square"
          label="প্রতিষ্ঠানের লোগো"
          value={form.logo_url || ''}
          onChange={(url) => setForm({ ...form, logo_url: url })}
          helperText="স্বচ্ছ ব্যাকগ্রাউন্ডের PNG বা বর্গাকার JPG/WebP লোগো আপলোড করুন।"
          onSuccess={(msg) => showToast(msg, 'success')}
          onError={(msg) => showToast(msg, 'error')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={form.name_bn} onChange={e => setForm({ ...form, name_bn: e.target.value })} placeholder="প্রতিষ্ঠানের নাম (বাংলা)" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} placeholder="Institution Name (EN)" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.eiin || ''} onChange={e => setForm({ ...form, eiin: e.target.value })} placeholder="EIIN" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <input value={form.mpo_code || ''} onChange={e => setForm({ ...form, mpo_code: e.target.value })} placeholder="MPO Code" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <select value={form.board} onChange={e => setForm({ ...form, board: e.target.value })} className="px-3 py-2 border border-slate-300 rounded-lg md:col-span-2">
            {EDUCATION_BOARDS.map(b => <option key={b.id} value={b.id}>{b.name_bn}</option>)}
          </select>
          <select
            value={form.division}
            onChange={e => setForm({ ...form, division: e.target.value, district: '', upazila: '', union: '' })}
            className="px-3 py-2 border border-slate-300 rounded-lg"
          >
            <option value="">বিভাগ নির্বাচন করুন</option>
            {BD_DIVISIONS.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
          </select>
          <select
            value={form.district}
            onChange={e => setForm({ ...form, district: e.target.value, upazila: '', union: '' })}
            disabled={!form.division}
            className="px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
          >
            <option value="">জেলা নির্বাচন করুন</option>
            {districts.map(d => <option key={d.id} value={d.id}>{d.name_bn} ({d.name_en})</option>)}
          </select>
          <select
            value={selectedUpazila?.name_bn || form.upazila || ''}
            onChange={e => setForm({ ...form, upazila: e.target.value, union: '' })}
            disabled={!form.district}
            className="px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
          >
            <option value="">উপজেলা নির্বাচন করুন</option>
            {upazilas.map(u => <option key={u.id} value={u.name_bn}>{u.name_bn} ({u.name_en})</option>)}
          </select>
          {selectedUpazila && unions.length === 0 && !loadingUnions ? (
            <input
              value={form.union || ''}
              onChange={e => setForm({ ...form, union: e.target.value })}
              placeholder="ইউনিয়ন / পৌরসভা / ওয়ার্ড (ঐচ্ছিক)"
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
          ) : (
            <select
              value={form.union || ''}
              onChange={e => setForm({ ...form, union: e.target.value })}
              disabled={!selectedUpazila || loadingUnions}
              className="px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-50"
            >
              <option value="">
                {loadingUnions ? 'ইউনিয়ন লোড হচ্ছে...' : 'ইউনিয়ন নির্বাচন করুন (ঐচ্ছিক)'}
              </option>
              {unions.map(u => <option key={u.id} value={u.name_bn}>{u.name_bn} ({u.name_en})</option>)}
            </select>
          )}
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="ফোন নম্বর" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
          <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="ইমেইল" className="px-3 py-2 border border-slate-300 rounded-lg" />
          <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="ঠিকানা" className="px-3 py-2 border border-slate-300 rounded-lg md:col-span-2" />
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
