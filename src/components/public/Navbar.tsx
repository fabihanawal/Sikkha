import React, { useState, useEffect } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getMenuItems, getCustomPages } from '../../lib/data-service';
import { MenuItem, CustomPage } from '../../types';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { institution, lang, t } = useInstitution();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customPages, setCustomPages] = useState<CustomPage[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (institution?.id) {
      getMenuItems(institution.id).then(setMenuItems);
      getCustomPages(institution.id).then(pages => {
        setCustomPages(pages.filter(p => p.show_in_menu));
      });
    }
  }, [institution?.id]);

  if (!institution) return null;

  // Filter out disabled modules
  const isModuleActive = (url: string): boolean => {
    if (url === 'admission' && !institution.modules?.admission) return false;
    if (url === 'results' && !institution.modules?.results) return false;
    if (url === 'gallery' && !institution.modules?.gallery) return false;
    if (url.startsWith('page/') && !institution.modules?.customPages) return false;
    return true;
  };

  const activeMenuItems = menuItems.filter(m => m.enabled && isModuleActive(m.url));

  return (
    <nav className="bg-[#0a5c9e] text-white shadow-md sticky top-0 z-40" aria-label="প্রধান নেভিগেশন মেনু">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-12">
          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-1 xl:space-x-2 overflow-x-auto py-1">
            {activeMenuItems.map((item) => {
              const to = item.url ? `/${institution.slug}/${item.url}` : `/${institution.slug}`;
              const label = lang === 'en' && item.title_en ? item.title_en : item.title_bn;
              return (
                <NavLink
                  key={item.id}
                  to={to}
                  end={item.url === ''}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`
                  }
                >
                  {label}
                </NavLink>
              );
            })}

            {/* Custom pages marked to show in menu */}
            {institution.modules?.customPages &&
              customPages.map((page) => (
                <NavLink
                  key={page.id}
                  to={`/${institution.slug}/page/${page.slug}`}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`
                  }
                >
                  {lang === 'en' && page.title_en ? page.title_en : page.title_bn}
                </NavLink>
              ))}
          </div>

          {/* Quick Apply / Tracker Link on Desktop */}
          {institution.modules?.admission && institution.is_admission_open && (
            <div className="hidden lg:flex items-center gap-2">
              <NavLink
                to={`/${institution.slug}/admission`}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-xs transition-colors whitespace-nowrap"
              >
                {t.admission.submitApplication}
              </NavLink>
            </div>
          )}

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <span className="text-sm font-medium text-white/90">
              মেনু ব্রাউজ করুন
            </span>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-md text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
              aria-expanded={mobileMenuOpen}
              aria-label="মোবাইল মেনু খুলুন বা বন্ধ করুন"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#084b81] border-t border-sky-800/60 px-4 pt-2 pb-4 space-y-1">
          {activeMenuItems.map((item) => {
            const to = item.url ? `/${institution.slug}/${item.url}` : `/${institution.slug}`;
            const label = lang === 'en' && item.title_en ? item.title_en : item.title_bn;
            return (
              <NavLink
                key={item.id}
                to={to}
                end={item.url === ''}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#0a5c9e] font-semibold'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            );
          })}

          {institution.modules?.customPages &&
            customPages.map((page) => (
              <NavLink
                key={page.id}
                to={`/${institution.slug}/page/${page.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#0a5c9e] font-semibold'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {lang === 'en' && page.title_en ? page.title_en : page.title_bn}
              </NavLink>
            ))}

          {institution.modules?.admission && institution.is_admission_open && (
            <div className="pt-2 border-t border-sky-700/50">
              <NavLink
                to={`/${institution.slug}/admission`}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-3 rounded-md shadow-xs"
              >
                {t.admission.submitApplication}
              </NavLink>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
