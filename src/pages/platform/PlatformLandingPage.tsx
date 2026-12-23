import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllInstitutions } from '../../lib/data-service';
import { Institution, InstitutionType } from '../../types';
import { INSTITUTION_TYPES } from '../../data/education-boards';
import {
  BD_DIVISIONS,
  getAllDistricts,
  getDistrictsByDivision,
  getUpazilasByDistrict,
  findUpazila,
  getDivisionNameBn,
  getDistrictNameBn,
  useGeoUnions
} from '../../lib/geo';
import { InstitutionLogo } from '../../components/common/InstitutionLogo';
import {
  GraduationCap,
  Search,
  MapPin,
  Building,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const PlatformLandingPage: React.FC = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedUpazila, setSelectedUpazila] = useState<string>('all');
  const [selectedUnion, setSelectedUnion] = useState<string>('all');

  useEffect(() => {
    getAllInstitutions(true)
      .then(data => {
        setInstitutions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const districts = selectedDivision === 'all'
    ? getAllDistricts()
    : getDistrictsByDivision(selectedDivision);
  const upazilas = selectedDistrict === 'all'
    ? []
    : getUpazilasByDistrict(selectedDistrict, selectedDivision === 'all' ? undefined : selectedDivision);
  const activeUpazilaObj = selectedUpazila === 'all'
    ? undefined
    : findUpazila(selectedUpazila, selectedDistrict === 'all' ? undefined : selectedDistrict, selectedDivision === 'all' ? undefined : selectedDivision);
  const { unions, loading: loadingUnions } = useGeoUnions(activeUpazilaObj?.id);

  const filtered = institutions.filter(inst => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch = !q ||
      inst.name_bn.toLowerCase().includes(q) ||
      (inst.name_en && inst.name_en.toLowerCase().includes(q)) ||
      (inst.address && inst.address.toLowerCase().includes(q)) ||
      (inst.upazila && inst.upazila.toLowerCase().includes(q)) ||
      (inst.union && inst.union.toLowerCase().includes(q)) ||
      inst.slug.toLowerCase().includes(q);

    const matchesType = selectedType === 'all' || inst.type === selectedType;
    const matchesDivision = selectedDivision === 'all' || inst.division.toLowerCase() === selectedDivision.toLowerCase();
    const matchesDistrict = selectedDistrict === 'all' || inst.district.toLowerCase() === selectedDistrict.toLowerCase();
    const matchesUpazila = selectedUpazila === 'all' ||
      (inst.upazila && (
        inst.upazila.trim() === activeUpazilaObj?.name_bn ||
        inst.upazila.trim().toLowerCase() === activeUpazilaObj?.name_en.toLowerCase() ||
        inst.upazila.trim() === selectedUpazila
      ));
    const matchesUnion = selectedUnion === 'all' ||
      (inst.union && inst.union.trim() === selectedUnion.trim());

    return matchesSearch && matchesType && matchesDivision && matchesDistrict && Boolean(matchesUpazila) && Boolean(matchesUnion);
  });

  const activeFilterSummary = [
    selectedType !== 'all' ? (INSTITUTION_TYPES.find(t => t.id === selectedType)?.name_bn || selectedType) : 'সকল ধরন',
    selectedDivision !== 'all' ? getDivisionNameBn(selectedDivision) : 'সমগ্র বাংলাদেশ',
    selectedDistrict !== 'all' ? getDistrictNameBn(selectedDistrict, selectedDivision === 'all' ? undefined : selectedDivision) : null,
    activeUpazilaObj ? activeUpazilaObj.name_bn : null,
    selectedUnion !== 'all' ? selectedUnion : null
  ].filter(Boolean).join(' · ');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Platform Topbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0a5c9e] text-white flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-[#0a5c9e] tracking-tight block leading-tight">
                শিক্ষাসেতু (ShikkhaSetu)
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                মাল্টি-টেন্যান্ট স্কুল ও কলেজ ওয়েব প্ল্যাটফর্ম
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/super"
              className="text-xs font-semibold text-slate-700 hover:text-[#0a5c9e] bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#0a5c9e]" />
              <span>সুপার অ্যাডমিন কনসোল</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#0a5c9e] to-[#074577] text-white py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-sky-200 backdrop-blur-xs">
            <Building className="w-3.5 h-3.5" />
            বাংলাদেশ শিক্ষা প্ল্যাটফর্ম ডিরেক্টরি (৬৪ জেলা · ৪৯৭ উপজেলা · ৪,৫৪১ ইউনিয়ন)
          </span>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            বাংলাদেশের সকল স্কুল ও কলেজের আধুনিক ওয়েব পোর্টাল
          </h1>

          <p className="text-sm md:text-base text-sky-100/90 max-w-2xl mx-auto leading-relaxed">
            একই প্ল্যাটফর্মে প্রতিটি শিক্ষা প্রতিষ্ঠানের স্বতন্ত্র ডিজিটাল পরিচয়, সার্বক্ষণিক নোটিশ বোর্ড, অনলাইন ভর্তি ও প্রশাসনিক নিয়ন্ত্রণ ব্যবস্থা।
          </p>

          {/* Quick Search & Cascading Geo Filters inside Hero */}
          <div className="bg-white p-3 md:p-4 rounded-xl shadow-xl max-w-4xl mx-auto text-slate-800 text-xs mt-6 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="প্রতিষ্ঠানের নাম, ঠিকানা, উপজেলা বা ইউনিয়ন দিয়ে খুঁজুন..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>

              <div className="md:col-span-4">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] text-slate-700"
                >
                  <option value="all">সকল ধরন (All Types)</option>
                  {INSTITUTION_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.name_bn}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <select
                value={selectedDivision}
                onChange={(e) => {
                  setSelectedDivision(e.target.value);
                  setSelectedDistrict('all');
                  setSelectedUpazila('all');
                  setSelectedUnion('all');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] text-slate-700"
              >
                <option value="all">সকল বিভাগ</option>
                {BD_DIVISIONS.map(d => (
                  <option key={d.id} value={d.id}>{d.name_bn}</option>
                ))}
              </select>

              <select
                value={selectedDistrict}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  setSelectedUpazila('all');
                  setSelectedUnion('all');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] text-slate-700"
              >
                <option value="all">সকল জেলা</option>
                {districts.map(d => (
                  <option key={d.id} value={d.id}>{d.name_bn}</option>
                ))}
              </select>

              <select
                value={selectedUpazila}
                onChange={(e) => {
                  setSelectedUpazila(e.target.value);
                  setSelectedUnion('all');
                }}
                disabled={selectedDistrict === 'all'}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] text-slate-700 disabled:opacity-60"
              >
                <option value="all">সকল উপজেলা</option>
                {upazilas.map(u => (
                  <option key={u.id} value={u.name_bn}>{u.name_bn}</option>
                ))}
              </select>

              <select
                value={selectedUnion}
                onChange={(e) => setSelectedUnion(e.target.value)}
                disabled={selectedUpazila === 'all' || loadingUnions || unions.length === 0}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e] text-slate-700 disabled:opacity-60"
              >
                <option value="all">
                  {loadingUnions ? 'ইউনিয়ন লোড হচ্ছে...' : 'সকল ইউনিয়ন'}
                </option>
                {unions.map(u => (
                  <option key={u.id} value={u.name_bn}>{u.name_bn}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory Listing */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              নিবন্ধিত শিক্ষা প্রতিষ্ঠানসমূহ ({filtered.length})
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="text-slate-400">ফিল্টার:</span>
            <span className="font-semibold text-[#0a5c9e]">
              {activeFilterSummary}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-xs text-slate-500">
            প্রতিষ্ঠান তালিকা লোড হচ্ছে...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 text-slate-500 space-y-2">
            <p className="font-semibold text-base text-slate-800">কোনো প্রতিষ্ঠান পাওয়া যায়নি</p>
            <p className="text-xs">আপনার ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((inst) => {
              const typeLabel = INSTITUTION_TYPES.find(t => t.id === inst.type)?.name_bn || inst.type;

              return (
                <div
                  key={inst.id}
                  className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 flex flex-col justify-between hover:border-sky-400 hover:shadow-md transition-all group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <InstitutionLogo
                        name={inst.name_bn}
                        logoUrl={inst.logo_url}
                        size="md"
                        className="group-hover:scale-105 transition-transform"
                      />
                      <span className="text-[11px] font-semibold bg-sky-50 text-[#0a5c9e] px-2.5 py-0.5 rounded-full border border-sky-100">
                        {typeLabel}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#0a5c9e] transition-colors leading-snug">
                        {inst.name_bn}
                      </h3>
                      {inst.name_en && (
                        <p className="text-xs text-slate-500 font-medium">
                          {inst.name_en}
                        </p>
                      )}
                    </div>

                    <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{inst.address || `${inst.district}, ${inst.division}`}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-500">
                        <span>ইআইআইএন: <strong className="font-mono text-slate-700">{inst.eiin || 'N/A'}</strong></span>
                        <span>·</span>
                        <span>বোর্ড: <strong className="text-slate-700">{inst.board}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">
                      /{inst.slug}
                    </span>
                    <Link
                      to={`/${inst.slug}`}
                      className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors group-hover:translate-x-0.5"
                    >
                      <span>ওয়েবসাইট প্রবেশ করুন</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 md:px-6 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} ShikkhaSetu Platform. All rights reserved.</span>
          <span className="text-slate-400">Portable multi-tenant educational portal system</span>
        </div>
      </footer>
    </div>
  );
};
