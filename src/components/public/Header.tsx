import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { InstitutionLogo } from '../common/InstitutionLogo';
import { Search } from 'lucide-react';

export const Header: React.FC = () => {
  const { institution, lang, t } = useInstitution();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  if (!institution) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/${institution.slug}/notices?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 py-4 px-4 md:px-6 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo and Institution Title */}
        <Link
          to={`/${institution.slug}`}
          className="flex items-center gap-3.5 group text-left self-start md:self-auto"
        >
          <InstitutionLogo
            name={institution.name_bn}
            logoUrl={institution.logo_url}
            size="lg"
            className="group-hover:scale-105 transition-transform"
          />
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0a5c9e] group-hover:text-[#084b81] transition-colors leading-tight">
              {lang === 'en' && institution.name_en ? institution.name_en : institution.name_bn}
            </h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium">
              {lang === 'en' ? institution.name_bn : (institution.name_en || '')}
              {institution.eiin ? ` · EIIN: ${institution.eiin}` : ''}
              {institution.district ? ` · ${institution.district}` : ''}
            </p>
          </div>
        </Link>

        {/* Global Search Box (Searches notices and pages) */}
        <form
          onSubmit={handleSearch}
          className="relative w-full md:w-72 lg:w-80"
          role="search"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.common.search}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] transition-all placeholder:text-slate-400"
            aria-label="নোটিশ ও তথ্য অনুসন্ধান"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <button
            type="submit"
            className="sr-only"
          >
            {t.common.search}
          </button>
        </form>
      </div>
    </div>
  );
};
