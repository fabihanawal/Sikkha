import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, BOOTSTRAPPED_SUPER_ADMIN } from '../../context/AuthContext';
import { useInstitution } from '../../context/InstitutionContext';
import { auth, isFirebaseConfigured } from '../../lib/firebase';
import { GraduationCap, LogIn, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, loginAsDemoRole } = useAuth();
  const { showToast, t } = useInstitution();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectAfterLogin = (signedInEmail?: string | null) => {
    if (signedInEmail?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN) {
      navigate('/super');
    } else {
      navigate('/admin/namuna-high-school');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email.trim(), password);
        showToast('নতুন অ্যাকাউন্ট তৈরি হয়েছে', 'success');
      } else {
        await signInWithEmail(email.trim(), password);
        showToast('সফলভাবে লগইন সম্পন্ন হয়েছে', 'success');
      }
      redirectAfterLogin(email.trim());
    } catch (err) {
      console.error(err);
      setError(
        mode === 'signup'
          ? 'অ্যাকাউন্ট তৈরি করা যায়নি (পাসওয়ার্ড কমপক্ষে ৬ অক্ষর দিন অথবা Firebase Console-এ Email/Password চালু করুন)।'
          : 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      showToast('গুগল অ্যাকাউন্টে লগইন সফল হয়েছে', 'success');
      redirectAfterLogin(auth?.currentUser?.email);
    } catch (err) {
      console.error(err);
      setError('গুগল সাইন-ইন সম্পন্ন করা যায়নি। Firebase Console → Authorized domains চেক করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (role: 'principal' | 'editor' | 'admission' | 'super_admin') => {
    loginAsDemoRole(role);
    showToast(`${role} হিসেবে ডেমো প্যানেলে প্রবেশ করা হয়েছে`, 'info');
    if (role === 'super_admin') {
      navigate('/super');
    } else {
      navigate('/admin/namuna-high-school');
    }
  };

  return (
    <div className="min-h-screen bg-[#eef6fc] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>প্ল্যাটফর্মের মূল পাতায় ফিরে যান</span>
        </Link>

        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0a5c9e] text-white flex items-center justify-center mx-auto">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {t.admin.loginTitle}
            </h1>
            <p className="text-xs text-slate-500">
              সুপার অ্যাডমিন ({BOOTSTRAPPED_SUPER_ADMIN}) অথবা প্রতিষ্ঠান অ্যাডমিন হিসেবে সাইন ইন করুন
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs py-2.5 rounded-lg border border-slate-300 shadow-2xs transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>{t.admin.signInWithGoogle}</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[11px]">
              <span className="px-2 bg-white text-slate-400">অথবা ইমেইল ও পাসওয়ার্ড দিয়ে</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                {t.admin.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tayebkjl@gmail.com"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                {t.admin.password}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {loading
                  ? 'প্রক্রিয়াধীন...'
                  : mode === 'signup'
                    ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
                    : t.admin.signIn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="w-full text-center text-[11px] font-semibold text-[#0a5c9e] hover:underline"
            >
              {mode === 'login'
                ? 'অ্যাকাউন্ট নেই? নতুন অ্যাকাউন্ট তৈরি করুন'
                : 'আগেই অ্যাকাউন্ট আছে? লগইন করুন'}
            </button>
          </form>

          {!isFirebaseConfigured && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-semibold text-slate-500 text-center">
                ডেমো মোডে দ্রুত প্রবেশ করুন
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('principal')}
                  className="py-1.5 px-2 bg-sky-50 hover:bg-sky-100 text-[#0a5c9e] font-semibold rounded-md border border-sky-200 transition-colors"
                >
                  প্রধান শিক্ষক
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('editor')}
                  className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-md border border-slate-200 transition-colors"
                >
                  সম্পাদক (Editor)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admission')}
                  className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-md border border-slate-200 transition-colors"
                >
                  ভর্তি কর্মকর্তা
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('super_admin')}
                  className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-md border border-emerald-200 transition-colors flex items-center justify-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  সুপার অ্যাডমিন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
