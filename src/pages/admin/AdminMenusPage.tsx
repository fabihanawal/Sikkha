import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { getMenuItems, saveMenuItems } from '../../lib/data-service';
import { MenuItem } from '../../types';
import { ArrowUp, ArrowDown, Plus, Trash2, Save } from 'lucide-react';

export const AdminMenusPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (institution?.id) {
      getMenuItems(institution.id).then(setItems);
    }
  }, [institution?.id]);

  if (!institution) return null;

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setItems(copy.map((m, i) => ({ ...m, order: i + 1 })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveMenuItems(institution.id, items);
      showToast('মেনু ক্রম সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">মেনু সাজানো</h1>
          <p className="text-xs text-slate-500 mt-0.5">পাবলিক ওয়েবসাইটের প্রধান নেভিগেশন মেনু নিয়ন্ত্রণ করুন।</p>
        </div>
        <button
          onClick={() => setItems(prev => [...prev, {
            id: `m-${Date.now()}`,
            title_bn: 'নতুন মেনু',
            title_en: 'New Link',
            url: 'notices',
            is_custom: true,
            enabled: true,
            order: prev.length + 1
          }])}
          className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" /> কাস্টম লিংক
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {items.map((item, idx) => (
          <div key={item.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
            <input
              type="checkbox"
              checked={item.enabled}
              onChange={(e) => setItems(prev => prev.map(m => m.id === item.id ? { ...m, enabled: e.target.checked } : m))}
              aria-label="সক্রিয়"
            />
            <input
              value={item.title_bn}
              onChange={(e) => setItems(prev => prev.map(m => m.id === item.id ? { ...m, title_bn: e.target.value } : m))}
              className="px-2.5 py-1.5 border border-slate-300 rounded-md flex-1"
              placeholder="নাম (বাংলা)"
            />
            <input
              value={item.title_en}
              onChange={(e) => setItems(prev => prev.map(m => m.id === item.id ? { ...m, title_en: e.target.value } : m))}
              className="px-2.5 py-1.5 border border-slate-300 rounded-md flex-1"
              placeholder="Name (EN)"
            />
            <input
              value={item.url}
              onChange={(e) => setItems(prev => prev.map(m => m.id === item.id ? { ...m, url: e.target.value } : m))}
              className="px-2.5 py-1.5 border border-slate-300 rounded-md font-mono w-full sm:w-36"
              placeholder="slug"
            />
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 border border-slate-200 rounded disabled:opacity-40"><ArrowUp className="w-3.5 h-3.5" /></button>
              <button onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 border border-slate-200 rounded disabled:opacity-40"><ArrowDown className="w-3.5 h-3.5" /></button>
              {item.is_custom && (
                <button onClick={() => setItems(prev => prev.filter(m => m.id !== item.id))} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
              )}
            </div>
          </div>
        ))}
        <div className="p-4 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white font-semibold text-xs px-4 py-2 rounded-lg"
          >
            <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
