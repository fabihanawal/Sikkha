import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useInstitution } from '../../context/InstitutionContext';
import { submitAdmissionApplication } from '../../lib/data-service';
import { compressImageToWebP } from '../../lib/image-compress';
import { AdmissionApplication } from '../../types';
import {
  GraduationCap,
  Calendar,
  CheckCircle2,
  FileCheck,
  AlertCircle,
  Search,
  Upload,
  ArrowRight
} from 'lucide-react';
import { formatDateBn } from '../../lib/format';

// Bangladeshi Mobile regex: 01[3-9]\d{8}
const bangladeshPhoneRegex = /^01[3-9]\d{8}$/;

const admissionSchema = z.object({
  student_name: z.string().min(2, 'শিক্ষার্থীর নাম আবশ্যক (কমপক্ষে ২ অক্ষর)').max(150),
  father_name: z.string().min(2, 'পিতার নাম আবশ্যক').max(150),
  mother_name: z.string().min(2, 'মাতার নাম আবশ্যক').max(150),
  guardian_mobile: z
    .string()
    .regex(bangladeshPhoneRegex, 'সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01712345678)'),
  dob: z.string().min(4, 'জন্ম তারিখ নির্বাচন করুন'),
  target_class: z.string().min(1, 'ভর্তির শ্রেণি বা বিভাগ নির্বাচন করুন'),
  prev_school: z.string().max(200).optional(),
  present_address: z.string().min(5, 'বর্তমান ঠিকানা বিস্তারিত লিখুন').max(500),
});

type AdmissionFormData = z.infer<typeof admissionSchema>;

