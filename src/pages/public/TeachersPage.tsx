import React, { useState, useEffect } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getTeachers } from '../../lib/data-service';
import { Teacher } from '../../types';
import { Users, Phone, Mail, Award, Filter } from 'lucide-react';

export const TeachersPage: React.FC = () => {
  const { institution, t } = useInstitution();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<string>('all');

  useEffect(() => {
    if (institution?.id) {
      setLoading(true);
      getTeachers(institution.id)
        .then(data => {
          setTeachers(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id]);

  if (!institution) return null;

  // Extract unique departments
  const departments = ['all', ...Array.from(new Set(teachers.map(t => t.department).filter(Boolean)))];

  const filteredTeachers = teachers.filter(tch =>
    selectedDept === 'all' || tch.department === selectedDept
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
              <Users className="w-4 h-4" />
              <span>শিক্ষক পরিষদ</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {t.teachers.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              আমাদের দক্ষ, অভিজ্ঞ ও নিবেদিতপ্রাণ সম্মানিত শিক্ষকমণ্ডলী ও কর্মকর্তা কর্মচারীবৃন্দ।
            </p>
          </div>

          {/* Department filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
            >
              <option value="all">সকল বিভাগ (All)</option>
              {departments.filter(d => d !== 'all').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Teachers Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-500">
          তথ্য লোড হচ্ছে...
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-slate-400 text-sm border border-slate-200">
          কোনো শিক্ষক বা কর্মচারীর তথ্য পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredTeachers.map((teacher) => (
            <div
              key={teacher.id}
              className={`bg-white rounded-xl shadow-xs border overflow-hidden p-5 flex flex-col items-center text-center transition-all hover:border-sky-300 ${
                teacher.is_leader ? 'border-sky-200 bg-sky-50/20' : 'border-slate-200'
              }`}
            >
              {/* Leader Badge */}
              {teacher.is_leader && (
                <div className="w-full text-right mb-2">
                  <span className="text-[10px] font-bold bg-[#0a5c9e] text-white px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    প্রতিষ্ঠান প্রধান
                  </span>
                </div>
              )}

              {/* Photo */}
              <div className="relative mb-3">
                <img
                  src={teacher.photo_url || '/demo/avatar-placeholder.svg'}
                  alt={teacher.name_bn}
                  className="w-24 h-24 rounded-full object-cover border-2 border-slate-200 shadow-xs"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Info */}
              <h3 className="font-bold text-slate-900 text-sm leading-snug">
                {teacher.name_bn}
              </h3>
              {teacher.name_en && (
                <p className="text-[11px] text-slate-400 font-medium">
                  {teacher.name_en}
                </p>
              )}

              <p className="text-xs font-semibold text-[#0a5c9e] mt-1">
                {teacher.designation}
              </p>

              <div className="mt-2 text-xs text-slate-500 space-y-0.5">
                <p>{teacher.department}</p>
                {teacher.subject && (
                  <p className="text-slate-400 text-[11px]">বিষয়: {teacher.subject}</p>
                )}
              </div>

              {/* Contact info: Only show phone if show_phone is enabled */}
              <div className="mt-4 pt-3 border-t border-slate-100 w-full text-xs text-slate-600 space-y-1">
                {teacher.show_phone && teacher.phone ? (
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-700">
                    <Phone className="w-3 h-3 text-[#0a5c9e]" />
                    <a href={`tel:${teacher.phone}`} className="hover:text-[#0a5c9e]">
                      {teacher.phone}
                    </a>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400">
                    যোগাযোগের জন্য অফিসে অনুরোধ করুন
                  </div>
                )}

                {teacher.email && (
                  <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500 truncate">
                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{teacher.email}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
