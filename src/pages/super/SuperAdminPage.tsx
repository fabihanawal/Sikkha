import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { useAuth, BOOTSTRAPPED_SUPER_ADMIN } from '../../context/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import {
  getAllInstitutions,
  createInstitution,
  updateInstitutionSettings,
  seedDemoDataToFirestore
} from '../../lib/data-service';
import {
  Institution,
  InstitutionModules,
  InstitutionPlan,
  InstitutionStatus,
  InstitutionType
} from '../../types';
import { EDUCATION_BOARDS, INSTITUTION_TYPES } from '../../data/education-boards';
import geoBd from '../../data/geo-bd.json';
import { InstitutionLogo } from '../../components/common/InstitutionLogo';
import {
  ShieldCheck,
  Plus,
  Search,
  ExternalLink,
  Settings,
  X,
  ArrowLeft,
  Save,
  Database,
  LogOut,
  Lock
} from 'lucide-react';

export const SuperAdminPage: React.FC = () => {
  const { showToast } = useInstitution();
  const { user, loading: authLoading, isPlatformAdmin, signInWithGoogle, signOut } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [moduleModal, setModuleModal] = useState<Institution | null>(null);

  // Create form state
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [type, setType] = useState<InstitutionType>('school');
  const [board, setBoard] = useState('rajshahi');
  const [eiin, setEiin] = useState('');
  const [division, setDivision] = useState('rajshahi');
  const [district, setDistrict] = useState('naogaon');
  const [principalEmail, setPrincipalEmail] = useState('');
  const [creating, setCreating] = useState(false);

  const canAccess = !isFirebaseConfigured || (Boolean(user) && isPlatformAdmin);

  const load = () => {
    if (isFirebaseConfigured && !canAccess) return;
    setLoadingList(true);
    getAllInstitutions()
      .then(setInstitutions)
      .catch(err => {
        console.error('Failed to load institutions:', err);
        showToast('প্রতিষ্ঠানের তালিকা লোড করতে সমস্যা হয়েছে', 'error');
      })
      .finally(() => setLoadingList(false));
  };

  useEffect(() => {
    if (canAccess) {
      load();
    }
  }, [canAccess]);

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      await seedDemoDataToFirestore();
      showToast('নমুনা প্রতিষ্ঠান ও ডেটা সফলভাবে ফায়ারবেসে যুক্ত হয়েছে', 'success');
      load();
    } catch (err) {
      console.error('Seed failed:', err);
      showToast(err instanceof Error ? err.message : 'নমুনা ডেটা যুক্ত করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const districts = geoBd.divisions.find(d => d.id === division)?.districts || [];

  const filtered = institutions.filter(i => {
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    const matchQ = !search.trim() ||
      i.name_bn.toLowerCase().includes(search.toLowerCase()) ||
      i.slug.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchQ;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBn.trim() || !slug.trim() || !principalEmail.trim()) return;
    setCreating(true);
    try {
      await createInstitution(
        {
          slug: slug.toLowerCase().trim(),
          name_bn: nameBn.trim(),
          name_en: nameEn.trim(),
          type,
          board,
          eiin,
          division,
          district,
          address: `${district}, ${division}`,
          phone: '01700000000',
          email: principalEmail.trim(),
          status: 'active',
          plan: 'standard',
          theme: {
            brand: '#0a5c9e',
            accent: '#1ea0e6',
            soft: '#eef6fc',
            danger: '#dc2626'
          },
          digit_style: 'bn',
          is_admission_open: true,
          modules: {
            promo: true,
            gallery: true,
            admission: true,
            results: true,
            messages: true,
            customPages: true,
            services: true
          }
        },
        principalEmail.trim()
      );
      showToast('নতুন প্রতিষ্ঠান সফলভাবে তৈরি হয়েছে', 'success');
      setShowCreate(false);
      setNameBn('');
      setNameEn('');
      setSlug('');
      setPrincipalEmail('');
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'তৈরি করতে সমস্যা হয়েছে', 'error');
    } finally {
      setCreating(false);
    }
  };

  const changeStatus = async (inst: Institution, status: InstitutionStatus) => {
    await updateInstitutionSettings(inst.id, { status });
    showToast(`${inst.name_bn} — অবস্থা পরিবর্তন: ${status}`, 'success');
    load();
  };

  const changePlan = async (inst: Institution, plan: InstitutionPlan) => {
    await updateInstitutionSettings(inst.id, { plan });
    showToast(`${inst.name_bn} — প্ল্যান পরিবর্তন: ${plan}`, 'success');
    load();
  };

  const toggleModule = async (key: keyof InstitutionModules) => {
    if (!moduleModal) return;
    const updatedModules = {
      ...moduleModal.modules,
      [key]: !moduleModal.modules[key]
    };
    await updateInstitutionSettings(moduleModal.id, { modules: updatedModules });
    setModuleModal({ ...moduleModal, modules: updatedModules });
    showToast('মডিউল সেটিংস সংরক্ষণ করা হয়েছে', 'success');
    load();
  };

  if (isFirebaseConfigured && authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-8 h-8 border-3 border-[#0a5c9e] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isFirebaseConfigured && (!user || !isPlatformAdmin)) {
    return (
      <div className="min-h-screen bg-[#eef6fc] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-md p-6 md:p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#0a5c9e] text-white flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-slate-900">সুপার অ্যাডমিন প্রবেশাধিকার</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              এই কনসোলটি শুধুমাত্র প্ল্যাটফর্ম সুপার অ্যাডমিনের (<span className="font-semibold text-slate-900">{BOOTSTRAPPED_SUPER_ADMIN}</span>) জন্য সংরক্ষিত।
            </p>
          </div>

          {user && !isPlatformAdmin && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs">
              আপনি বর্তমানে <span className="font-semibold">{user.email}</span> হিসেবে লগইন আছেন, যা সুপার অ্যাডমিন হিসেবে অনুমোদিত নয়।
            </div>
          )}

          <div className="space-y-2.5">
            {!user ? (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signInWithGoogle();
                  } catch (err) {
                    console.error(err);
                    showToast('গুগল সাইন-ইন সম্পন্ন করা যায়নি', 'error');
                  }
                }}
                className="w-full bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold py-2.5 rounded-lg transition-colors"
              >
                গুগল দিয়ে সাইন ইন করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                }}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> অন্য অ্যাকাউন্টে লগইন করুন
              </button>
            )}

            <div className="flex items-center justify-center gap-4 text-xs pt-1">
              <Link to="/admin/login" className="font-semibold text-[#0a5c9e] hover:underline">
                ইমেইল দিয়ে লগইন
              </Link>
              <Link to="/" className="font-semibold text-slate-600 hover:underline">
                ডিরেক্টরিতে ফিরে যান
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Header */}
      <header className="bg-slate-900 text-white px-4 md:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0a5c9e] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight">সুপার অ্যাডমিন কনসোল</h1>
            <p className="text-[11px] text-slate-400">ShikkhaSetu Platform Management</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user?.email && (
            <span className="hidden sm:inline text-[11px] text-slate-300 bg-slate-800 px-2.5 py-1 rounded-md">
              {user.email}
            </span>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> ডিরেক্টরি
          </Link>
          {isFirebaseConfigured && user && (
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-rose-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> লগআউট
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">মোট প্রতিষ্ঠান</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{institutions.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">সক্রিয়</p>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
              {institutions.filter(i => i.status === 'active').length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">খসড়া</p>
            <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
              {institutions.filter(i => i.status === 'draft').length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">স্থগিত</p>
            <p className="text-2xl font-bold text-rose-700 tabular-nums mt-1">
              {institutions.filter(i => i.status === 'suspended').length}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="প্রতিষ্ঠান খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="all">সকল অবস্থা</option>
              <option value="active">active</option>
              <option value="draft">draft</option>
              <option value="suspended">suspended</option>
            </select>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isFirebaseConfigured && (
              <button
                type="button"
                onClick={handleSeedDemo}
                disabled={seeding}
                className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
              >
                <Database className="w-4 h-4" />
                {seeding ? 'যুক্ত হচ্ছে...' : 'নমুনা ডেটা ফায়ারবেসে যুক্ত করুন'}
              </button>
            )}
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Plus className="w-4 h-4" /> নতুন প্রতিষ্ঠান যুক্ত করুন
            </button>
          </div>
        </div>

        {/* Create Modal */}
        {showCreate && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">নতুন প্রতিষ্ঠান তৈরি উইজার্ড</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input value={nameBn} onChange={e => setNameBn(e.target.value)} placeholder="প্রতিষ্ঠানের নাম (বাংলা) *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
              <input value={nameEn} onChange={e => {
                setNameEn(e.target.value);
                if (!slug) setSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'));
              }} placeholder="Institution Name (EN)" className="px-3 py-2 border border-slate-300 rounded-lg" />
              <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="url-slug *" required className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
              <select value={type} onChange={e => setType(e.target.value as InstitutionType)} className="px-3 py-2 border border-slate-300 rounded-lg">
                {INSTITUTION_TYPES.map(t => <option key={t.id} value={t.id}>{t.name_bn}</option>)}
              </select>
              <select value={board} onChange={e => setBoard(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg">
                {EDUCATION_BOARDS.map(b => <option key={b.id} value={b.id}>{b.name_bn}</option>)}
              </select>
              <input value={eiin} onChange={e => setEiin(e.target.value)} placeholder="EIIN নম্বর" className="px-3 py-2 border border-slate-300 rounded-lg font-mono" />
              <select value={division} onChange={e => { setDivision(e.target.value); setDistrict(''); }} className="px-3 py-2 border border-slate-300 rounded-lg">
                {geoBd.divisions.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
              </select>
              <select value={district} onChange={e => setDistrict(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg">
                <option value="">জেলা নির্বাচন করুন</option>
                {districts.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
              </select>
              <input type="email" value={principalEmail} onChange={e => setPrincipalEmail(e.target.value)} placeholder="প্রধান শিক্ষকের ইমেইল *" required className="px-3 py-2 border border-slate-300 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
              <button type="submit" disabled={creating} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] text-white px-4 py-2 rounded-lg font-semibold">
                <Save className="w-3.5 h-3.5" /> তৈরি করুন
              </button>
            </div>
          </form>
        )}

        {/* Module Toggle Modal */}
        {moduleModal && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">মডিউল নিয়ন্ত্রণ — {moduleModal.name_bn}</h2>
              <button onClick={() => setModuleModal(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(moduleModal.modules) as Array<keyof InstitutionModules>).map(key => (
                <label key={key} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={Boolean(moduleModal.modules[key])}
                    onChange={() => toggleModule(key)}
                  />
                  <span className="font-semibold text-slate-800">{key}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Institutions Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3.5 font-semibold">প্রতিষ্ঠান</th>
                <th className="p-3.5 font-semibold">স্লাগ</th>
                <th className="p-3.5 font-semibold">প্ল্যান</th>
                <th className="p-3.5 font-semibold">অবস্থা</th>
                <th className="p-3.5 font-semibold text-right">পদক্ষেপ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingList ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    তালিকা লোড হচ্ছে...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    কোনো প্রতিষ্ঠান পাওয়া যায়নি। শুরু করতে "নমুনা ডেটা ফায়ারবেসে যুক্ত করুন" অথবা "নতুন প্রতিষ্ঠান যুক্ত করুন" বাটনে ক্লিক করুন।
                  </td>
                </tr>
              ) : filtered.map(inst => (
                <tr key={inst.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5 flex items-center gap-2.5">
                    <InstitutionLogo name={inst.name_bn} logoUrl={inst.logo_url} size="sm" />
                    <div>
                      <p className="font-bold text-slate-900">{inst.name_bn}</p>
                      <p className="text-[11px] text-slate-500">{inst.type} · {inst.district}</p>
                    </div>
                  </td>
                  <td className="p-3.5 font-mono text-slate-600">/{inst.slug}</td>
                  <td className="p-3.5">
                    <select
                      value={inst.plan}
                      onChange={e => changePlan(inst, e.target.value as InstitutionPlan)}
                      className="px-2 py-1 border border-slate-200 rounded bg-slate-50 font-medium"
                    >
                      <option value="basic">basic</option>
                      <option value="standard">standard</option>
                      <option value="premium">premium</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={inst.status}
                      onChange={e => changeStatus(inst, e.target.value as InstitutionStatus)}
                      className="px-2 py-1 border border-slate-200 rounded bg-slate-50 font-semibold"
                    >
                      <option value="active">active</option>
                      <option value="draft">draft</option>
                      <option value="suspended">suspended</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => setModuleModal(inst)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded hover:bg-slate-50 font-medium text-slate-700"
                    >
                      <Settings className="w-3.5 h-3.5" /> মডিউল
                    </button>
                    <Link
                      to={`/admin/${inst.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-50 text-[#0a5c9e] rounded hover:bg-sky-100 font-semibold"
                    >
                      অ্যাডমিন
                    </Link>
                    <Link
                      to={`/${inst.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded hover:bg-slate-200 font-semibold"
                    >
                      <ExternalLink className="w-3 h-3" /> সাইট
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
