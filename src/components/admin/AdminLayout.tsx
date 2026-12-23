import React, { useState, useEffect } from 'react';
import { Outlet, useParams, NavLink, Link, useNavigate } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { useAuth } from '../../context/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { MemberRole } from '../../types';
import {
  LayoutDashboard,
  LayoutTemplate,
  Bell,
  Newspaper,
  FileCode,
  Menu as MenuIcon,
  Users,
  Sliders,
  Image,
  FolderDown,
  GraduationCap,
  Mail,
  UserCheck,
  Settings,
  History,
  LogOut,
  ChevronRight,
  ExternalLink,
  Shield,
  X
} from 'lucide-react';
import { InstitutionLogo } from '../common/InstitutionLogo';

export const AdminLayout: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { institution, loadInstitutionBySlug, t } = useInstitution();
  const { user, demoUser, loading: authLoading, isPlatformAdmin, signOut, getUserRoleForInstitution, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();

  const [currentRole, setCurrentRole] = useState<MemberRole | 'super_admin' | null>(null);
  const [roleChecked, setRoleChecked] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (isFirebaseConfigured && !authLoading && !user) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (slug) {
      loadInstitutionBySlug(slug);
    }
  }, [slug, loadInstitutionBySlug]);

  useEffect(() => {
    if (institution?.id) {
      setRoleChecked(false);
      if (isPlatformAdmin) {
        setCurrentRole('principal');
        setRoleChecked(true);
      } else {
        getUserRoleForInstitution(institution.id)
          .then(r => setCurrentRole(r))
          .finally(() => setRoleChecked(true));
      }
    }
  }, [institution?.id, isPlatformAdmin, user, demoUser]);

  if (authLoading || !institution || (isFirebaseConfigured && !roleChecked)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-8 h-8 border-3 border-[#0a5c9e] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isFirebaseConfigured && user && !isPlatformAdmin && currentRole === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#eef6fc] p-4">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">প্রবেশাধিকার নেই</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            আপনার অ্যাকাউন্ট (<span className="font-semibold">{user.email}</span>) এই প্রতিষ্ঠানের ({institution.name_bn}) অনুমোদিত সদস্য নয়। প্রধান শিক্ষকের সাথে যোগাযোগ করুন।
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Link to={`/${slug}`} className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
              পাবলিক সাইট দেখুন
            </Link>
            <button
              onClick={async () => {
                await signOut();
                navigate('/admin/login');
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#0a5c9e] text-white rounded-lg hover:bg-[#084b81]"
            >
              লগআউট করুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeEmail = user?.email || demoUser?.email || '';
  const isPrincipal = currentRole === 'principal' || isPlatformAdmin;

  const navLinks = [
    { to: `/admin/${slug}`, icon: LayoutDashboard, label: t.admin.dashboard, end: true },
    { to: `/admin/${slug}/home-builder`, icon: LayoutTemplate, label: t.admin.homeBuilder },
    { to: `/admin/${slug}/notices`, icon: Bell, label: t.admin.notices },
    { to: `/admin/${slug}/news`, icon: Newspaper, label: t.admin.news },
    { to: `/admin/${slug}/pages`, icon: FileCode, label: t.admin.pages },
    { to: `/admin/${slug}/menus`, icon: MenuIcon, label: t.admin.menus },
    { to: `/admin/${slug}/teachers`, icon: Users, label: t.admin.teachers },
    { to: `/admin/${slug}/sliders`, icon: Sliders, label: t.admin.sliders },
    { to: `/admin/${slug}/gallery`, icon: Image, label: t.admin.gallery },
    { to: `/admin/${slug}/documents`, icon: FolderDown, label: t.admin.documents },
    { to: `/admin/${slug}/admissions`, icon: GraduationCap, label: t.admin.admissions },
    { to: `/admin/${slug}/messages`, icon: Mail, label: t.admin.messages },
    ...(isPrincipal ? [
      { to: `/admin/${slug}/members`, icon: UserCheck, label: t.admin.members },
      { to: `/admin/${slug}/settings`, icon: Settings, label: t.admin.settings },
      { to: `/admin/${slug}/audit-logs`, icon: History, label: t.admin.auditLogs }
    ] : [])
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-800">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        {/* Brand header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <InstitutionLogo
            name={institution.name_bn}
            logoUrl={institution.logo_url}
            size="sm"
            className="bg-slate-800"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-xs font-bold text-white truncate leading-tight">
              {institution.name_bn}
            </h2>
            <span className="text-[10px] text-slate-400 block font-mono">
              /admin/{slug}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0a5c9e] text-white font-semibold shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer with Role Switcher & Live Link */}
        <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
          <Link
            to={`/${slug}`}
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded bg-slate-800/80 text-sky-300 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>পাবলিক পোর্টাল দেখুন</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          {/* Demo Role Quick Switcher (only when Firebase is not configured) */}
          {!isFirebaseConfigured && (
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 text-[11px] space-y-1">
              <div className="text-slate-400 font-medium">ভূমিকা পরিবর্তন (Demo):</div>
              <select
                value={currentRole || 'principal'}
                onChange={(e) => {
                  const role = e.target.value as MemberRole;
                  loginAsDemoRole(role);
                  setCurrentRole(role);
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs focus:outline-none"
              >
                <option value="principal">প্রধান শিক্ষক (Principal - All)</option>
                <option value="editor">সম্পাদক (Editor)</option>
                <option value="teacher">শিক্ষক (Teacher)</option>
                <option value="admission">ভর্তি কর্মকর্তা (Admission)</option>
                <option value="accountant">হিসাবরক্ষক (Accountant)</option>
              </select>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 h-14 px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="মেনু খুলুন"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-slate-800 hidden sm:inline">
              প্রশাসনিক কন্ট্রোল প্যানেল
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {/* Super Admin fast switch */}
            {(!isFirebaseConfigured || isPlatformAdmin) && (
              <Link
                to="/super"
                className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md"
              >
                <Shield className="w-3.5 h-3.5 text-sky-600" />
                <span>সুপার অ্যাডমিন</span>
              </Link>
            )}

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-slate-700 truncate max-w-[140px] sm:max-w-[200px]">
                {activeEmail}
              </span>
              <span className="bg-sky-100 text-[#0a5c9e] text-[10px] font-bold px-1.5 py-0.2 rounded uppercase">
                {isPlatformAdmin ? 'super_admin' : currentRole || 'guest'}
              </span>
            </div>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 flex">
          <div className="w-72 bg-slate-900 text-slate-300 h-full flex flex-col p-4 animate-in slide-in-from-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-white text-sm">{institution.name_bn}</span>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 space-y-1 text-xs">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
                        isActive
                          ? 'bg-[#0a5c9e] text-white font-semibold'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded bg-rose-950/60 text-rose-300 hover:bg-rose-900 transition-colors text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
          <div className="flex-1" onClick={() => setMobileSidebarOpen(false)} />
        </div>
      )}
    </div>
  );
};
