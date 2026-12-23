import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { useAuth, BOOTSTRAPPED_SUPER_ADMIN } from '../../context/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import {
  getAllInstitutions,
  createInstitution,
  updateInstitutionSettings,
  seedDemoDataToFirestore,
  getMembers,
  saveMember,
  deleteMember,
  getDefaultPlatformConfig,
  getPlatformConfig,
  savePlatformConfig,
  saveInstitutionDomains,
  isSubdomainCapableBaseDomain
} from '../../lib/data-service';
import {
  Institution,
  InstitutionModules,
  InstitutionPlan,
  InstitutionStatus,
  InstitutionType,
  Member,
  MemberRole,
  PlatformConfig
} from '../../types';
import { EDUCATION_BOARDS, INSTITUTION_TYPES } from '../../data/education-boards';
import {
  BD_DIVISIONS,
  getDistrictsByDivision,
  getUpazilasByDistrict,
  findUpazila,
  getDivisionNameBn,
  getDistrictNameBn,
  useGeoUnions
} from '../../lib/geo';
import { normalizeHost, normalizeSubdomain } from '../../lib/tenant';
import { InstitutionLogo } from '../../components/common/InstitutionLogo';
import { DomainManagerModal } from '../../components/super/DomainManagerModal';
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
  Lock,
  Users,
  UserPlus,
  Trash2,
  CheckCircle2,
  XCircle,
  Globe,
  Copy,
  Check
} from 'lucide-react';

