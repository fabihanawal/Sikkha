import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { useAuth } from '../../context/AuthContext';
import {
  toBnDigits,
  formatDateBn,
  toBanglaSan,
  getBengaliDayOfWeek
} from '../../lib/format';
import { Calendar, User, Eye, Sun } from 'lucide-react';

export const TopBar: React.FC = () => {
  const { institution, lang, setLang, fontSize, setFontSize, highContrast, toggleHighContrast, t } = useInstitution();
  const { user, demoUser } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const digitStyle = institution?.digit_style || 'bn';
  const gregorianBn = formatDateBn(currentDate, digitStyle);
  const dayNameBn = getBengaliDayOfWeek(currentDate);
  const banglaSan = toBanglaSan(currentDate);

  const activeEmail = user?.email || demoUser?.email;

  return (
    <div className="bg-[#074577] text-white/95 text-xs border-b border-sky-900/40 select-none py-1.5 px-3 md:px-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-1">
        {/* Bengali Date & Bangla San */}
        <div className="flex items-center gap-2 text-white/90 font-medium">
          <Calendar className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <span>
            {dayNameBn}, {gregorianBn}
          </span>
          <span className="text-white/40 hidden sm:inline" aria-hidden="true">|</span>
          <span className="text-sky-200 hidden sm:inline">
            {banglaSan}
          </span>
        </div>

        {/* Accessibility & Controls */}
        <div className="flex items-center gap-3">
          {/* Font Size Scaling A- / A / A+ */}
          <div className="flex items-center bg-sky-950/60 rounded px-1.5 py-0.5 border border-sky-700/40" title="ফন্ট সাইজ পরিবর্তন">
            <button
              onClick={() => setFontSize('sm')}
              className={`px-1 hover:text-white transition-colors ${fontSize === 'sm' ? 'text-sky-300 font-bold' : 'text-white/70'}`}
              aria-label="ছোট ফন্ট (A-)"
            >
              A-
            </button>
            <span className="text-white/30 text-[10px]">·</span>
            <button
              onClick={() => setFontSize('md')}
              className={`px-1 hover:text-white transition-colors ${fontSize === 'md' ? 'text-sky-300 font-bold' : 'text-white/70'}`}
              aria-label="স্বাভাবিক ফন্ট (A)"
            >
              A
            </button>
            <span className="text-white/30 text-[10px]">·</span>
            <button
              onClick={() => setFontSize('lg')}
              className={`px-1 hover:text-white transition-colors ${fontSize === 'lg' ? 'text-sky-300 font-bold' : 'text-white/70'}`}
              aria-label="বড় ফন্ট (A+)"
            >
              A+
            </button>
          </div>

          {/* High Contrast Toggle */}
          <button
            onClick={toggleHighContrast}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors ${highContrast ? 'bg-amber-400 text-slate-950 font-semibold' : 'text-white/80 hover:text-white hover:bg-sky-900/50'}`}
            title="উচ্চ বৈসাদৃশ্য মোড চালু বা বন্ধ করুন"
            aria-label="হাই কন্ট্রাস্ট টগল"
          >
            <Sun className="w-3 h-3" />
            <span className="hidden sm:inline">{t.common.contrastToggle}</span>
          </button>

          {/* Language Toggle BN / EN */}
          <div className="flex items-center bg-sky-950/60 rounded p-0.5 border border-sky-700/40">
            <button
              onClick={() => setLang('bn')}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-all ${lang === 'bn' ? 'bg-sky-500 text-white' : 'text-white/70 hover:text-white'}`}
            >
              বাং
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-all ${lang === 'en' ? 'bg-sky-500 text-white' : 'text-white/70 hover:text-white'}`}
            >
              EN
            </button>
          </div>

          <span className="text-white/30 hidden md:inline">|</span>

          {/* Admin Login Link */}
          {institution && (
            <Link
              to={`/admin/${institution.slug}`}
              className="flex items-center gap-1 text-sky-200 hover:text-white transition-colors font-medium bg-sky-900/60 hover:bg-sky-800/80 px-2 py-0.5 rounded"
            >
              <User className="w-3 h-3" />
              <span>{activeEmail ? t.nav.adminPanel : t.nav.adminLogin}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
