import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem, Institution } from '../../../types';
import { formatDateBn } from '../../../lib/format';
import { Newspaper, Calendar, ArrowRight } from 'lucide-react';

interface NewsSectionProps {
  news: NewsItem[];
  institution: Institution;
}

export const NewsSection: React.FC<NewsSectionProps> = ({ news, institution }) => {
  if (!news || news.length === 0) return null;

  const items = news.slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-[#0a5c9e]" />
          <span>সংবাদ ও একাডেমিক কার্যক্রম (Campus News)</span>
        </h3>
        <Link
          to={`/${institution.slug}/news`}
          className="text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81] flex items-center gap-1 group"
        >
          <span>সকল সংবাদ</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden flex flex-col group hover:border-sky-300 transition-all"
          >
            <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
              <img
                src={item.cover_image || '/demo/gallery-1.svg'}
                alt={item.title_bn}
                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1.5">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDateBn(item.publishedAt, institution.digit_style || 'bn')}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#0a5c9e] line-clamp-2 leading-snug">
                  {item.title_bn}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-3 mt-1.5 leading-relaxed">
                  {item.excerpt}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <Link
                  to={`/${institution.slug}/news/${item.id}`}
                  className="text-xs font-semibold text-[#0a5c9e] hover:underline inline-flex items-center gap-1"
                >
                  <span>বিস্তারিত পড়ুন</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