const ROLE_LABELS: Record<MemberRole, string> = {
  principal: 'প্রধান শিক্ষক / অ্যাডমিন (Principal)',
  editor: 'সম্পাদক (Editor)',
  teacher: 'শিক্ষক (Teacher)',
  admission: 'ভর্তি কর্মকর্তা (Admission)',
  accountant: 'হিসাবরক্ষক (Accountant)'
};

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
  const [domainModalInst, setDomainModalInst] = useState<Institution | null>(null);
  const [platformConfig, setPlatformConfig] = useState<PlatformConfig>(getDefaultPlatformConfig);
  const [showDomainConfig, setShowDomainConfig] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Per-institution admin team manager state
  const [adminModalInst, setAdminModalInst] = useState<Institution | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<MemberRole>('principal');
  const [savingMember, setSavingMember] = useState(false);

  // Create institution form state
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [newSubdomain, setNewSubdomain] = useState('');
  const [newCustomDomain, setNewCustomDomain] = useState('');
  const [type, setType] = useState<InstitutionType>('school');
  const [board, setBoard] = useState('rajshahi');
  const [eiin, setEiin] = useState('');
  const [division, setDivision] = useState('rajshahi');
  const [district, setDistrict] = useState('naogaon');
  const [upazila, setUpazila] = useState('');
  const [unionName, setUnionName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [principalName, setPrincipalName] = useState('');
  const [principalEmail, setPrincipalEmail] = useState('');
  const [extraAdmins, setExtraAdmins] = useState<Array<{ email: string; name: string; role: MemberRole }>>([]);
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
      getPlatformConfig().then(setPlatformConfig);
    }
  }, [canAccess]);

  const handleSavePlatformConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const saved = await savePlatformConfig(platformConfig);
      setPlatformConfig(saved);
      setShowDomainConfig(false);
      showToast('প্ল্যাটফর্মের মূল ডোমেইন সেটিংস সংরক্ষিত হয়েছে', 'success');
    } catch {
      showToast('ডোমেইন সেটিংস সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCopyInstLink = async (inst: Institution) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const liveUrl = `${origin}/${inst.short_code || inst.slug}`;
    const canSub = isSubdomainCapableBaseDomain(platformConfig.base_domain);
    const displayUrl = inst.custom_domain && inst.domain_status === 'active'
      ? `https://${normalizeHost(inst.custom_domain)}`
      : canSub && inst.subdomain && inst.domain_status === 'active'
        ? `https://${normalizeSubdomain(inst.subdomain)}.${platformConfig.base_domain}`
        : liveUrl;
    try {
      await navigator.clipboard.writeText(displayUrl);
      setCopiedId(inst.id);
      showToast(`লিংক কপি হয়েছে: ${displayUrl}`, 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('কপি করা যায়নি', 'error');
    }
  };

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

  const openAdminModal = async (inst: Institution) => {
    setAdminModalInst(inst);
    setNewAdminEmail('');
    setNewAdminName('');
    setNewAdminRole('principal');
    setLoadingMembers(true);
    try {
      const list = await getMembers(inst.id);
      setMembers(list);
    } catch (err) {
      console.error('Failed to load members:', err);
      showToast('অ্যাডমিন তালিকা লোড করতে সমস্যা হয়েছে', 'error');
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleAddInstitutionAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminModalInst || !newAdminEmail.trim()) return;
    setSavingMember(true);
    try {
      const emailKey = newAdminEmail.toLowerCase().trim();
      const member: Member = {
        email: emailKey,
        name: newAdminName.trim() || emailKey.split('@')[0],
        role: newAdminRole,
        active: true,
        created_at: new Date().toISOString()
      };
      await saveMember(adminModalInst.id, member);
      const refreshed = await getMembers(adminModalInst.id);
      setMembers(refreshed);
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminRole('principal');
      showToast(`${adminModalInst.name_bn}-এ নতুন অ্যাডমিন (${emailKey}) যুক্ত হয়েছে`, 'success');
    } catch (err) {
      console.error(err);
      showToast('অ্যাডমিন যুক্ত করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingMember(false);
    }
  };

  const handleUpdateMemberRole = async (member: Member, role: MemberRole) => {
    if (!adminModalInst) return;
    try {
      await saveMember(adminModalInst.id, { ...member, role });
      setMembers(prev => prev.map(m => m.email === member.email ? { ...m, role } : m));
      showToast('ভূমিকা হালনাগাদ করা হয়েছে', 'success');
    } catch {
      showToast('ভূমিকা পরিবর্তনে সমস্যা হয়েছে', 'error');
    }
  };

  const handleToggleMemberActive = async (member: Member) => {
    if (!adminModalInst) return;
    try {
      const active = !member.active;
      await saveMember(adminModalInst.id, { ...member, active });
      setMembers(prev => prev.map(m => m.email === member.email ? { ...m, active } : m));
      showToast(active ? 'অ্যাডমিন সক্রিয় করা হয়েছে' : 'অ্যাডমিন নিষ্ক্রিয় করা হয়েছে', 'success');
    } catch {
      showToast('অবস্থা পরিবর্তনে সমস্যা হয়েছে', 'error');
    }
  };

  const handleRemoveMember = async (member: Member) => {
    if (!adminModalInst) return;
    try {
      await deleteMember(adminModalInst.id, member.email);
      setMembers(prev => prev.filter(m => m.email !== member.email));
      showToast(`${member.email} তালিকা থেকে সরানো হয়েছে`, 'success');
    } catch {
      showToast('সদস্য অপসারণে সমস্যা হয়েছে', 'error');
    }
  };

  // Cascading geo lists for create wizard
  const districts = getDistrictsByDivision(division);
  const upazilas = getUpazilasByDistrict(district, division);
  const selectedUpazilaObj = findUpazila(upazila, district, division);
  const { unions, loading: loadingUnions } = useGeoUnions(selectedUpazilaObj?.id);

  const filtered = institutions.filter(i => {
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    const q = search.toLowerCase().trim();
    const matchQ = !q ||
      i.name_bn.toLowerCase().includes(q) ||
      (i.name_en && i.name_en.toLowerCase().includes(q)) ||
      (i.upazila && i.upazila.toLowerCase().includes(q)) ||
      (i.union && i.union.toLowerCase().includes(q)) ||
      i.slug.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBn.trim() || !slug.trim() || !principalEmail.trim()) return;
    setCreating(true);
    try {
      const computedAddress = address.trim() || [
        unionName.trim(),
        selectedUpazilaObj?.name_bn || upazila.trim(),
        getDistrictNameBn(district, division),
        getDivisionNameBn(division)
      ].filter(Boolean).join(', ');

      const cleanSlug = slug.toLowerCase().trim();
      const chosenSubdomain = normalizeSubdomain(newSubdomain || cleanSlug);
      const chosenCustomDomain = newCustomDomain.trim() ? normalizeHost(newCustomDomain) : '';

      const created = await createInstitution(
        {
          slug: cleanSlug,
          name_bn: nameBn.trim(),
          name_en: nameEn.trim(),
          type,
          board,
          eiin: eiin.trim(),
          division,
          district,
          upazila: selectedUpazilaObj?.name_bn || upazila.trim() || '',
          union: unionName.trim() || '',
          address: computedAddress,
          phone: phone.trim() || '01700000000',
          email: principalEmail.toLowerCase().trim(),
          status: 'active',
          plan: 'standard',
          subdomain: chosenSubdomain,
          custom_domain: chosenCustomDomain,
          domain_status: 'pending',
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
        principalEmail.trim(),
        principalName.trim() || 'প্রতিষ্ঠান প্রধান (Principal)',
        extraAdmins.filter(a => a.email.trim())
      );

      // Register subdomain/custom domain mapping in domains/{host}
      try {
        await saveInstitutionDomains({
          institutionId: created.id,
          slug: created.slug,
          subdomain: chosenSubdomain,
          customDomain: chosenCustomDomain,
          status: 'pending',
          baseDomain: platformConfig.base_domain
        });
      } catch (domErr) {
        console.warn('Domain mapping warning:', domErr);
      }

      showToast('নতুন প্রতিষ্ঠান, অ্যাডমিন ও সাবডোমেইন সফলভাবে তৈরি হয়েছে', 'success');
      setShowCreate(false);
      setNameBn('');
      setNameEn('');
      setSlug('');
      setNewSubdomain('');
      setNewCustomDomain('');
      setEiin('');
      setUpazila('');
      setUnionName('');
      setAddress('');
      setPhone('');
      setPrincipalName('');
      setPrincipalEmail('');
      setExtraAdmins([]);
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

  const addExtraAdminRow = () => {
    setExtraAdmins(prev => [...prev, { email: '', name: '', role: 'editor' }]);
  };

  const updateExtraAdminRow = (index: number, patch: Partial<{ email: string; name: string; role: MemberRole }>) => {
    setExtraAdmins(prev => prev.map((row, idx) => idx === index ? { ...row, ...patch } : row));
  };

  const removeExtraAdminRow = (index: number) => {
    setExtraAdmins(prev => prev.filter((_, idx) => idx !== index));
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
                placeholder="প্রতিষ্ঠান, উপজেলা বা ইউনিয়ন খুঁজুন..."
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
            <button
              type="button"
              onClick={() => setShowDomainConfig(v => !v)}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg"
            >
              <Globe className="w-4 h-4 text-[#0a5c9e]" />
              বেস ডোমেইন ({platformConfig.base_domain})
            </button>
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

        {/* Platform Base Domain Settings Panel */}
        {showDomainConfig && (
          <form onSubmit={handleSavePlatformConfig} className="bg-white rounded-xl border border-sky-200 p-5 space-y-3 text-xs shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0a5c9e] flex items-center gap-1.5">
                  <Globe className="w-4 h-4" /> প্ল্যাটফর্ম সাবডোমেইন ও DNS সেটিংস
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  যে সকল প্রতিষ্ঠানের নিজস্ব ডোমেইন নেই, তাদের জন্য স্বয়ংক্রিয়ভাবে <code className="font-mono">{'<subdomain>.'}{platformConfig.base_domain}</code> তৈরি হবে।
                </p>
              </div>
              <button type="button" onClick={() => setShowDomainConfig(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">মূল বেস ডোমেইন</span>
                <input
                  value={platformConfig.base_domain}
                  onChange={e => setPlatformConfig({ ...platformConfig, base_domain: e.target.value })}
                  placeholder="shikkhasetu.bd"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">CNAME Target (Vercel)</span>
                <input
                  value={platformConfig.cname_target}
                  onChange={e => setPlatformConfig({ ...platformConfig, cname_target: e.target.value })}
                  placeholder="cname.vercel-dns.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">A Record IP</span>
                <input
                  value={platformConfig.a_record_ip}
                  onChange={e => setPlatformConfig({ ...platformConfig, a_record_ip: e.target.value })}
                  placeholder="76.76.21.21"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowDomainConfig(false)} className="px-3 py-1.5 border border-slate-300 rounded-lg">বাতিল</button>
              <button type="submit" disabled={savingConfig} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#0a5c9e] text-white rounded-lg font-semibold">
                <Save className="w-3.5 h-3.5" /> {savingConfig ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        )}

        {/* Create Institution Wizard */}
        {showCreate && (
          <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 text-xs shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">নতুন শিক্ষা প্রতিষ্ঠান তৈরি উইজার্ড</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">সকল বিভাগ, ৬৪ জেলা, ৪৯৭ উপজেলা ও ৪,৫৪১ ইউনিয়ন থেকে অবস্থান এবং প্রতিষ্ঠানের আলাদা অ্যাডমিন নির্ধারণ করুন।</p>
              </div>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">প্রতিষ্ঠানের নাম (বাংলা) *</span>
                <input value={nameBn} onChange={e => setNameBn(e.target.value)} placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়" required className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Institution Name (EN)</span>
                <input value={nameEn} onChange={e => {
                  setNameEn(e.target.value);
                  if (!slug) setSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'));
                }} placeholder="e.g. Adarsha High School" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">URL স্লাগ *</span>
                <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="adarsha-high-school" required className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">প্রতিষ্ঠানের ধরন</span>
                <select value={type} onChange={e => setType(e.target.value as InstitutionType)} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  {INSTITUTION_TYPES.map(t => <option key={t.id} value={t.id}>{t.name_bn}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">শিক্ষা বোর্ড</span>
                <select value={board} onChange={e => setBoard(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
                  {EDUCATION_BOARDS.map(b => <option key={b.id} value={b.id}>{b.name_bn}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">EIIN নম্বর</span>
                <input value={eiin} onChange={e => setEiin(e.target.value)} placeholder="123456" className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
              </label>
            </div>

            {/* Domain / Subdomain Assignment */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-4 space-y-3">
              <h3 className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> ডোমেইন / সাবডোমেইন বরাদ্দ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-medium text-slate-700">সাবডোমেইন (নিজস্ব ডোমেইন না থাকলে)</span>
                  <div className="flex items-stretch">
                    <input
                      value={newSubdomain || slug}
                      onChange={e => setNewSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="adarsha-high-school"
                      className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-300 rounded-l-lg font-mono"
                    />
                    <span className="inline-flex items-center px-2.5 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg text-slate-600 font-mono text-[11px]">
                      .{platformConfig.base_domain}
                    </span>
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-medium text-slate-700">কাস্টম ডোমেইন (ঐচ্ছিক)</span>
                  <input
                    value={newCustomDomain}
                    onChange={e => setNewCustomDomain(e.target.value)}
                    placeholder="যেমন: adarshahighschool.edu.bd"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </label>
              </div>
            </div>

            {/* Cascading Location */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
              <h3 className="font-bold text-slate-800">অবস্থান (বিভাগ → জেলা → উপজেলা → ইউনিয়ন)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="space-y-1">
                  <span className="font-medium text-slate-600">বিভাগ *</span>
                  <select
                    value={division}
                    onChange={e => {
                      setDivision(e.target.value);
                      setDistrict('');
                      setUpazila('');
                      setUnionName('');
                    }}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">বিভাগ নির্বাচন করুন</option>
                    {BD_DIVISIONS.map(d => <option key={d.id} value={d.id}>{d.name_bn}</option>)}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-medium text-slate-600">জেলা *</span>
                  <select
                    value={district}
                    onChange={e => {
                      setDistrict(e.target.value);
                      setUpazila('');
                      setUnionName('');
                    }}
                    disabled={!division}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg disabled:opacity-60"
                  >
                    <option value="">জেলা নির্বাচন করুন</option>
                    {districts.map(d => <option key={d.id} value={d.id}>{d.name_bn} ({d.name_en})</option>)}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-medium text-slate-600">উপজেলা *</span>
                  <select
                    value={upazila}
                    onChange={e => {
                      setUpazila(e.target.value);
                      setUnionName('');
                    }}
                    disabled={!district}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg disabled:opacity-60"
                  >
                    <option value="">উপজেলা নির্বাচন করুন</option>
                    {upazilas.map(u => (
                      <option key={u.id} value={u.name_bn}>
                        {u.name_bn} ({u.name_en})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-medium text-slate-600">ইউনিয়ন / পৌরসভা</span>
                  {selectedUpazilaObj && unions.length === 0 && !loadingUnions ? (
                    <input
                      value={unionName}
                      onChange={e => setUnionName(e.target.value)}
                      placeholder="পৌরসভা / ওয়ার্ড লিখুন (ঐচ্ছিক)"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                    />
                  ) : (
                    <select
                      value={unionName}
                      onChange={e => setUnionName(e.target.value)}
                      disabled={!selectedUpazilaObj || loadingUnions}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg disabled:opacity-60"
                    >
                      <option value="">
                        {loadingUnions ? 'ইউনিয়ন লোড হচ্ছে...' : 'ইউনিয়ন নির্বাচন করুন (ঐচ্ছিক)'}
                      </option>
                      {unions.map(u => (
                        <option key={u.id} value={u.name_bn}>
                          {u.name_bn} ({u.name_en})
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="বিস্তারিত ঠিকানা (ফাঁকা রাখলে ইউনিয়ন/উপজেলা/জেলা থেকে তৈরি হবে)" className="px-3 py-2 bg-white border border-slate-300 rounded-lg" />
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="প্রতিষ্ঠানের ফোন নম্বর (যেমন: 017XXXXXXXX)" className="px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono" />
              </div>
            </div>

            {/* Dedicated Institution Admins */}
            <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="font-bold text-[#0a5c9e] flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4" /> প্রতিষ্ঠানের আলাদা অ্যাডমিন নির্ধারণ
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    এই ইমেইলগুলো দিয়ে গুগল বা ইমেইল/পাসওয়ার্ডে লগইন করলে শুধু এই প্রতিষ্ঠানের অ্যাডমিন প্যানেলে প্রবেশাধিকার পাওয়া যাবে।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addExtraAdminRow}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-sky-300 text-[#0a5c9e] font-semibold rounded-md hover:bg-sky-50"
                >
                  <Plus className="w-3.5 h-3.5" /> আরও অ্যাডমিন যোগ করুন
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="font-medium text-slate-700">প্রধান অ্যাডমিন / অধ্যক্ষের নাম</span>
                  <input value={principalName} onChange={e => setPrincipalName(e.target.value)} placeholder="যেমন: মোঃ আব্দুর রহমান" className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg" />
                </label>
                <label className="space-y-1 md:col-span-2">
                  <span className="font-medium text-slate-700">প্রধান অ্যাডমিন / অধ্যক্ষের ইমেইল *</span>
                  <input type="email" value={principalEmail} onChange={e => setPrincipalEmail(e.target.value)} placeholder="principal@school.edu.bd" required className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg" />
                </label>
              </div>

              {extraAdmins.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-2 border-t border-sky-200/70 items-center">
                  <input
                    value={row.name}
                    onChange={e => updateExtraAdminRow(idx, { name: e.target.value })}
                    placeholder="নাম (যেমন: সহকারী অ্যাডমিন)"
                    className="md:col-span-3 px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                  <input
                    type="email"
                    value={row.email}
                    onChange={e => updateExtraAdminRow(idx, { email: e.target.value })}
                    placeholder="অ্যাডমিনের ইমেইল *"
                    className="md:col-span-5 px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                  <select
                    value={row.role}
                    onChange={e => updateExtraAdminRow(idx, { role: e.target.value as MemberRole })}
                    className="md:col-span-3 px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  >
                    {(Object.keys(ROLE_LABELS) as MemberRole[]).map(r => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeExtraAdminRow(idx)}
                    className="md:col-span-1 p-2 text-rose-600 hover:bg-rose-50 rounded-lg flex items-center justify-center"
                    aria-label="মুছে ফেলুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-slate-300 rounded-lg">বাতিল</button>
              <button type="submit" disabled={creating} className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold">
                <Save className="w-3.5 h-3.5" /> {creating ? 'তৈরি হচ্ছে...' : 'প্রতিষ্ঠান ও অ্যাডমিন তৈরি করুন'}
              </button>
            </div>
          </form>
        )}

        {/* Per-Institution Admin Team Manager Modal */}
        {adminModalInst && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 text-xs shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#0a5c9e]" />
                  প্রতিষ্ঠানের অ্যাডমিন ব্যবস্থাপনা — {adminModalInst.name_bn}
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">/{adminModalInst.slug}</p>
              </div>
              <button type="button" onClick={() => setAdminModalInst(null)}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
            </div>

            {/* Add New Separate Admin Form */}
            <form onSubmit={handleAddInstitutionAdmin} className="bg-sky-50/70 border border-sky-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <label className="md:col-span-3 space-y-1">
                <span className="font-semibold text-slate-700">নাম</span>
                <input
                  value={newAdminName}
                  onChange={e => setNewAdminName(e.target.value)}
                  placeholder="অ্যাডমিনের নাম"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </label>
              <label className="md:col-span-4 space-y-1">
                <span className="font-semibold text-slate-700">ইমেইল *</span>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={e => setNewAdminEmail(e.target.value)}
                  placeholder="admin@institution.edu.bd"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </label>
              <label className="md:col-span-3 space-y-1">
                <span className="font-semibold text-slate-700">ভূমিকা</span>
                <select
                  value={newAdminRole}
                  onChange={e => setNewAdminRole(e.target.value as MemberRole)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                >
                  {(Object.keys(ROLE_LABELS) as MemberRole[]).map(r => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={savingMember}
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold py-2 px-3 rounded-lg"
              >
                <UserPlus className="w-4 h-4" /> যুক্ত করুন
              </button>
            </form>

            {/* Current Admins Table */}
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-3 font-semibold">নাম ও ইমেইল</th>
                    <th className="p-3 font-semibold">ভূমিকা (Role)</th>
                    <th className="p-3 font-semibold">অবস্থা</th>
                    <th className="p-3 font-semibold text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingMembers ? (
                    <tr><td colSpan={4} className="p-6 text-center text-slate-500">তালিকা লোড হচ্ছে...</td></tr>
                  ) : members.length === 0 ? (
                    <tr><td colSpan={4} className="p-6 text-center text-slate-500">এই প্রতিষ্ঠানে এখনো কোনো আলাদা অ্যাডমিন যুক্ত করা হয়নি।</td></tr>
                  ) : members.map(m => (
                    <tr key={m.email} className="hover:bg-slate-50/70">
                      <td className="p-3">
                        <p className="font-semibold text-slate-900">{m.name}</p>
                        <p className="text-[11px] font-mono text-slate-500">{m.email}</p>
                      </td>
                      <td className="p-3">
                        <select
                          value={m.role}
                          onChange={e => handleUpdateMemberRole(m, e.target.value as MemberRole)}
                          className="px-2 py-1 border border-slate-200 rounded bg-white font-medium"
                        >
                          {(Object.keys(ROLE_LABELS) as MemberRole[]).map(r => (
                            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleMemberActive(m)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded font-semibold ${
                            m.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {m.active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {m.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </button>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> অপসারণ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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

        {/* Per-Institution Domain / Subdomain Manager Modal */}
        {domainModalInst && (
          <DomainManagerModal
            institution={domainModalInst}
            platformConfig={platformConfig}
            onClose={() => setDomainModalInst(null)}
            onSaved={(updated) => {
              setDomainModalInst(prev => prev ? { ...prev, ...updated } : null);
              setInstitutions(prev => prev.map(i => i.id === domainModalInst.id ? { ...i, ...updated } : i));
            }}
            showToast={showToast}
          />
        )}

        {/* Institutions Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3.5 font-semibold">প্রতিষ্ঠান ও অবস্থান</th>
                <th className="p-3.5 font-semibold">ডোমেইন / লিংক</th>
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
              ) : filtered.map(inst => {
                const locationText = [
                  inst.union,
                  inst.upazila,
                  getDistrictNameBn(inst.district, inst.division)
                ].filter(Boolean).join(', ');

                const canSub = isSubdomainCapableBaseDomain(platformConfig.base_domain);
                const hostLabel = typeof window !== 'undefined' ? window.location.hostname : '';
                const pathSlug = inst.short_code || inst.slug;
                const assignedDomain = inst.custom_domain
                  ? inst.custom_domain
                  : canSub
                    ? `${inst.subdomain || inst.slug}.${platformConfig.base_domain}`
                    : `${hostLabel}/${pathSlug}`;
                const isCustom = Boolean(inst.custom_domain);
                const badgeText = isCustom
                  ? `Custom · ${inst.domain_status || 'pending'}`
                  : canSub
                    ? `Subdomain · ${inst.domain_status || 'pending'}`
                    : inst.short_code
                      ? `Short Link · /${inst.short_code}`
                      : 'Live Path Link';
                const statusBadge = (!isCustom && !canSub) || inst.domain_status === 'active'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : inst.domain_status === 'disabled'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';

                return (
                  <tr key={inst.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5 flex items-center gap-2.5">
                      <InstitutionLogo name={inst.name_bn} logoUrl={inst.logo_url} size="sm" />
                      <div>
                        <p className="font-bold text-slate-900">{inst.name_bn}</p>
                        <p className="text-[11px] text-slate-500">
                          {INSTITUTION_TYPES.find(t => t.id === inst.type)?.name_bn || inst.type} · {locationText}
                        </p>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-slate-800 font-medium truncate max-w-[180px]" title={assignedDomain}>
                          {assignedDomain}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyInstLink(inst)}
                          className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 shrink-0"
                          title="লিংক কপি করুন"
                        >
                          {copiedId === inst.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`inline-block text-[10px] px-1.5 py-0.2 rounded border font-semibold ${statusBadge}`}>
                          {badgeText}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">/{inst.slug}</span>
                      </div>
                    </td>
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
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setDomainModalInst(inst)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded hover:bg-emerald-100 font-semibold"
                      >
                        <Globe className="w-3.5 h-3.5" /> ডোমেইন
                      </button>
                      <button
                        onClick={() => openAdminModal(inst)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded hover:bg-indigo-100 font-semibold"
                      >
                        <Users className="w-3.5 h-3.5" /> অ্যাডমিন টিম
                      </button>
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
                        প্যানেল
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
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
