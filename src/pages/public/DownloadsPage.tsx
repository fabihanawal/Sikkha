import React, { useState, useEffect } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getDocuments, incrementDocumentDownload } from '../../lib/data-service';
import { DocumentItem } from '../../types';
import { Download, FileText, FolderDown, ArrowDownToLine, Tag } from 'lucide-react';

export const DownloadsPage: React.FC = () => {
  const { institution, t } = useInstitution();
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (institution?.id) {
      setLoading(true);
      getDocuments(institution.id, true)
        .then(data => {
          setDocs(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [institution?.id]);

  if (!institution) return null;

  const handleDownload = async (docItem: DocumentItem) => {
    await incrementDocumentDownload(institution.id, docItem.id);
    setDocs(prev =>
      prev.map(d => d.id === docItem.id ? { ...d, download_count: d.download_count + 1 } : d)
    );
  };

  const categories = [
    { key: 'syllabus', label: t.downloads.syllabus },
    { key: 'routine', label: t.downloads.routine },
    { key: 'forms', label: t.downloads.forms },
    { key: 'notices', label: t.downloads.notices },
  ] as const;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0a5c9e] mb-1">
          <FolderDown className="w-4 h-4" />
          <span>ডাউনলোড আর্কাইভ</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {t.downloads.title}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          সিলেবাস, রুটিন, ফরম ও অফিস আদেশের পিডিএফ ফাইল ডাউনলোড করুন।
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-500">
          ফাইল তালিকা লোড হচ্ছে...
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => {
            const catDocs = docs.filter(d => d.category === cat.key);
            if (catDocs.length === 0) return null;

            return (
              <div key={cat.key} className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 p-4 flex items-center justify-between">
                  <h2 className="font-bold text-sm text-[#0a5c9e] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-sky-600" />
                    <span>{cat.label}</span>
                  </h2>
                  <span className="text-xs text-slate-400 font-medium font-mono">
                    {catDocs.length} টি ফাইল
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {catDocs.map((docItem) => (
                    <div
                      key={docItem.id}
                      className="p-4 hover:bg-sky-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#0a5c9e] flex items-center justify-center shrink-0 mt-0.5">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xs md:text-sm font-semibold text-slate-800 leading-snug">
                            {docItem.title_bn}
                          </h3>
                          <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1 font-mono">
                            <span>{docItem.file_size || 'PDF'}</span>
                            <span>·</span>
                            <span>{docItem.download_count} {t.downloads.downloadCount}</span>
                          </div>
                        </div>
                      </div>

                      <a
                        href={docItem.file_url || '#'}
                        download={docItem.file_name}
                        onClick={() => handleDownload(docItem)}
                        className="self-end sm:self-center inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-xs transition-colors shrink-0"
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>{t.common.download}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
