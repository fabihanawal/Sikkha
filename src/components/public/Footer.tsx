import React from 'react';
import { Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { InstitutionLogo } from '../common/InstitutionLogo';
import { Phone, Mail, MapPin, Globe, ExternalLink, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { institution, lang, t } = useInstitution();

  if (!institution) return null;

  return (
    <footer className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800 text-sm">
      {/* Upper Footer: Info & Quick Links */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Col 1: Brand & Disclaimer */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <InstitutionLogo
              name={institution.name_bn}
              logoUrl={institution.logo_url}
              size="md"
              className="bg-slate-800 border-slate-700"
            />
            <div>
              <h3 className="font-bold text-white text-base leading-tight">
                {lang === 'en' && institution.name_en ? institution.name_en : institution.name_bn}
              </h3>
              <p className="text-xs text-slate-400">
                ইআইআইএন: {institution.eiin || 'N/A'}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {institution.footer_disclaimer ||
              'এই ওয়েবসাইটে প্রকাশিত সকল নোটিশ ও তথ্য সংশ্লিষ্ট প্রতিষ্ঠান কর্তৃপক্ষের অনুমোদনক্রমে প্রকাশিত। অননুমোদিত অনুলিপি শাস্তিযোগ্য অপরাধ।'}
          </p>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4 border-b border-slate-800 pb-2">
            গুরুত্বপূর্ণ লিংক
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link to={`/${institution.slug}`} className="hover:text-white transition-colors">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link to={`/${institution.slug}/notices`} className="hover:text-white transition-colors">
                {t.nav.notices}
              </Link>
            </li>
            <li>
              <Link to={`/${institution.slug}/about`} className="hover:text-white transition-colors">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to={`/${institution.slug}/teachers`} className="hover:text-white transition-colors">
                {t.nav.teachers}
              </Link>
            </li>
            <li>
              <Link to={`/${institution.slug}/admission`} className="hover:text-white transition-colors">
                {t.nav.admission}
              </Link>
            </li>
            <li>
              <Link to={`/${institution.slug}/admission/status`} className="hover:text-white transition-colors">
                {t.nav.statusTracker}
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Official Portals */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4 border-b border-slate-800 pb-2">
            সরকারি ও বোর্ড পোর্টাল
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <a
                href="https://moedu.gov.bd"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>শিক্ষা মন্ত্রণালয় (MoEdu)</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            </li>
            <li>
              <a
                href="https://dshe.gov.bd"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (DSHE)</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            </li>
            <li>
              <a
                href="https://eboardresults.com"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>শিক্ষা বোর্ড ফলাফল পোর্টাল</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            </li>
            <li>
              <a
                href="https://bangladesh.gov.bd"
                target="_blank"
                rel="noreferrer noopener"
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>জাতীয় তথ্য বাতায়ন (Bangladesh.gov.bd)</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            </li>
          </ul>
        </div>

        {/* Col 4: Contact & Socials */}
        <div className="space-y-3">
          <h4 className="text-white font-semibold text-sm mb-4 border-b border-slate-800 pb-2">
            যোগাযোগের ঠিকানা
          </h4>
          <div className="flex items-start gap-2 text-xs">
            <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>{institution.address}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Phone className="w-4 h-4 text-sky-400 shrink-0" />
            <a href={`tel:${institution.phone}`} className="hover:text-white">
              {institution.phone}
            </a>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Mail className="w-4 h-4 text-sky-400 shrink-0" />
            <a href={`mailto:${institution.email}`} className="hover:text-white">
              {institution.email}
            </a>
          </div>

          {/* Social links */}
          {institution.socials && (
            <div className="pt-2 flex items-center gap-3">
              {institution.socials.facebook && (
                <a
                  href={institution.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 hover:bg-sky-600 flex items-center justify-center text-white transition-colors"
                  aria-label="ফেসবুক পেজ"
                >
                  f
                </a>
              )}
              {institution.socials.youtube && (
                <a
                  href={institution.socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-800 hover:bg-rose-600 flex items-center justify-center text-white transition-colors text-xs font-bold"
                  aria-label="ইউটিউব চ্যানেল"
                >
                  yt
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto">
        <p>
          &copy; {new Date().getFullYear()} {institution.name_bn}। সর্বস্বত্ব সংরক্ষিত।
        </p>
        <p className="flex items-center gap-1.5 mt-2 sm:mt-0 text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
          <span>Powered by <strong>ShikkhaSetu Platform</strong> (Bangladesh)</span>
        </p>
      </div>
    </footer>
  );
};
