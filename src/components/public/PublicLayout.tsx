import React, { useEffect } from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { TopBar } from './TopBar';
import { Header } from './Header';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { AccessibilityWidget } from './AccessibilityWidget';
import { BackToTop } from './BackToTop';
import { AlertTriangle, Clock, ArrowLeft } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { institution, loading, error, loadInstitutionBySlug } = useInstitution();

  useEffect(() => {
    if (slug) {
      loadInstitutionBySlug(slug);
    }
  }, [slug, loadInstitutionBySlug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#0a5c9e] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">ওয়েবসাইট লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (error || !institution) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-md border border-slate-200 text-center space-y-4">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">প্রতিষ্ঠানটি পাওয়া যায়নি</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            দুঃখিত, এই ঠিকানায় কোনো সক্রিয় শিক্ষা প্রতিষ্ঠান নিবন্ধিত নেই অথবা ঠিকানার বানান ভুল হয়েছে।
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>প্ল্যাটফর্মের মূল পাতায় যান</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Handle draft or suspended status
  if (institution.status === 'draft') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50/50 p-4">
        <div className="max-w-lg w-full bg-white p-8 rounded-2xl shadow-sm border border-sky-100 text-center space-y-4">
          <div className="w-16 h-16 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{institution.name_bn}</h2>
          <h3 className="text-base font-semibold text-sky-700">ওয়েবসাইটটি প্রস্তুত করা হচ্ছে (খসড়া)</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            সম্মানিত অভিভাবক ও শিক্ষার্থী, এই শিক্ষা প্রতিষ্ঠানের অফিশিয়াল ওয়েব পোর্টালের কারিগরি প্রস্তুতি চলছে। খুব শীঘ্রই পূর্ণাঙ্গ পোর্টাল উন্মুক্ত করা হবে।
          </p>
          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            যোগাযোগের ঠিকানা: {institution.address} · ফোন: {institution.phone}
          </div>
        </div>
      </div>
    );
  }

  if (institution.status === 'suspended') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50/40 p-4">
        <div className="max-w-lg w-full bg-white p-8 rounded-2xl shadow-sm border border-rose-100 text-center space-y-4">
          <div className="w-16 h-16 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{institution.name_bn}</h2>
          <h3 className="text-base font-semibold text-rose-600">ওয়েবসাইটটি সাময়িকভাবে স্থগিত রয়েছে</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            প্রশাসনিক বা রক্ষণাবেক্ষণ সংক্রান্ত কারণে এই প্রতিষ্ঠানের ওয়েব সেবা আপাতত স্থগিত রাখা হয়েছে। বিস্তারিত জানতে প্রতিষ্ঠান অফিসের সাথে সরাসরি যোগাযোগ করুন।
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eef6fc]/40 text-slate-800">
      <TopBar />
      <Header />
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6" id="main-content">
        <Outlet />
      </main>

      <Footer />
      <AccessibilityWidget />
      <BackToTop />
    </div>
  );
};
