import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInstitution } from '../../context/InstitutionContext';
import { getCustomPages } from '../../lib/data-service';
import { CustomPage } from '../../types';
import { sanitizeHtml } from '../../lib/sanitize';
import { ArrowLeft, FileText } from 'lucide-react';

export const CustomContentPage: React.FC = () => {
  const { pageSlug } = useParams<{ pageSlug: string }>();
  const { institution, lang } = useInstitution();
  const [page, setPage] = useState<CustomPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (institution?.id && pageSlug) {
      setLoading(true);
      getCustomPages(institution.id, false)
        .then(pages => {
          const found = pages.find(p => p.slug === pageSlug && p.published);
          setPage(found || null);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id, pageSlug]);

  if (!institution) return null;

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-slate-500">
        পৃষ্ঠাটি লোড হচ্ছে...
      </div>
    );
  }

  if (!page) {
    return (
      <div className="bg-white rounded-xl p-12 text-center border border-slate-200 max-w-2xl mx-auto space-y-3">
        <h2 className="text-lg font-bold text-slate-800">পৃষ্ঠাটি খুঁজে পাওয়া যায়নি</h2>
        <p className="text-xs text-slate-500">
          অনুরোধকৃত পেজটি অপ্রকাশিত অথবা বিদ্যমান নেই।
        </p>
        <Link
          to={`/${institution.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-[#0a5c9e] font-semibold hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>হোমপেজে ফিরে যান</span>
        </Link>
      </div>
    );
  }

  const cleanBody = sanitizeHtml(page.body);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/${institution.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] hover:text-[#084b81]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>হোমে ফিরে যান</span>
        </Link>
      </div>

      <article className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 md:p-10 space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug">
            {lang === 'en' && page.title_en ? page.title_en : page.title_bn}
          </h1>
        </div>

        <div
          className="tiptap-content text-slate-800 text-sm md:text-base leading-relaxed"
          dangerouslySetInnerHTML={{ __html: cleanBody }}
        />
      </article>
    </div>
  );
};
