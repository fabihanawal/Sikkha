import React, { useState, useEffect } from 'react';
import { Slider } from '../../../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSectionProps {
  sliders: Slider[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ sliders }) => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (sliders.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % sliders.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [sliders.length, isPaused]);

  if (!sliders || sliders.length === 0) return null;

  const prevSlide = () => {
    setCurrent(prev => (prev === 0 ? sliders.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent(prev => (prev + 1) % sliders.length);
  };

  const activeSlider = sliders[current];

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl bg-slate-900 shadow-md group aspect-[16/6] md:aspect-[16/5] max-h-[460px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="প্রতিষ্ঠান ব্যানার স্লাইডার"
    >
      {/* Slide Image */}
      <img
        src={activeSlider.image_url}
        alt={activeSlider.title_bn}
        className="w-full h-full object-cover transition-transform duration-700 ease-out"
        loading="lazy"
        referrerPolicy="no-referrer"
      />

      {/* Scrim Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex items-end p-6 md:p-10">
        <div className="max-w-3xl text-white space-y-2">
          <h2 className="text-xl md:text-3xl font-bold tracking-tight text-white drop-shadow-sm leading-snug">
            {activeSlider.title_bn}
          </h2>
          {activeSlider.title_en && (
            <p className="text-xs md:text-sm text-sky-200 font-medium hidden sm:block">
              {activeSlider.title_en}
            </p>
          )}
        </div>
      </div>

      {/* Navigation Arrows */}
      {sliders.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-xs opacity-80 hover:opacity-100 transition-all focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="পূর্ববর্তী স্লাইড"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-xs opacity-80 hover:opacity-100 transition-all focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="পরবর্তী স্লাইড"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-3 right-4 flex items-center gap-1.5 z-10">
            {sliders.map((s, idx) => (
              <button
                key={s.id || idx}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all ${
                  current === idx ? 'w-6 bg-sky-400' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`স্লাইড ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
