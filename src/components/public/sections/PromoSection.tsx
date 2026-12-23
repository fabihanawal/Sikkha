import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PromoItem, Institution } from '../../../types';
import { Trophy, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface PromoSectionProps {
  promos: PromoItem[];
  institution: Institution;
}

export const PromoSection: React.FC<PromoSectionProps> = ({ promos, institution }) => {
  const [current, setCurrent] = useState(0);

  if (!promos || promos.length === 0) return null;

  const prev = () => setCurrent(p => (p === 0 ? promos.length - 1 : p - 1));
  const next = () => setCurrent(p => (p + 1) % promos.length);

  const active = promos[current];
  const buttonTo = active.button_url.startsWith('/')
    ? `/${institution.slug}${active.button_url}`
    : `/${institution.slug}/${active.button_url}`;

  return (
    <div className="bg-gradient-to-r from-sky-900 to-[#0a5c9e] rounded-xl text-white shadow-md overflow-hidden p-6 md:p-8 relative">
      <div className="flex items-center gap-2 text-sky-200 text-xs font-semibold mb-3">
        <Trophy className="w-4 h-4 text-amber-400" />
        <span>আমাদের অর্জন ও অনন্য সাফল্য (Achievements)</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-3">
          <h3 className="text-xl md:text-2xl font-bold leading-snug drop-shadow-xs">
            {active.title_bn}
          </h3>
          <p className="text-xs md:text-sm text-sky-100/90 leading-relaxed max-w-xl">
            {active.text_bn}
          </p>

          <div className="pt-2">
            <Link
              to={buttonTo}
              className="inline-flex items-center gap-2 bg-white text-[#0a5c9e] hover:bg-sky-50 font-semibold text-xs px-4 py-2 rounded-lg shadow-sm transition-all group"
            >
              <span>{active.button_label_bn}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right Image */}
        <div className="md:col-span-5 relative">
          <div className="aspect-[4/3] rounded-lg overflow-hidden border-2 border-white/20 shadow-lg">
            <img
              src={active.image_url}
              alt={active.title_bn}
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      {promos.length > 1 && (
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            {promos.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrent(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  current === idx ? 'w-5 bg-white' : 'w-2 bg-white/40'
                }`}
                aria-label={`অর্জন স্লাইড ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              className="p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="পূর্ববর্তী"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              className="p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="পরবর্তী"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
