import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getContactMessages, markMessageRead, deleteMessage } from '../../lib/data-service';
import { ContactMessage } from '../../types';
import { formatDateTimeBn } from '../../lib/format';
import { Mail, Check, Trash2 } from 'lucide-react';

export const AdminMessagesPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const load = () => {
    if (!institution?.id) return;
    getContactMessages(institution.id).then(setMessages);
  };

  useEffect(load, [institution?.id]);

  if (!institution) return null;

  const handleRead = async (id: string) => {
    await markMessageRead(institution.id, id);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('বার্তাটি মুছে ফেলতে চান?')) return;
    await deleteMessage(institution.id, id);
    showToast('বার্তা মুছে ফেলা হয়েছে', 'success');
    load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ইনবক্স বার্তা</h1>
        <p className="text-xs text-slate-500 mt-0.5">যোগাযোগ ফরম থেকে প্রাপ্ত অভিভাবক ও দর্শনার্থীদের বার্তা।</p>
      </div>

      <div className="space-y-3">
        {messages.map(m => (
          <div
            key={m.id}
            className={`bg-white rounded-xl border p-5 space-y-2 text-xs ${
              m.read ? 'border-slate-200' : 'border-sky-300 bg-sky-50/20'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mail className={`w-4 h-4 ${m.read ? 'text-slate-400' : 'text-[#0a5c9e]'}`} />
                <span className="font-bold text-slate-900">{m.name}</span>
                <span className="text-slate-400 font-mono">· {m.phone}</span>
                {m.email && <span className="text-slate-400">· {m.email}</span>}
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {formatDateTimeBn(m.created_at, institution.digit_style || 'bn')}
              </span>
            </div>
            <p className="text-slate-700 leading-relaxed pt-1">{m.message}</p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              {!m.read && (
                <button
                  onClick={() => handleRead(m.id)}
                  className="inline-flex items-center gap-1 text-[#0a5c9e] hover:bg-sky-50 px-2.5 py-1 rounded font-semibold"
                >
                  <Check className="w-3.5 h-3.5" /> পঠিত হিসেবে চিহ্নিত করুন
                </button>
              )}
              <button
                onClick={() => handleDelete(m.id)}
                className="inline-flex items-center gap-1 text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" /> মুছুন
              </button>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            কোনো বার্তা পাওয়া যায়নি।
          </div>
        )}
      </div>
    </div>
  );
};
