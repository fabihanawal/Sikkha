import React from 'react';
import { Link } from 'react-router-dom';
import { ServiceGroup, Institution } from '../../../types';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  ChevronRight,
  Layers
} from 'lucide-react';

interface ServicesSectionProps {
  groups: ServiceGroup[];
  institution: Institution;
}

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  GraduationCap,
  BookOpen,
  Award,
  Users,
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({ groups, institution }) => {
  if (!groups || groups.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <Layers className="w-5 h-5 text-[#0a5c9e]" />
        <h3 className="text-lg font-bold text-slate-900">
          দ্রুত সেবা ও একাডেমিক লিংক (Quick Services)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {groups.map((group) => {
          const Icon = iconMap[group.icon] || BookOpen;

          return (
            <div
              key={group.id}
              className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden flex flex-col hover:border-sky-300 transition-all"
            >
              {/* Blue Header Bar */}
              <div className="bg-[#0a5c9e] text-white p-3.5 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-sky-200" />
                </div>
                <h4 className="font-semibold text-sm leading-tight">
                  {group.title_bn}
                </h4>
              </div>

              {/* Items List */}
              <ul className="divide-y divide-slate-100 p-2 flex-1">
                {group.items.map((item, idx) => {
                  const to = item.url.startsWith('/') ? `/${institution.slug}${item.url}` : `/${institution.slug}/${item.url}`;
                  return (
                    <li key={idx}>
                      <Link
                        to={to}
                        className="p-2.5 hover:bg-sky-50/60 rounded-md transition-colors flex items-center justify-between group text-xs text-slate-700 hover:text-[#0a5c9e] font-medium"
                      >
                        <span>{item.label_bn}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0a5c9e] group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