export const AdmissionPage: React.FC = () => {
  const { institution, showToast, t } = useInstitution();
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<AdmissionFormData>({
    resolver: zodResolver(admissionSchema)
  });

  if (!institution) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { dataUrl } = await compressImageToWebP(file, 600, 0.85);
        setPhotoPreview(dataUrl);
      } catch (err) {
        showToast('ছবি প্রক্রিয়া করতে সমস্যা হয়েছে', 'error');
      }
    }
  };

  const onSubmit = async (data: AdmissionFormData) => {
    setSubmitting(true);
    try {
      const app = await submitAdmissionApplication(institution.id, {
        student_name: data.student_name,
        father_name: data.father_name,
        mother_name: data.mother_name,
        guardian_mobile: data.guardian_mobile,
        dob: data.dob,
        target_class: data.target_class,
        prev_school: data.prev_school || '',
        present_address: data.present_address,
        photo_url: photoPreview || '/demo/avatar-placeholder.svg'
      });

      setSubmittedApp(app);
      showToast(t.admission.applicationSuccess, 'success');
      reset();
    } catch (err) {
      console.error(err);
      showToast('আবেদন জমা নিতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
              <GraduationCap className="w-4 h-4" />
              <span>অনলাইন ভর্তি সেল</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {t.admission.title}
            </h1>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              {t.admission.subtitle}
            </p>
          </div>

          <Link
            to={`/${institution.slug}/admission/status`}
            className="inline-flex items-center gap-2 bg-sky-50 text-[#0a5c9e] hover:bg-sky-100 font-semibold text-xs px-4 py-2.5 rounded-lg border border-sky-200 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{t.nav.statusTracker}</span>
          </Link>
        </div>

        {/* Timeline & Eligibility Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 mt-6 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/80">
            <span className="font-bold text-slate-800 block mb-1">
              আবেদনের সময়সীমা:
            </span>
            <p className="text-slate-600">
              শুরু: {formatDateBn(institution.admission_open_date || '2026-11-01', institution.digit_style || 'bn')}
              <br />
              শেষ: {formatDateBn(institution.admission_close_date || '2026-12-31', institution.digit_style || 'bn')}
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/80">
            <span className="font-bold text-slate-800 block mb-1">
              ভর্তি যোগ্যতা ও শর্তাবলী:
            </span>
            <p className="text-slate-600 leading-relaxed">
              {institution.admission_eligibility_bn ||
                'সরকারি ভর্তি নীতিমালা অনুযায়ী অনলাইন আবেদন ফরম পূরণ করতে হবে।'}
            </p>
          </div>
        </div>
      </div>

      {/* Success Notification Card */}
      {submittedApp && (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-xl p-6 md:p-8 text-center space-y-4 animate-in fade-in">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-emerald-950">
              {t.admission.applicationSuccess}
            </h2>
            <p className="text-xs text-emerald-800 mt-1">
              {t.admission.saveAppIdNotice}
            </p>
          </div>

          <div className="inline-block bg-white px-6 py-3 rounded-lg border border-emerald-200 shadow-xs">
            <span className="text-xs text-slate-500 block font-medium">আপনার আবেদন আইডি (Application ID)</span>
            <span className="text-2xl font-mono font-bold text-emerald-700 tracking-wider">
              {submittedApp.application_id}
            </span>
          </div>

          <div className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            শিক্ষার্থীর নাম: <strong>{submittedApp.student_name}</strong> · কাঙ্ক্ষিত শ্রেণি: <strong>{submittedApp.target_class}</strong>
            <br />
            অভিভাবকের মোবাইল: <strong>{submittedApp.guardian_mobile}</strong>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/${institution.slug}/admission/status`}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              অবস্থা পর্যবেক্ষণ করুন
            </Link>
            <button
              onClick={() => setSubmittedApp(null)}
              className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg border border-slate-300 transition-colors"
            >
              নতুন আরেকটি আবেদন করুন
            </button>
          </div>
        </div>
      )}

      {/* Application Form */}
      {!submittedApp && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200 space-y-6"
        >
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              অনলাইন ভর্তি আবেদন ফরম (Admission Form)
            </h2>
            <p className="text-xs text-slate-500">
              তারকাচিহ্নিত (*) ঘরগুলো আবশ্যিকভাবে পূরণ করুন।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Student Name */}
            <div className="md:col-span-2">
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.studentName} *
              </label>
              <input
                type="text"
                {...register('student_name')}
                placeholder="যেমন: তানভীর আহমেদ (Tanvir Ahmed)"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.student_name && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.student_name.message}</p>
              )}
            </div>

            {/* Father Name */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.fatherName} *
              </label>
              <input
                type="text"
                {...register('father_name')}
                placeholder="পিতার নাম লিখুন"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.father_name && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.father_name.message}</p>
              )}
            </div>

            {/* Mother Name */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.motherName} *
              </label>
              <input
                type="text"
                {...register('mother_name')}
                placeholder="মাতার নাম লিখুন"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.mother_name && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.mother_name.message}</p>
              )}
            </div>

            {/* Guardian Mobile */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.guardianMobile} *
              </label>
              <input
                type="tel"
                {...register('guardian_mobile')}
                placeholder="01712345678"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.guardian_mobile && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.guardian_mobile.message}</p>
              )}
            </div>

            {/* DOB */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.dob} *
              </label>
              <input
                type="date"
                {...register('dob')}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.dob && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.dob.message}</p>
              )}
            </div>

            {/* Target Class */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.targetClass} *
              </label>
              <select
                {...register('target_class')}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              >
                <option value="">শ্রেণি বা বিভাগ নির্বাচন করুন</option>
                {institution.type === 'school' ? (
                  <>
                    <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                    <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                    <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                    <option value="৯ম শ্রেণি (বিজ্ঞান)">৯ম শ্রেণি (বিজ্ঞান)</option>
                    <option value="৯ম শ্রেণি (মানবিক)">৯ম শ্রেণি (মানবিক)</option>
                    <option value="৯ম শ্রেণি (ব্যবসায় শিক্ষা)">৯ম শ্রেণি (ব্যবসায় শিক্ষা)</option>
                  </>
                ) : (
                  <>
                    <option value="একাদশ শ্রেণি (বিজ্ঞান)">একাদশ শ্রেণি (বিজ্ঞান)</option>
                    <option value="একাদশ শ্রেণি (মানবিক)">একাদশ শ্রেণি (মানবিক)</option>
                    <option value="একাদশ শ্রেণি (ব্যবসায় শিক্ষা)">একাদশ শ্রেণি (ব্যবসায় শিক্ষা)</option>
                    <option value="স্নাতক (পাস) বিএ / বিএসএস">স্নাতক (পাস) বিএ / বিএসএস</option>
                    <option value="স্নাতক (পাস) বিএসসি">স্নাতক (পাস) বিএসসি</option>
                  </>
                )}
              </select>
              {errors.target_class && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.target_class.message}</p>
              )}
            </div>

            {/* Previous School */}
            <div>
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.prevSchool}
              </label>
              <input
                type="text"
                {...register('prev_school')}
                placeholder="পূর্ববর্তী প্রতিষ্ঠানের নাম"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
            </div>

            {/* Present Address */}
            <div className="md:col-span-2">
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.presentAddress} *
              </label>
              <textarea
                rows={2}
                {...register('present_address')}
                placeholder="গ্রাম / রাস্তা, ডাকঘর, উপজেলা, জেলা"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
              {errors.present_address && (
                <p className="text-rose-600 text-[11px] mt-1">{errors.present_address.message}</p>
              )}
            </div>

            {/* Student Photo (Optional) */}
            <div className="md:col-span-2">
              <label className="font-semibold text-slate-800 block mb-1">
                {t.admission.photo}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#0a5c9e] hover:file:bg-sky-100 cursor-pointer"
                />
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="ছবি প্রিভিউ"
                    className="w-12 h-12 rounded object-cover border border-slate-300 shadow-xs"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold text-xs px-6 py-2.5 rounded-lg shadow-sm transition-all flex items-center gap-2"
            >
              <FileCheck className="w-4 h-4" />
              <span>{submitting ? t.admission.submitting : t.admission.submitApplication}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
