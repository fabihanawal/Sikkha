import React, { useEffect, useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import {
  getHomeSections,
  updateHomeSections,
  getServiceGroups,
  saveServiceGroups,
  getEmergencyNumbers,
  saveEmergencyNumbers,
  getPromos,
  savePromos
} from '../../lib/data-service';
import { HomeSection, ServiceGroup, EmergencyNumber, PromoItem } from '../../types';
import { ArrowUp, ArrowDown, Eye, EyeOff, Save, Plus, Trash2 } from 'lucide-react';

export const AdminHomeBuilderPage: React.FC = () => {
  const { institution, showToast } = useInstitution();
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [services, setServices] = useState<ServiceGroup[]>([]);
  const [emergency, setEmergency] = useState<EmergencyNumber[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [activeTab, setActiveTab] = useState<'sections' | 'services' | 'emergency' | 'promos'>('sections');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!institution?.id) return;
    Promise.all([
      getHomeSections(institution.id),
      getServiceGroups(institution.id),
      getEmergencyNumbers(institution.id),
      getPromos(institution.id)
    ]).then(([sec, srv, em, prm]) => {
      setSections(sec);
      setServices(srv);
      setEmergency(em);
      setPromos(prm);
    });
  }, [institution?.id]);

  if (!institution) return null;

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setSections(copy.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const handleSaveSections = async () => {
    setSaving(true);
    try {
      await updateHomeSections(institution.id, sections);
      showToast('হোম পেজের সেকশন ক্রম সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveServices = async () => {
    setSaving(true);
    try {
      await saveServiceGroups(institution.id, services);
      showToast('সেবা গ্রুপসমূহ সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmergency = async () => {
    setSaving(true);
    try {
      await saveEmergencyNumbers(institution.id, emergency);
      showToast('জরুরি নম্বর তালিকা সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePromos = async () => {
    setSaving(true);
    try {
      await savePromos(institution.id, promos);
      showToast('অর্জন ও প্রোমো স্লাইড সংরক্ষণ করা হয়েছে', 'success');
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">হোম পেজ বিল্ডার</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          হোম পেজের সেকশনগুলোর ক্রম, দৃশ্যমানতা এবং ভেতরের তথ্য নিয়ন্ত্রণ করুন।
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg w-fit text-xs">
        {[
          { key: 'sections', label: 'সেকশন ক্রম' },
          { key: 'services', label: 'সেবা গ্রুপ' },
          { key: 'emergency', label: 'জরুরি নম্বর' },
          { key: 'promos', label: 'অর্জন ও প্রোমো' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.key ? 'bg-white text-[#0a5c9e] font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sections Order Tab */}
      {activeTab === 'sections' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {sections.map((sec, idx) => (
              <div key={sec.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-xs font-mono text-slate-400 w-6">{idx + 1}.</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                    <input
                      type="text"
                      value={sec.title_bn}
                      onChange={(e) => setSections(prev => prev.map(s => s.id === sec.id ? { ...s, title_bn: e.target.value } : s))}
                      className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md"
                      aria-label="বাংলা শিরোনাম"
                    />
                    <input
                      type="text"
                      value={sec.title_en}
                      onChange={(e) => setSections(prev => prev.map(s => s.id === sec.id ? { ...s, title_en: e.target.value } : s))}
                      className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md"
                      aria-label="English Title"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setSections(prev => prev.map(s => s.id === sec.id ? { ...s, visible: !s.visible } : s))}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 border ${
                      sec.visible ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{sec.visible ? 'দৃশ্যমান' : 'লুকানো'}</span>
                  </button>
                  <button
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
                    aria-label="উপরে নিন"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="p-1.5 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
                    aria-label="নিচে নিন"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleSaveSections}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              <span>সংরক্ষণ করুন</span>
            </button>
          </div>
        </div>
      )}

      {/* Services Editor Tab */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          {services.map((grp, gIdx) => (
            <div key={grp.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <input
                    value={grp.title_bn}
                    onChange={(e) => setServices(prev => prev.map((g, i) => i === gIdx ? { ...g, title_bn: e.target.value } : g))}
                    placeholder="গ্রুপ শিরোনাম (বাংলা)"
                    className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md font-semibold"
                  />
                  <input
                    value={grp.title_en}
                    onChange={(e) => setServices(prev => prev.map((g, i) => i === gIdx ? { ...g, title_en: e.target.value } : g))}
                    placeholder="Group Title (EN)"
                    className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md"
                  />
                </div>
                <button
                  onClick={() => setServices(prev => prev.filter((_, i) => i !== gIdx))}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md"
                  aria-label="গ্রুপ মুছুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 pl-2 border-l border-slate-200">
                {grp.items.map((item, iIdx) => (
                  <div key={iIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      value={item.label_bn}
                      onChange={(e) => setServices(prev => prev.map((g, gi) => gi === gIdx ? {
                        ...g,
                        items: g.items.map((it, ii) => ii === iIdx ? { ...it, label_bn: e.target.value } : it)
                      } : g))}
                      placeholder="লিংক নাম"
                      className="sm:col-span-5 px-2.5 py-1 text-xs border border-slate-200 rounded"
                    />
                    <input
                      value={item.url}
                      onChange={(e) => setServices(prev => prev.map((g, gi) => gi === gIdx ? {
                        ...g,
                        items: g.items.map((it, ii) => ii === iIdx ? { ...it, url: e.target.value } : it)
                      } : g))}
                      placeholder="/admission"
                      className="sm:col-span-6 px-2.5 py-1 text-xs border border-slate-200 rounded font-mono"
                    />
                    <button
                      onClick={() => setServices(prev => prev.map((g, gi) => gi === gIdx ? {
                        ...g,
                        items: g.items.filter((_, ii) => ii !== iIdx)
                      } : g))}
                      className="sm:col-span-1 text-rose-500 hover:text-rose-700 justify-self-end"
                      aria-label="আইটেম মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => setServices(prev => prev.map((g, gi) => gi === gIdx ? {
                    ...g,
                    items: [...g.items, { label_bn: 'নতুন লিংক', label_en: 'New Link', url: '/notices' }]
                  } : g))}
                  className="text-xs text-[#0a5c9e] font-semibold flex items-center gap-1 pt-1"
                >
                  <Plus className="w-3.5 h-3.5" /> লিংক যোগ করুন
                </button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setServices(prev => [...prev, {
                id: `sg-${Date.now()}`,
                title_bn: 'নতুন সেবা গ্রুপ',
                title_en: 'New Service Group',
                icon: 'BookOpen',
                items: [{ label_bn: 'উদাহরণ লিংক', label_en: 'Example', url: '/notices' }]
              }])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] bg-white border border-slate-300 px-3 py-2 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" /> নতুন গ্রুপ
            </button>
            <button
              onClick={handleSaveServices}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </div>
      )}

      {/* Emergency Numbers Tab */}
      {activeTab === 'emergency' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          {emergency.map((em, idx) => (
            <div key={em.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                value={em.label_bn}
                onChange={(e) => setEmergency(prev => prev.map((x, i) => i === idx ? { ...x, label_bn: e.target.value } : x))}
                className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                placeholder="লেবেল"
              />
              <input
                value={em.number}
                onChange={(e) => setEmergency(prev => prev.map((x, i) => i === idx ? { ...x, number: e.target.value } : x))}
                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono"
                placeholder="নম্বর"
              />
              <select
                value={em.tone}
                onChange={(e) => setEmergency(prev => prev.map((x, i) => i === idx ? { ...x, tone: e.target.value as 'danger' | 'brand' } : x))}
                className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                <option value="brand">নীল (সাধারণ)</option>
                <option value="danger">লাল (জরুরি)</option>
              </select>
              <button
                onClick={() => setEmergency(prev => prev.filter((_, i) => i !== idx))}
                className="sm:col-span-1 text-rose-500 hover:text-rose-700 justify-self-end"
                aria-label="মুছুন"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              onClick={() => setEmergency(prev => [...prev, {
                id: `em-${Date.now()}`,
                label_bn: 'নতুন নম্বর',
                label_en: 'New Number',
                number: '৯৯৯',
                tone: 'brand'
              }])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] border border-slate-300 px-3 py-1.5 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" /> নম্বর যোগ করুন
            </button>
            <button
              onClick={handleSaveEmergency}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </div>
      )}

      {/* Promos Tab */}
      {activeTab === 'promos' && (
        <div className="space-y-4">
          {promos.map((p, idx) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">প্রোমো আইটেম #{idx + 1}</span>
                <button
                  onClick={() => setPromos(prev => prev.filter((_, i) => i !== idx))}
                  className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                  aria-label="মুছুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                value={p.title_bn}
                onChange={(e) => setPromos(prev => prev.map((x, i) => i === idx ? { ...x, title_bn: e.target.value } : x))}
                placeholder="শিরোনাম"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md"
              />
              <textarea
                rows={2}
                value={p.text_bn}
                onChange={(e) => setPromos(prev => prev.map((x, i) => i === idx ? { ...x, text_bn: e.target.value } : x))}
                placeholder="সংক্ষিপ্ত বিবরণ"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={p.image_url}
                  onChange={(e) => setPromos(prev => prev.map((x, i) => i === idx ? { ...x, image_url: e.target.value } : x))}
                  placeholder="ছবির URL"
                  className="px-2.5 py-1.5 border border-slate-300 rounded-md"
                />
                <input
                  value={p.button_label_bn}
                  onChange={(e) => setPromos(prev => prev.map((x, i) => i === idx ? { ...x, button_label_bn: e.target.value } : x))}
                  placeholder="বাটন লেখা"
                  className="px-2.5 py-1.5 border border-slate-300 rounded-md"
                />
                <input
                  value={p.button_url}
                  onChange={(e) => setPromos(prev => prev.map((x, i) => i === idx ? { ...x, button_url: e.target.value } : x))}
                  placeholder="/results"
                  className="px-2.5 py-1.5 border border-slate-300 rounded-md font-mono"
                />
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPromos(prev => [...prev, {
                id: `pr-${Date.now()}`,
                title_bn: 'নতুন অর্জন',
                title_en: 'New Achievement',
                text_bn: 'বিস্তারিত তথ্য লিখুন।',
                text_en: '',
                image_url: '/demo/gallery-3.svg',
                button_label_bn: 'বিস্তারিত দেখুন',
                button_label_en: 'View Details',
                button_url: '/results'
              }])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0a5c9e] bg-white border border-slate-300 px-3 py-2 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" /> নতুন প্রোমো
            </button>
            <button
              onClick={handleSavePromos}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" /> সংরক্ষণ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
