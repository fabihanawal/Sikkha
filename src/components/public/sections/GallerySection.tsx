import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GalleryItem, Institution } from '../../../types';
import { Image, Video, Play, ArrowRight, ExternalLink } from 'lucide-react';
import { formatDateBn } from '../../../lib/format';

interface GallerySectionProps {
  items: GalleryItem[];
  institution: Institution;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items, institution }) => {
  const [activeTab, setActiveTab] = useState<'photo' | 'video'>('photo');

  if (!items || items.length === 0) return null;

  const filtered = items.filter(i => i.type === activeTab);
  const largeCards = filtered.slice(0, 2);
  const smallCards = filtered.slice(2, 6);

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5 md:p-6 space-y-4">
      {/* Header with Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Image className="w-4 h-4 text-[#0a5c9e]" />
            <span>মিডিয়া গ্যালারি (Gallery)</span>
          </h3>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab('photo')}
              className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'photo'
                  ? 'bg-white text-[#0a5c9e] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Image className="w-3.5 h-3.5" />
              <span>স্থিরচিত্র</span>
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'video'
                  ? 'bg-white text-[#0a5c9e] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>ভিডিও</span>
            </button>
          </div>
        </div>

        <Link
          to={`/${institution.slug}/gallery`}
          className="text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81] flex items-center gap-1 group"
        >
          <span>সকল অ্যালবাম দেখুন</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Grid: 2 Large Cards + 4 Small Cards */}
      <div className="space-y-4">
        {/* Large Cards Row */}
        {largeCards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {largeCards.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-lg overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-100"
              >
                <img
                  src={item.url}
                  alt={item.alt_text}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />

                {item.type === 'video' && item.video_url && (
                  <a
                    href={item.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 ml-0.5 fill-white" />
                    </div>
                  </a>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 text-white">
                  <p className="text-sm font-semibold leading-snug line-clamp-2">
                    {item.caption_bn}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    {formatDateBn(item.date, institution.digit_style || 'bn')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Small Cards Row */}
        {smallCards.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {smallCards.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-lg overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100"
              >
                <img
                  src={item.url}
                  alt={item.alt_text}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />

                {item.type === 'video' && item.video_url && (
                  <a
                    href={item.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 flex items-center justify-center bg-black/30"
                  >
                    <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 ml-0.5 fill-white" />
                    </div>
                  </a>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-black/75 p-2 text-white text-[11px] line-clamp-1">
                  {item.caption_bn}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
