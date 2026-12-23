import React from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { Users, Award, Calendar, BookOpen, Target, Sparkles, Building2 } from 'lucide-react';
import { InstitutionLogo } from '../../components/common/InstitutionLogo';

export const AboutPage: React.FC = () => {
  const { institution } = useInstitution();

  if (!institution) return null;

  const stats = [
    { label: 'মোট শিক্ষার্থী', value: institution.stats?.students || '১২০০+', icon: Users },
    { label: 'অভিজ্ঞ শিক্ষক ও স্টাফ', value: institution.stats?.teachers || '৪০+', icon: BookOpen },
    { label: 'পাবলিক পরীক্ষার গড় পাসের হার', value: institution.stats?.pass_rate || '৯৮%', icon: Award },
    { label: 'প্রতিষ্ঠা সাল', value: institution.stats?.established || institution.established_year || '১৯৫৮', icon: Calendar },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Brand Header */}
      <div className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <InstitutionLogo
            name={institution.name_bn}
            logoUrl={institution.logo_url}
            size="xl"
            className="w-24 h-24 text-2xl shrink-0"
          />
          <div className="text-center md:text-left space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {institution.name_bn}
            </h1>
            <p className="text-sm font-medium text-slate-500">
              {institution.name_en || ''} · প্রতিষ্ঠিত: {institution.established_year || 'N/A'}
            </p>
            <p className="text-xs text-slate-500">
              {institution.address} · ইআইআইএন: {institution.eiin || 'N/A'} · শিক্ষা বোর্ড: {institution.board}
            </p>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 mt-6 border-t border-slate-100">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="bg-slate-50 p-4 rounded-lg text-center border border-slate-100">
                <Icon className="w-5 h-5 text-[#0a5c9e] mx-auto mb-1.5" />
                <div className="text-xl md:text-2xl font-bold text-slate-900 font-mono">
                  {s.value}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History Card */}
      <div className="bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200 space-y-3">
        <div className="flex items-center gap-2 text-[#0a5c9e] font-bold text-lg border-b border-slate-100 pb-2">
          <Building2 className="w-5 h-5 text-sky-600" />
          <h2>প্রতিষ্ঠানের গৌরবময় ইতিহাস ও পটভূমি</h2>
        </div>
        <p className="text-sm md:text-base text-slate-700 leading-relaxed text-justify">
          {institution.history_bn ||
            `${institution.name_bn} এতদঞ্চলের একটি সুপরিচিত ও ঐতিহ্যবাহী শিক্ষা প্রতিষ্ঠান। স্থানীয় বিদ্যানুরাগী ব্যক্তিত্বদের পৃষ্ঠপোষকতায় প্রতিষ্ঠিত এই প্রতিষ্ঠানটি দীর্ঘ সময় ধরে মানসম্মত শিক্ষা প্রদানে অগ্রণী ভূমিকা পালন করে আসছে।`}
        </p>
      </div>

      {/* Mission & Vision Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mission */}
        <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-[#0a5c9e] font-bold text-base border-b border-slate-100 pb-2">
            <Target className="w-5 h-5 text-emerald-600" />
            <h3>আমাদের মিশন (Our Mission)</h3>
          </div>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
            {institution.mission_bn ||
              'জ্ঞান, শৃঙ্খলা ও নৈতিকতার সমন্বয়ে প্রতিটি শিক্ষার্থীকে একবিংশ শতাব্দীর চ্যালেঞ্জ মোকাবেলার উপযোগী দক্ষ, মানবিক ও সৃজনশীল নাগরিকে রূপান্তর করা।'}
          </p>
        </div>

        {/* Vision */}
        <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-[#0a5c9e] font-bold text-base border-b border-slate-100 pb-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3>আমাদের ভিশন (Our Vision)</h3>
          </div>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
            {institution.vision_bn ||
              'একটি আদর্শ, প্রযুক্তিনির্ভর এবং মানবিক মূল্যবোধসমৃদ্ধ শিক্ষাঙ্গন হিসেবে জাতীয় পর্যায়ে শ্রেষ্ঠত্বের আসন অর্জন করা।'}
          </p>
        </div>
      </div>

      {/* Principal's Extended Message */}
      <div className="bg-sky-50/60 rounded-xl p-6 md:p-8 border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 text-[#0a5c9e] font-bold text-base border-b border-sky-200 pb-2">
          <Users className="w-5 h-5" />
          <h3>প্রতিষ্ঠান প্রধানের বাণী ও বক্তব্য</h3>
        </div>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="shrink-0 text-center space-y-2">
            <img
              src={institution.principal_photo_url || '/demo/avatar-placeholder.svg'}
              alt={institution.principal_name || 'প্রধান শিক্ষক'}
              className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-sm mx-auto"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="font-bold text-xs text-slate-900">{institution.principal_name || 'প্রতিষ্ঠান প্রধান'}</p>
              <p className="text-[11px] text-slate-500">{institution.principal_designation || 'প্রধান শিক্ষক / অধ্যক্ষ'}</p>
            </div>
          </div>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed text-justify whitespace-pre-line flex-1">
            {institution.principal_message_bn ||
              'আমাদের প্রতিষ্ঠানে শিক্ষার্থীদের মেধা ও মননের বিকাশে আমরা সার্বক্ষণিক অঙ্গীকারাবদ্ধ। মানবিক মূল্যবোধ এবং আধুনিক বৈজ্ঞানিক দৃষ্টিভঙ্গি গঠনে আমাদের শিক্ষকমণ্ডলী নিরলস পরিশ্রম করছেন।'}
          </p>
        </div>
      </div>
    </div>
  );
};
