import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Institution } from '../types';
import { bn } from '../i18n/bn';
import { en } from '../i18n/en';
import { lookupInstitutionBySlug, getInstitutionById } from '../lib/tenant';

export type Language = 'bn' | 'en';
export type FontSize = 'sm' | 'md' | 'lg';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface InstitutionContextType {
  institution: Institution | null;
  loading: boolean;
  error: string | null;
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof bn;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  loadInstitutionBySlug: (slug: string) => Promise<Institution | null>;
  refreshInstitution: () => Promise<void>;
}

const InstitutionContext = createContext<InstitutionContextType | undefined>(undefined);

export const InstitutionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('shikkha_lang') as Language) || 'bn';
  });
  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    return (localStorage.getItem('shikkha_fontsize') as FontSize) || 'md';
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    return localStorage.getItem('shikkha_high_contrast') === 'true';
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('shikkha_lang', newLang);
  };

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    localStorage.setItem('shikkha_fontsize', size);
  };

  const toggleHighContrast = () => {
    setHighContrast(prev => {
      const next = !prev;
      localStorage.setItem('shikkha_high_contrast', String(next));
      return next;
    });
  };

  // Sync high contrast to <html> class
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  // Sync font size
  useEffect(() => {
    document.documentElement.classList.remove('text-sm', 'text-base', 'text-lg');
    if (fontSize === 'sm') document.documentElement.classList.add('text-sm');
    if (fontSize === 'lg') document.documentElement.classList.add('text-lg');
  }, [fontSize]);

  // Sync theme colors when institution changes
  useEffect(() => {
    if (institution?.theme) {
      document.documentElement.style.setProperty('--brand', institution.theme.brand);
      document.documentElement.style.setProperty('--accent', institution.theme.accent);
      document.documentElement.style.setProperty('--soft', institution.theme.soft);
      document.documentElement.style.setProperty('--danger', institution.theme.danger);
    }
  }, [institution]);

  // SEO & JSON-LD schema updater
  useEffect(() => {
    if (institution) {
      const title = `${institution.name_bn} | ${institution.name_en || ''}`;
      document.title = title;

      // Update meta tags
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', `${institution.name_bn}, ${institution.address}। ইআইআইএন: ${institution.eiin || 'N/A'}`);
      }

      // JSON-LD EducationalOrganization structured data
      const existingScript = document.getElementById('educational-org-jsonld');
      if (existingScript) {
        existingScript.remove();
      }

      const script = document.createElement('script');
      script.id = 'educational-org-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        'name': institution.name_bn,
        'alternateName': institution.name_en,
        'url': window.location.href,
        'logo': institution.logo_url || window.location.origin + '/demo/school-logo.svg',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': institution.address,
          'addressLocality': institution.district,
          'addressRegion': institution.division,
          'addressCountry': 'BD'
        },
        'telephone': institution.phone,
        'email': institution.email
      });
      document.head.appendChild(script);
    }
  }, [institution]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const loadInstitutionBySlug = useCallback(async (slug: string): Promise<Institution | null> => {
    setLoading(true);
    setError(null);
    try {
      const instId = await lookupInstitutionBySlug(slug);
      if (!instId) {
        setError('প্রতিষ্ঠানটি খুঁজে পাওয়া যায়নি');
        setInstitution(null);
        return null;
      }
      const data = await getInstitutionById(instId);
      if (!data) {
        setError('প্রতিষ্ঠানের তথ্য পাওয়া যায়নি');
        setInstitution(null);
        return null;
      }
      setInstitution(data);
      return data;
    } catch (err) {
      console.error(err);
      setError('তথ্য লোড করতে সমস্যা হয়েছে');
      setInstitution(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshInstitution = async () => {
    if (institution?.id) {
      const fresh = await getInstitutionById(institution.id);
      if (fresh) setInstitution(fresh);
    }
  };

  const t = lang === 'en' ? en : bn;

  return (
    <InstitutionContext.Provider
      value={{
        institution,
        loading,
        error,
        lang,
        setLang,
        t,
        fontSize,
        setFontSize,
        highContrast,
        toggleHighContrast,
        toasts,
        showToast,
        dismissToast,
        loadInstitutionBySlug,
        refreshInstitution
      }}
    >
      {children}
    </InstitutionContext.Provider>
  );
};

export function useInstitution() {
  const context = useContext(InstitutionContext);
  if (!context) {
    throw new Error('useInstitution must be used within an InstitutionProvider');
  }
  return context;
}
