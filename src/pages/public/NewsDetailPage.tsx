import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getNews } from '../../lib/data-service';
import { NewsItem } from '../../types';
import { formatDateBn } from '../../lib/format';
import { sanitizeHtml } from '../../lib/sanitize';
import { ArrowLeft, Calendar, Share2 } from 'lucide-react';

export const NewsDetailPage: React.FC = () => {
  const { newsId } = useParams<{ newsId: string }>();
  const { institution, showToast } = useInstitution();
  const [newsItem, setNewsItem] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (institution?.id && newsId) {
      setLoading(true);
      getNews(institution.id, false)
        .then(list => {
          const found = list.find(n => n.id === newsId);
          setNewsItem(found || null);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id, newsId]);

  if (!institution) return null;

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-slate-500">
        সংবাদ লোড হচ্ছে...
      </div>
    );
  }

  if (!newsItem) {
    return (
      <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">সংবাদটি পাওয়া যায়নি</h2>
        <Link
          to={`/${institution.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#0a5c9e] font-semibold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>হোমে ফিরে যান</span>
        </Link>
      </div>
    );
  }

  const cleanBody = sanitizeHtml(newsItem.body);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: newsItem.title_bn,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('লিংকটি কপি করা হয়েছে', 'success');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/${institution.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>হোমে ফিরে যান</span>
        </Link>
      </div>

      <article className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        {newsItem.cover_image && (
          <div className="aspect-[16/8] bg-slate-100 overflow-hidden">
            <img
              src={newsItem.cover_image}
              alt={newsItem.title_bn}
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <div className="p-6 md:p-10 space-y-6">
          <div className="border-b border-slate-100 pb-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-medium text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-[#0a5c9e]" />
                {formatDateBn(newsItem.publishedAt, institution.digit_style || 'bn')}
              </span>
              <button
                onClick={handleShare}
                className="hover:text-[#0a5c9e] flex items-center gap-1"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>শেয়ার</span>
              </button>
            </div>

            <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-snug">
              {newsItem.title_bn}
            </h1>
          </div>

          <div
            className="tiptap-content text-slate-800 text-sm md:text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: cleanBody }}
          />
        </div>
      </article>
    </div>
  );
};
