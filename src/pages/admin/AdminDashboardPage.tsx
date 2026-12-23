import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import {
  getNotices,
  getAdmissionsForAdmin,
  getContactMessages,
  getTeachers
} from '../../lib/data-service';
import { Notice, AdmissionApplication, ContactMessage } from '../../types';
import { formatDateNumeric } from '../../lib/format';
import {
  Bell,
  GraduationCap,
  Mail,
  Users,
  Plus,
  ArrowRight,
  ExternalLink,
  LayoutTemplate,
  Settings
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { institution } = useInstitution();

  const [notices, setNotices] = useState<Notice[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [teacherCount, setTeacherCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!institution?.id) return;
    setLoading(true);
    Promise.all([
      getNotices(institution.id, 'all', false),
      getAdmissionsForAdmin(institution.id),
      getContactMessages(institution.id),
      getTeachers(institution.id)
    ])
      .then(([n, a, m, tList]) => {
        setNotices(n);
        setAdmissions(a);
        setMessages(m);
        setTeacherCount(tList.length);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [institution?.id]);

  if (!institution) return null;

  const pendingAdmissions = admissions.filter(a => a.status === 'pending').length;
  const unreadMessages = messages.filter(m => !m.read).length;

  const stats = [
    {
      label: 'মোট নোটিশ',
      value: notices.length,
      icon: Bell,
      to: `/admin/${slug}/notices`,
      tone: 'text-[#0a5c9e] bg-sky-50'
    },
    {
      label: 'অপেক্ষমাণ ভর্তি আবেদন',
      value: pendingAdmissions,
      icon: GraduationCap,
      to: `/admin/${slug}/admissions`,
      tone: 'text-emerald-700 bg-emerald-50'
    },
    {
      label: 'অপঠিত বার্তা',
      value: unreadMessages,
      icon: Mail,
      to: `/admin/${slug}/messages`,
      tone: 'text-amber-700 bg-amber-50'
    },
    {
      label: 'শিক্ষক ও কর্মচারী',
      value: teacherCount,
      icon: Users,
      to: `/admin/${slug}/teachers`,
      tone: 'text-slate-700 bg-slate-100'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ড্যাশবোর্ড</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {institution.name_bn} · সামগ্রিক কার্যক্রমের সারসংক্ষেপ
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/${slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>ওয়েবসাইট দেখুন</span>
          </Link>
          <Link
            to={`/${`/admin/${slug}/notices`.slice(1)}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0a5c9e] hover:bg-[#084b81] text-white rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন নোটিশ</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              to={s.to}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:border-sky-300 transition-all flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {loading ? '—' : s.value}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${s.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to={`/admin/${slug}/home-builder`}
          className="bg-white rounded-xl border border-slate-200 p-4 hover:border-sky-300 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <LayoutTemplate className="w-5 h-5 text-[#0a5c9e]" />
            <div>
              <p className="text-sm font-semibold text-slate-900">হোম পেজ বিল্ডার</p>
              <p className="text-xs text-slate-500">সেকশন সাজান ও পরিবর্তন করুন</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          to={`/admin/${slug}/admissions`}
          className="bg-white rounded-xl border border-slate-200 p-4 hover:border-sky-300 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-slate-900">ভর্তি আবেদন যাচাই</p>
              <p className="text-xs text-slate-500">{pendingAdmissions} টি অপেক্ষমাণ আবেদন</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          to={`/admin/${slug}/settings`}
          className="bg-white rounded-xl border border-slate-200 p-4 hover:border-sky-300 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-slate-700" />
            <div>
              <p className="text-sm font-semibold text-slate-900">প্রতিষ্ঠান সেটিংস</p>
              <p className="text-xs text-slate-500">লোগো, রঙ ও তথ্য আপডেট করুন</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </Link>
      </div>

      {/* Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notices */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">সাম্প্রতিক নোটিশসমূহ</h2>
            <Link to={`/admin/${slug}/notices`} className="text-xs font-semibold text-[#0a5c9e] hover:underline">
              সকল দেখুন
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {notices.slice(0, 5).map(n => (
              <div key={n.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">{n.title_bn}</p>
                  <p className="text-slate-400 mt-0.5 tabular-nums">
                    {formatDateNumeric(n.publishedAt, institution.digit_style || 'bn')} · {n.category}
                  </p>
                </div>
                <span className={`text-[11px] font-semibold shrink-0 ${n.published ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {n.published ? 'প্রকাশিত' : 'খসড়া'}
                </span>
              </div>
            ))}
            {!loading && notices.length === 0 && (
              <p className="p-6 text-center text-xs text-slate-400">কোনো নোটিশ নেই</p>
            )}
          </div>
        </div>

        {/* Recent Admissions */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">সাম্প্রতিক ভর্তি আবেদন</h2>
            <Link to={`/admin/${slug}/admissions`} className="text-xs font-semibold text-[#0a5c9e] hover:underline">
              সকল দেখুন
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {admissions.slice(0, 5).map(a => (
              <div key={a.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">{a.student_name}</p>
                  <p className="text-slate-400 mt-0.5 font-mono">
                    {a.application_id} · {a.target_class}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#0a5c9e] shrink-0">
                  {a.status}
                </span>
              </div>
            ))}
            {!loading && admissions.length === 0 && (
              <p className="p-6 text-center text-xs text-slate-400">কোনো আবেদন নেই</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
