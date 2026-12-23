import React, { useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { Eye, Sun, Type, Globe, X } from 'lucide-react';

export const AccessibilityWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { lang, setLang, fontSize, setFontSize, highContrast, toggleHighContrast, t } = useInstitution();

  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40">
      {/* Floating trigger handle */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#0a5c9e] text-white p-2.5 rounded-l-lg shadow-lg hover:bg-[#084b81] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all flex items-center justify-center"
          title="অ্যাক্সেসিবিলিটি সেটিংস"
          aria-label="অ্যাক্সেসিবিলিটি টুলস খুলুন"
        >
          <Eye className="w-5 h-5" />
        </button>
      )}

      {/* Expanded panel */}
      {isOpen && (
        <div className="bg-white rounded-l-xl shadow-2xl border-l border-y border-slate-200 p-4 w-64 text-slate-800 animate-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
            <span className="font-bold text-sm text-[#0a5c9e] flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              {t.common.accessibility}
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Font size */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                {t.common.fontSize}
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setFontSize('sm')}
                  className={`py-1 rounded font-medium transition-all ${fontSize === 'sm' ? 'bg-white text-[#0a5c9e] shadow-xs' : 'text-slate-600'}`}
                >
                  ছোট
                </button>
                <button
                  onClick={() => setFontSize('md')}
                  className={`py-1 rounded font-medium transition-all ${fontSize === 'md' ? 'bg-white text-[#0a5c9e] shadow-xs' : 'text-slate-600'}`}
                >
                  স্বাভাবিক
                </button>
                <button
                  onClick={() => setFontSize('lg')}
                  className={`py-1 rounded font-medium transition-all ${fontSize === 'lg' ? 'bg-white text-[#0a5c9e] shadow-xs' : 'text-slate-600'}`}
                >
                  বড়
                </button>
              </div>
            </div>

            {/* High contrast */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                {t.common.contrastToggle}
              </label>
              <button
                onClick={toggleHighContrast}
                className={`w-full py-1.5 px-3 rounded-lg flex items-center justify-center gap-2 border transition-all ${
                  highContrast
                    ? 'bg-amber-400 text-slate-950 border-amber-500 font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{highContrast ? 'হাই কন্ট্রাস্ট চালু' : 'সাধারণ মোড'}</span>
              </button>
            </div>

            {/* Language */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                {t.common.language}
              </label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setLang('bn')}
                  className={`py-1 rounded font-medium transition-all ${lang === 'bn' ? 'bg-white text-[#0a5c9e] shadow-xs' : 'text-slate-600'}`}
                >
                  বাংলা
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`py-1 rounded font-medium transition-all ${lang === 'en' ? 'bg-white text-[#0a5c9e] shadow-xs' : 'text-slate-600'}`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
