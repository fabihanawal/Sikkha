import React from 'react';
import { EmergencyNumber } from '../../../types';
import { PhoneCall, AlertCircle } from 'lucide-react';

interface EmergencySectionProps {
  numbers: EmergencyNumber[];
}

export const EmergencySection: React.FC<EmergencySectionProps> = ({ numbers }) => {
  if (!numbers || numbers.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-rose-600" />
          <span>গুরুত্বপূর্ণ ও জরুরি নম্বর (Emergency Contacts)</span>
        </h3>
        <span className="text-xs text-slate-400 font-medium">২৪/৭ সেবা</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {numbers.map((item) => {
          const isDanger = item.tone === 'danger';

          return (
            <a
              key={item.id}
              href={`tel:${item.number.replace(/[^0-9+]/g, '')}`}
              className={`p-3 rounded-lg border text-center transition-all hover:scale-102 flex flex-col justify-between ${
                isDanger
                  ? 'bg-rose-50/70 border-rose-200 text-rose-900 hover:bg-rose-100'
                  : 'bg-sky-50/70 border-sky-200 text-sky-900 hover:bg-sky-100'
              }`}
            >
              <div className="text-[11px] font-medium leading-tight line-clamp-2 mb-1.5 opacity-90">
                {item.label_bn}
              </div>
              <div className={`font-mono font-bold text-base ${isDanger ? 'text-rose-700' : 'text-[#0a5c9e]'}`}>
                {item.number}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};
