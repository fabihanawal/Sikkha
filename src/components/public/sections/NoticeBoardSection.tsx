import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice, Institution, NoticeCategory } from '../../../types';
import { useInstitution } from '../../../context/InstitutionContext';
import { formatDateNumeric, isRecent } from '../../../lib/format';
import { Bell, FileText, ArrowRight, User } from 'lucide-react';

interface NoticeBoardSectionProps {
  notices: Notice[];
  institution: Institution;
}

export const NoticeBoardSection: React.FC<NoticeBoardSectionProps> = ({ notices, institution }) => {
  const { lang, t } = useInstitution();
  const [activeTab, setActiveTab] = useState<NoticeCategory | 'all'>('all');

  const digitStyle = institution.digit_style || 'bn';

  const tabs: Array<{ key: NoticeCategory | 'all'; label: string }> = [
    { key: 'all', label: t.noticeTabs.all },
    { key: 'notices', label: t.noticeTabs.notices },
    { key: 'admission', label: t.noticeTabs.admission },
    { key: 'exam', label: t.noticeTabs.exam },
    { key: 'results', label: t.noticeTabs.results },
    { key: 'vacation', label: t.noticeTabs.vacation },
  ];

  const filteredNotices = notices
    .filter(n => (activeTab === 'all' ? true : n.category === activeTab))
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
      {/* Left 2 Columns: Notice Board with Tabs */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden flex flex-col">
        {/* Header with Title and Tabs */}
        <div className="border-b border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h3 className="text-base font-bold text-[#0a5c9e] flex items-center gap-2">
              <Bell className="w-4 h-4 text-sky-600" />
              <span>নোটিশ বোর্ড (Notice Board)</span>
            </h3>
            <Link
              to={`/${institution.slug}/notices`}
              className="text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81] flex items-center gap-1 group"
            >
              <span>{t.common.viewAll}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#0a5c9e] text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notices List */}
        <div className="divide-y divide-slate-100 flex-1">
          {filteredNotices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              এই বিভাগে কোনো সাম্প্রতিক নোটিশ পাওয়া যায়নি।
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const recent = isRecent(notice.publishedAt, 3);
              const formattedDate = formatDateNumeric(notice.publishedAt, digitStyle);

              return (
                <div
                  key={notice.id}
                  className="p-3.5 hover:bg-sky-50/40 transition-colors flex items-start gap-3 group"
                >
                  <div className="mt-1 shrink-0 text-slate-400 group-hover:text-[#0a5c9e]">
                    <FileText className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/${institution.slug}/notice/${notice.id}`}
                      className="text-sm font-medium text-slate-800 group-hover:text-[#0a5c9e] line-clamp-2 leading-snug"
                    >
                      {notice.pinned && (
                        <span className="text-[11px] font-semibold text-amber-600 mr-1.5 inline-flex items-center">
                          [পিন করা]
                        </span>
                      )}
                      {notice.title_bn}
                    </Link>

                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                      <span className="font-mono text-slate-400">{formattedDate}</span>
                      {recent && (
                        <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                          {t.common.newBadge}
                        </span>
                      )}
                      {notice.category && (
                        <span className="text-slate-400">· {notice.category}</span>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/${institution.slug}/notice/${notice.id}`}
                    className="shrink-0 text-xs text-[#0a5c9e] hover:underline font-medium pt-1 hidden sm:block"
                  >
                    {t.common.readMore}
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Principal's Message Card */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between">
        <div>
          <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0a5c9e]">
              {t.home.principalMessage}
            </h3>
            <span className="text-xs text-slate-400 font-medium">বাণী</span>
          </div>

          <div className="flex flex-col items-center text-center mb-4">
            <img
              src={institution.principal_photo_url || '/demo/avatar-placeholder.svg'}
              alt={institution.principal_name || 'প্রধান শিক্ষক'}
              className="w-24 h-24 rounded-full object-cover border-3 border-sky-100 shadow-xs mb-3"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <h4 className="font-bold text-slate-900 text-sm">
              {institution.principal_name || 'প্রতিষ্ঠান প্রধান'}
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              {institution.principal_designation || 'প্রধান শিক্ষক / অধ্যক্ষ'}
            </p>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 text-justify">
            {institution.principal_message_bn ||
              'আমাদের প্রতিষ্ঠানে শিক্ষার্থীদের মেধা ও মননের বিকাশে আমরা সার্বক্ষণিক অঙ্গীকারাবদ্ধ। মানবিক মূল্যবোধ এবং আধুনিক বৈজ্ঞানিক দৃষ্টিভঙ্গি গঠনে আমাদের শিক্ষকমণ্ডলী নিরলস পরিশ্রম করছেন।'}
          </p>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 text-right">
          <Link
            to={`/${institution.slug}/about`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81] group"
          >
            <span>{t.common.readMore}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
