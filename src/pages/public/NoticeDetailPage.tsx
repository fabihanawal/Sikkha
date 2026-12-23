import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getNotices } from '../../lib/data-service';
import { Notice } from '../../types';
import { formatDateBn, formatDateTimeBn } from '../../lib/format';
import { sanitizeHtml } from '../../lib/sanitize';
import { Bell, ArrowLeft, Download, Calendar, Tag, Share2 } from 'lucide-react';

export const NoticeDetailPage: React.FC = () => {
  const { noticeId } = useParams<{ noticeId: string }>();
  const { institution, showToast } = useInstitution();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (institution?.id && noticeId) {
      setLoading(true);
      getNotices(institution.id, 'all', false)
        .then(list => {
          const found = list.find(n => n.id === noticeId);
          setNotice(found || null);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id, noticeId]);

  if (!institution) return null;

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-slate-500">
        নোটিশ লোড হচ্ছে...
      </div>
    );
  }

  if (!notice) {
    return (
      <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">নোটিশটি পাওয়া যায়নি</h2>
        <p className="text-xs text-slate-500 mt-2">
          অনুরোধকৃত নোটিশটি হয় মুছে ফেলা হয়েছে অথবা ভুল আইডির কারণে প্রদর্শিত হচ্ছে না।
        </p>
        <Link
          to={`/${institution.slug}/notices`}
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#0a5c9e] font-semibold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>সকল নোটিশ দেখুন</span>
        </Link>
      </div>
    );
  }

  const cleanBody = sanitizeHtml(notice.body);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: notice.title_bn,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('লিংকটি ক্লিপবোর্ডে কপি করা হয়েছে', 'success');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          to={`/${institution.slug}/notices`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সকল নোটিশে ফিরে যান</span>
        </Link>
      </div>

      {/* Main Notice Container */}
      <article className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 md:p-10 space-y-6">
        {/* Notice Meta header */}
        <div className="border-b border-slate-100 pb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#0a5c9e]" />
                {formatDateTimeBn(notice.publishedAt, institution.digit_style || 'bn')}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1 bg-sky-50 text-sky-800 px-2 py-0.5 rounded font-medium">
                <Tag className="w-3 h-3" />
                বিভাগ: {notice.category}
              </span>
            </div>

            <button
              onClick={handleShare}
              className="text-xs text-slate-600 hover:text-[#0a5c9e] flex items-center gap-1.5 p-1 rounded hover:bg-slate-50 transition-colors"
              title="শেয়ার করুন"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>শেয়ার</span>
            </button>
          </div>

          <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-snug">
            {notice.title_bn}
          </h1>

          {notice.title_en && (
            <p className="text-sm text-slate-500">
              {notice.title_en}
            </p>
          )}
        </div>

        {/* Notice Body */}
        <div
          className="tiptap-content text-slate-800 text-sm md:text-base leading-relaxed"
          dangerouslySetInnerHTML={{ __html: cleanBody }}
        />

        {/* Attachment Card if present */}
        {notice.attachment_name && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4 mt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sky-100 text-[#0a5c9e] flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  সংযুক্ত ফাইল: {notice.attachment_name}
                </p>
                <p className="text-[11px] text-slate-500">
                  অফিসিয়াল কপি (PDF / ডকুমেন্ট)
                </p>
              </div>
            </div>

            <a
              href={notice.attachment_url || '#'}
              download={notice.attachment_name}
              target="_blank"
              rel="noreferrer"
              className="bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 shrink-0 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ডাউনলোড</span>
            </a>
          </div>
        )}
      </article>
    </div>
  );
};
