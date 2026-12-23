import React, { useState, useEffect } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getGallery } from '../../lib/data-service';
import { GalleryItem } from '../../types';
import { formatDateBn } from '../../lib/format';
import { Image, Video, Play, X, ExternalLink } from 'lucide-react';

export const GalleryPage: React.FC = () => {
  const { institution, t } = useInstitution();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (institution?.id) {
      setLoading(true);
      getGallery(institution.id)
        .then(data => {
          setItems(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id]);

  if (!institution) return null;

  const filtered = items.filter(i => activeFilter === 'all' || i.type === activeFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
              <Image className="w-4 h-4" />
              <span>স্মৃতি ও কার্যক্রম অ্যালবাম</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {t.gallery.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              ক্যাম্পাস জীবন, সহশিক্ষা কার্যক্রম ও ক্রীড়া প্রতিযোগিতার স্থিরচিত্র এবং ভিডিও সংগ্রহ।
            </p>
          </div>

          {/* Filter Segmented Controls */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs self-start sm:self-auto">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeFilter === 'all'
                  ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.common.all}
            </button>
            <button
              onClick={() => setActiveFilter('photo')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeFilter === 'photo'
                  ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.gallery.photos}
            </button>
            <button
              onClick={() => setActiveFilter('video')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeFilter === 'video'
                  ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.gallery.videos}
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-500">
          গ্যালারি লোড হচ্ছে...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center text-slate-400 text-sm border border-slate-200">
          এই অ্যালবামে কোনো ছবি বা ভিডিও পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden flex flex-col group cursor-pointer hover:border-sky-300 transition-all"
              onClick={() => {
                if (item.type === 'video' && item.video_url) {
                  window.open(item.video_url, '_blank', 'noopener,noreferrer');
                } else {
                  setLightboxItem(item);
                }
              }}
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                <img
                  src={item.url}
                  alt={item.alt_text}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />

                {item.type === 'video' && (
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center group-hover:bg-black/35 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md">
                      <Play className="w-4 h-4 ml-0.5 fill-white" />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between">
                <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug group-hover:text-[#0a5c9e]">
                  {item.caption_bn}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
                  <span>{formatDateBn(item.date, institution.digit_style || 'bn')}</span>
                  {item.type === 'video' ? (
                    <span className="text-rose-600 font-semibold flex items-center gap-1">
                      ভিডিও <ExternalLink className="w-3 h-3" />
                    </span>
                  ) : (
                    <span className="text-[#0a5c9e] font-medium">স্থিরচিত্র</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 z-10 text-white/80 hover:text-white bg-black/50 p-2 rounded-full transition-colors"
              aria-label="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[75vh] flex items-center justify-center bg-black">
              <img
                src={lightboxItem.url}
                alt={lightboxItem.alt_text}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>

            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{lightboxItem.caption_bn}</p>
                {lightboxItem.caption_en && (
                  <p className="text-xs text-slate-400">{lightboxItem.caption_en}</p>
                )}
              </div>
              <span className="text-xs text-slate-400">
                {formatDateBn(lightboxItem.date, institution.digit_style || 'bn')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
