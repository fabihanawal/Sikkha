import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { trackAdmissionStatus } from '../../lib/data-service';
import { AdmissionApplication } from '../../types';
import { formatDateBn } from '../../lib/format';
import { Search, ShieldAlert, CheckCircle2, Clock, AlertTriangle, ArrowLeft } from 'lucide-react';

export const AdmissionStatusPage: React.FC = () => {
  const { institution, showToast, t } = useInstitution();
  const [appId, setAppId] = useState('');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState<AdmissionApplication | null>(null);
  const [searched, setSearched] = useState(false);

  if (!institution) return null;

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId.trim() || !mobile.trim()) {
      showToast('আবেদন আইডি এবং অভিভাবকের মোবাইল নম্বর দিন', 'error');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const res = await trackAdmissionStatus(institution.id, appId, mobile);
      setApplication(res);
      if (!res) {
        showToast('প্রদত্ত তথ্য অনুযায়ী কোনো আবেদন পাওয়া যায়নি।', 'info');
      }
    } catch (err) {
      console.error(err);
      showToast('অনুসন্ধান করতে সমস্যা হয়েছে', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: AdmissionApplication['status']) => {
    switch (status) {
      case 'accepted':
        return (
          <div className="flex items-center gap-2 text-emerald-800 bg-emerald-100/80 px-3 py-1.5 rounded-lg border border-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{t.admission.statusAccepted}</span>
          </div>
        );
      case 'reviewing':
        return (
          <div className="flex items-center gap-2 text-sky-800 bg-sky-100/80 px-3 py-1.5 rounded-lg border border-sky-300 font-bold text-sm">
            <Clock className="w-5 h-5 text-sky-600" />
            <span>{t.admission.statusReviewing}</span>
          </div>
        );
      case 'waitlist':
        return (
          <div className="flex items-center gap-2 text-amber-800 bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-300 font-bold text-sm">
            <Clock className="w-5 h-5 text-amber-600" />
            <span>{t.admission.statusWaitlist}</span>
          </div>
        );
      case 'rejected':
        return (
          <div className="flex items-center gap-2 text-rose-800 bg-rose-100/80 px-3 py-1.5 rounded-lg border border-rose-300 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <span>{t.admission.statusRejected}</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-sm">
            <Clock className="w-5 h-5 text-slate-600" />
            <span>{t.admission.statusPending}</span>
          </div>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          to={`/${institution.slug}/admission`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ভর্তি পাতায় ফিরে যান</span>
        </Link>
      </div>

      {/* Inquiry Form Card */}
      <div className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200 space-y-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            {t.admission.statusTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t.admission.statusSubtitle}
          </p>
        </div>

        <form onSubmit={handleTrack} className="space-y-4 pt-2 text-xs">
          <div>
            <label className="font-semibold text-slate-800 block mb-1">
              {t.admission.applicationId} *
            </label>
            <input
              type="text"
              value={appId}
              onChange={(e) => setAppId(e.target.value.toUpperCase())}
              placeholder="যেমন: APP-2026-000101"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-800 block mb-1">
              {t.admission.guardianMobile} *
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="01712345678"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold text-xs py-2.5 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'অনুসন্ধান চলছে...' : t.admission.checkStatusBtn}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Inquiry Result Card */}
      {searched && (
        application ? (
          <div className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200 space-y-5 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] text-slate-400 font-mono block">আবেদন আইডি</span>
                <span className="text-lg font-mono font-bold text-slate-900">{application.application_id}</span>
              </div>
              <div>{getStatusBadge(application.status)}</div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">শিক্ষার্থীর নাম</span>
                <span className="font-semibold text-slate-800">{application.student_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">কাঙ্ক্ষিত শ্রেণি</span>
                <span className="font-semibold text-slate-800">{application.target_class}</span>
              </div>
              <div>
                <span className="text-slate-400 block">পিতার নাম</span>
                <span className="font-semibold text-slate-800">{application.father_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">মাতার নাম</span>
                <span className="font-semibold text-slate-800">{application.mother_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">জন্ম তারিখ</span>
                <span className="font-mono text-slate-700">{application.dob}</span>
              </div>
              <div>
                <span className="text-slate-400 block">আবেদনের তারিখ</span>
                <span className="font-mono text-slate-700">{formatDateBn(application.submitted_at, institution.digit_style || 'bn')}</span>
              </div>
            </div>

            {application.notes && (
              <div className="bg-sky-50 border border-sky-100 rounded-lg p-3.5 text-xs text-sky-900 space-y-1">
                <span className="font-bold block">অফিসিয়াল মন্তব্য / নির্দেশনা:</span>
                <p className="leading-relaxed">{application.notes}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center text-xs text-rose-800 space-y-2">
            <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="font-semibold text-sm">কোনো আবেদন মেলেনি</p>
            <p>
              অনুগ্রহ করে নিশ্চিত হন যে আবেদন আইডি এবং নিবন্ধিত অভিভাবকের মোবাইল নম্বরটি হুবহু সঠিকভাবে লিখেছেন।
            </p>
          </div>
        )
      )}
    </div>
  );
};
