import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getAuditLogs } from '../../lib/data-service';
import { AuditLog } from '../../types';
import { formatDateTimeBn } from '../../lib/format';
import { History } from 'lucide-react';

export const AdminAuditLogsPage: React.FC = () => {
  const { institution } = useInstitution();
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (institution?.id) {
      getAuditLogs(institution.id).then(setLogs);
    }
  }, [institution?.id]);

  if (!institution) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <History className="w-5 h-5 text-[#0a5c9e]" /> অডিট লগ
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">সকল প্রশাসনিক পরিবর্তনের অপরিবর্তনীয় ইতিহাস।</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5 font-semibold">সময়</th>
              <th className="p-3.5 font-semibold">ব্যবহারকারী</th>
              <th className="p-3.5 font-semibold">অ্যাকশন</th>
              <th className="p-3.5 font-semibold">কালেকশন</th>
              <th className="p-3.5 font-semibold">বিবরণ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap">
                  {formatDateTimeBn(log.timestamp, institution.digit_style || 'bn')}
                </td>
                <td className="p-3.5 font-mono text-slate-700">{log.email}</td>
                <td className="p-3.5 font-semibold text-[#0a5c9e]">{log.action}</td>
                <td className="p-3.5 font-mono text-slate-600">{log.collection}</td>
                <td className="p-3.5 text-slate-600">{log.details || log.docId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
