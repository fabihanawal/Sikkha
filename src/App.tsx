import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { InstitutionProvider } from './context/InstitutionContext';
import { resolveHostSlug } from './lib/tenant';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';

// Public layout & pages
import { PlatformLandingPage } from './pages/platform/PlatformLandingPage';
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { NoticesPage } from './pages/public/NoticesPage';
import { NoticeDetailPage } from './pages/public/NoticeDetailPage';
import { AboutPage } from './pages/public/AboutPage';
import { TeachersPage } from './pages/public/TeachersPage';
import { AdmissionPage } from './pages/public/AdmissionPage';
import { AdmissionStatusPage } from './pages/public/AdmissionStatusPage';
import { ResultsPage } from './pages/public/ResultsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { DownloadsPage } from './pages/public/DownloadsPage';
import { ContactPage } from './pages/public/ContactPage';
import { CustomContentPage } from './pages/public/CustomContentPage';
import { NewsDetailPage } from './pages/public/NewsDetailPage';

// Lazy-loaded Admin & Super Admin panels
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then(m => ({ default: m.AdminLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage }))
);
const AdminHomeBuilderPage = lazy(() =>
  import('./pages/admin/AdminHomeBuilderPage').then(m => ({ default: m.AdminHomeBuilderPage }))
);
const AdminNoticesPage = lazy(() =>
  import('./pages/admin/AdminNoticesPage').then(m => ({ default: m.AdminNoticesPage }))
);
const AdminNewsPage = lazy(() =>
  import('./pages/admin/AdminNewsPage').then(m => ({ default: m.AdminNewsPage }))
);
const AdminPagesPage = lazy(() =>
  import('./pages/admin/AdminPagesPage').then(m => ({ default: m.AdminPagesPage }))
);
const AdminMenusPage = lazy(() =>
  import('./pages/admin/AdminMenusPage').then(m => ({ default: m.AdminMenusPage }))
);
const AdminTeachersPage = lazy(() =>
  import('./pages/admin/AdminTeachersPage').then(m => ({ default: m.AdminTeachersPage }))
);
const AdminSlidersPage = lazy(() =>
  import('./pages/admin/AdminSlidersPage').then(m => ({ default: m.AdminSlidersPage }))
);
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then(m => ({ default: m.AdminGalleryPage }))
);
const AdminDocumentsPage = lazy(() =>
  import('./pages/admin/AdminDocumentsPage').then(m => ({ default: m.AdminDocumentsPage }))
);
const AdminAdmissionsPage = lazy(() =>
  import('./pages/admin/AdminAdmissionsPage').then(m => ({ default: m.AdminAdmissionsPage }))
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage').then(m => ({ default: m.AdminMessagesPage }))
);
const AdminMembersPage = lazy(() =>
  import('./pages/admin/AdminMembersPage').then(m => ({ default: m.AdminMembersPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('./pages/admin/AdminAuditLogsPage').then(m => ({ default: m.AdminAuditLogsPage }))
);
const SuperAdminPage = lazy(() =>
  import('./pages/super/SuperAdminPage').then(m => ({ default: m.SuperAdminPage }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="text-center space-y-2">
      <div className="w-8 h-8 border-3 border-[#0a5c9e] border-t-transparent rounded-full animate-spin mx-auto" />
      <p className="text-xs text-slate-500">লোড হচ্ছে...</p>
    </div>
  </div>
);

const HostRouteEntry: React.FC = () => {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    resolveHostSlug(window.location.hostname)
      .then(slug => {
        if (!active) return;
        if (slug) {
          navigate(`/${slug}`, { replace: true });
        } else {
          setChecked(true);
        }
      })
      .catch(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  if (!checked) return <RouteFallback />;
  return <PlatformLandingPage />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <InstitutionProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Platform Directory Landing (or Custom Domain / Subdomain redirect) */}
                <Route path="/" element={<HostRouteEntry />} />

                {/* Super Admin Console */}
                <Route path="/super" element={<SuperAdminPage />} />

                {/* Admin Login */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Institution Admin Panel */}
                <Route path="/admin/:slug" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="home-builder" element={<AdminHomeBuilderPage />} />
                  <Route path="notices" element={<AdminNoticesPage />} />
                  <Route path="news" element={<AdminNewsPage />} />
                  <Route path="pages" element={<AdminPagesPage />} />
                  <Route path="menus" element={<AdminMenusPage />} />
                  <Route path="teachers" element={<AdminTeachersPage />} />
                  <Route path="sliders" element={<AdminSlidersPage />} />
                  <Route path="gallery" element={<AdminGalleryPage />} />
                  <Route path="documents" element={<AdminDocumentsPage />} />
                  <Route path="admissions" element={<AdminAdmissionsPage />} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                  <Route path="members" element={<AdminMembersPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                </Route>

                {/* Public Multi-tenant Institution Portal */}
                <Route path="/:slug" element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="notices" element={<NoticesPage />} />
                  <Route path="notice/:noticeId" element={<NoticeDetailPage />} />
                  <Route path="news/:newsId" element={<NewsDetailPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="teachers" element={<TeachersPage />} />
                  <Route path="admission" element={<AdmissionPage />} />
                  <Route path="admission/status" element={<AdmissionStatusPage />} />
                  <Route path="results" element={<ResultsPage />} />
                  <Route path="gallery" element={<GalleryPage />} />
                  <Route path="downloads" element={<DownloadsPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="page/:pageSlug" element={<CustomContentPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
            <ToastContainer />
          </BrowserRouter>
        </InstitutionProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
