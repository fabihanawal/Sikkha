import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getNotices } from '../../lib/data-service';
import { Notice, NoticeCategory } from '../../types';
import { formatDateNumeric, isRecent } from '../../lib/format';
import { Bell, FileText, Download, Search, Filter } from 'lucide-react';

export const NoticesPage: React.FC = () => {
  const { institution, t } = useInstitution();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';
  const queryParam = searchParams.get('q') || '';

  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    if (institution?.id) {
      setLoading(true);
      getNotices(institution.id, 'all', true)
        .then(data => {
          setNotices(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id]);

  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  if (!institution) return null;

  const digitStyle = institution.digit_style || 'bn';

  // Filter notices by category & search term
  const filtered = notices.filter(n => {
    const matchesCategory = categoryParam === 'all' || n.category === categoryParam;
    const matchesQuery = !searchTerm.trim() ||
      n.title_bn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (n.title_en && n.title_en.toLowerCase().includes(searchTerm.toLowerCase())) ||
      n.body.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginatedNotices = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const categories: Array<{ id: string; label: string }> = [
    { id: 'all', label: t.noticeTabs.all },
    { id: 'admission', label: t.noticeTabs.admission },
    { id: 'exam', label: t.noticeTabs.exam },
    { id: 'results', label: t.noticeTabs.results },
    { id: 'vacation', label: t.noticeTabs.vacation },
    { id: 'notices', label: t.noticeTabs.notices },
  ];

  const handleCategoryChange = (cat: string) => {
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (searchTerm.trim()) {
      newParams.set('q', searchTerm.trim());
    } else {
      newParams.delete('q');
    }
    setSearchParams(newParams);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
              <Bell className="w-4 h-4" />
              <span>বিজ্ঞপ্তি আর্কাইভ</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              সকল নোটিশ ও আদেশমালা (Notices)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              প্রতিষ্ঠানের পরীক্ষা, ভর্তি, ছুটি এবং সাধারণ নোটিশসমূহের পূর্ণাঙ্গ তালিকা।
            </p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="নোটিশ খুঁজুন..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </form>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-4 mt-4 border-t border-slate-100">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => handleCategoryChange(c.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                categoryParam === c.id
                  ? 'bg-[#0a5c9e] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notices List Table/Card */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-500">
            নোটিশ লোড হচ্ছে...
          </div>
        ) : paginatedNotices.length === 0 ? (
          <div className="p-16 text-center text-slate-400 text-sm">
            কোনো নোটিশ পাওয়া যায়নি।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paginatedNotices.map((notice) => {
              const recent = isRecent(notice.publishedAt, 3);
              const formattedDate = formatDateNumeric(notice.publishedAt, digitStyle);

              return (
                <div
                  key={notice.id}
                  className="p-4 md:p-5 hover:bg-sky-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="mt-1 shrink-0 text-[#0a5c9e]">
                      <FileText className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/${institution.slug}/notice/${notice.id}`}
                        className="text-sm md:text-base font-semibold text-slate-800 group-hover:text-[#0a5c9e] leading-snug line-clamp-2"
                      >
                        {notice.pinned && (
                          <span className="text-xs font-bold text-amber-600 mr-1.5">
                            [পিন করা]
                          </span>
                        )}
                        {notice.title_bn}
                      </Link>

                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="font-mono text-slate-400">{formattedDate}</span>
                        {recent && (
                          <span className="bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded animate-pulse">
                            {t.common.newBadge}
                          </span>
                        )}
                        <span className="text-slate-400">বিভাগ: {notice.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {notice.attachment_name && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
                        <Download className="w-3 h-3 text-sky-600" />
                        সংযুক্তি
                      </span>
                    )}
                    <Link
                      to={`/${institution.slug}/notice/${notice.id}`}
                      className="text-xs font-semibold text-[#0a5c9e] hover:bg-sky-100/60 px-3 py-1.5 rounded-md transition-colors"
                    >
                      {t.common.readMore}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              পৃষ্ঠা {currentPage} / {totalPages} (মোট {filtered.length} টি নোটিশ)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-3 py-1 border rounded hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                পূর্ববর্তী
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-3 py-1 border rounded hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                পরবর্তী
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
