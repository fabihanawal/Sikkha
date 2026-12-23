import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getNotices } from '../../lib/data-service';
import { Notice } from '../../types';
import { DEFAULT_BOARD_RESULT_LINKS } from '../../data/education-boards';
import { formatDateNumeric } from '../../lib/format';
import { Award, ExternalLink, FileText, ArrowRight, Globe } from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const { institution, t } = useInstitution();
  const [resultNotices, setResultNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (institution?.id) {
      setLoading(true);
      getNotices(institution.id, 'results', true)
        .then(data => {
          setResultNotices(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id]);

  if (!institution) return null;

  const boardLinks = institution.board_result_links?.length
    ? institution.board_result_links
    : DEFAULT_BOARD_RESULT_LINKS;

  const digitStyle = institution.digit_style || 'bn';

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
          <Award className="w-4 h-4" />
          <span>ফলাফল ও পরীক্ষা সেল</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {t.results.title}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          অভ্যন্তরীণ মূল্যায়ন ও পাবলিক পরীক্ষার ফলাফল সম্পর্কিত সকল তথ্য।
        </p>
      </div>

      {/* Official Board Result Links Card */}
      <div className="bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0a5c9e] flex items-center gap-2">
            <Globe className="w-4 h-4" />
            <span>{t.results.boardLinksTitle}</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {t.results.boardNotice}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {boardLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-4 rounded-lg border border-sky-100 shadow-xs hover:border-sky-300 hover:shadow-sm transition-all flex items-center justify-between group"
            >
              <span className="text-xs font-semibold text-slate-800 group-hover:text-[#0a5c9e]">
                {link.name}
              </span>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#0a5c9e] shrink-0 ml-2" />
            </a>
          ))}
        </div>
      </div>

      {/* Internal Result Notices List */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          অভ্যন্তরীণ পরীক্ষার ফলাফল সংক্রান্ত বিজ্ঞপ্তি
        </h2>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            ফলাফল সংক্রান্ত নোটিশ লোড হচ্ছে...
          </div>
        ) : resultNotices.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            বর্তমানে ফলাফল সংক্রান্ত কোনো নতুন নোটিশ নেই।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {resultNotices.map((n) => (
              <div
                key={n.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-sky-50/40 p-2 rounded transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[#0a5c9e] shrink-0" />
                  <Link
                    to={`/${institution.slug}/notice/${n.id}`}
                    className="text-xs md:text-sm font-semibold text-slate-800 hover:text-[#0a5c9e] truncate"
                  >
                    {n.title_bn}
                  </Link>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500">
                  <span className="font-mono">{formatDateNumeric(n.publishedAt, digitStyle)}</span>
                  <Link
                    to={`/${institution.slug}/notice/${n.id}`}
                    className="text-[#0a5c9e] hover:underline font-semibold"
                  >
                    বিস্তারিত
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
