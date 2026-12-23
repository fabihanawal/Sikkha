import React, { useState } from 'react';
import { Institution, PlatformConfig } from '../../types';
import { saveInstitutionDomains, saveInstitutionShortCode, isSubdomainCapableBaseDomain } from '../../lib/data-service';
import { normalizeHost, normalizeSubdomain } from '../../lib/tenant';
import {
  Globe,
  X,
  Copy,
  Check,
  ExternalLink,
  Save,
  Share2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  AlertTriangle
} from 'lucide-react';

interface DomainManagerModalProps {
  institution: Institution;
  platformConfig: PlatformConfig;
  onClose: () => void;
  onSaved: (updated: Partial<Institution>) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const DomainManagerModal: React.FC<DomainManagerModalProps> = ({
  institution,
  platformConfig,
  onClose,
  onSaved,
  showToast
}) => {
  const [shortCode, setShortCode] = useState(institution.short_code || '');
  const [subdomain, setSubdomain] = useState(institution.subdomain || institution.slug);
  const [customDomain, setCustomDomain] = useState(institution.custom_domain || '');
  const [status, setStatus] = useState<'pending' | 'active' | 'disabled'>(
    institution.domain_status || 'pending'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showDns, setShowDns] = useState(false);

  const cleanShortCode = normalizeSubdomain(shortCode);
  const cleanSub = normalizeSubdomain(subdomain || institution.slug);
  const cleanCustom = customDomain.trim() ? normalizeHost(customDomain) : '';
  const baseDomain = normalizeHost(platformConfig.base_domain) || 'shikkhasetu.bd';
  const canUseSubdomains = isSubdomainCapableBaseDomain(baseDomain);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const livePortalUrl = `${origin}/${cleanShortCode || institution.slug}`;
  const fullSlugUrl = `${origin}/${institution.slug}`;
  const adminUrl = `${origin}/admin/${institution.slug}`;
  const subdomainUrl = cleanSub && canUseSubdomains ? `https://${cleanSub}.${baseDomain}` : '';
  const customDomainUrl = cleanCustom ? `https://${cleanCustom}` : '';
  const primaryShareUrl = cleanCustom && status === 'active'
    ? customDomainUrl
    : subdomainUrl && status === 'active'
      ? subdomainUrl
      : livePortalUrl;

  const shareMessage = [
    `${institution.name_bn}-এর ওয়েবসাইট পোর্টাল লিংক:`,
    `পাবলিক ওয়েবসাইট (বর্তমানে সক্রিয়): ${livePortalUrl}`,
    cleanShortCode && cleanShortCode !== institution.slug ? `বিকল্প পূর্ণ লিংক: ${fullSlugUrl}` : '',
    subdomainUrl ? `সাবডোমেইন ঠিকানা: ${subdomainUrl}` : '',
    customDomainUrl ? `কাস্টম ডোমেইন ঠিকানা: ${customDomainUrl}` : '',
    `অ্যাডমিন প্যানেল: ${adminUrl}`
  ].filter(Boolean).join('\n');

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} কপি করা হয়েছে`, 'success');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast('কপি করা যায়নি, অনুগ্রহ করে ম্যানুয়ালি কপি করুন', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!cleanSub && !cleanCustom) {
      setError('অন্তত একটি সাবডোমেইন অথবা কাস্টম ডোমেইন প্রদান করুন।');
      return;
    }
    setSaving(true);
    try {
      const updated = await saveInstitutionDomains({
        institutionId: institution.id,
        slug: institution.slug,
        oldSubdomain: institution.subdomain,
        oldCustomDomain: institution.custom_domain,
        subdomain: cleanSub,
        customDomain: cleanCustom,
        status,
        baseDomain
      });
      const savedShortCode = await saveInstitutionShortCode(
        institution.id,
        institution.slug,
        institution.short_code,
        cleanShortCode
      );
      onSaved({ ...updated, short_code: savedShortCode });
      showToast('সংক্ষিপ্ত লিংক ও ডোমেইন সফলভাবে সংরক্ষিত হয়েছে', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ডোমেইন সংরক্ষণে সমস্যা হয়েছে';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 space-y-5 text-xs shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0a5c9e]" />
            ডোমেইন ও সাবডোমেইন ব্যবস্থাপনা — {institution.name_bn}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            নিজস্ব ডোমেইন যুক্ত না হওয়া পর্যন্ত সাবডোমেইন বা বর্তমান পোর্টাল লিংক প্রতিষ্ঠান কর্তৃপক্ষকে সরবরাহ করুন।
          </p>
        </div>
        <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
          <X className="w-5 h-5" />
        </button>
      </div>

      {!canUseSubdomains && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg p-3 leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">সতর্কতা: <code>{baseDomain}</code>-এর অধীনে সাবডোমেইন কাজ করে না</p>
            <p className="text-[11px] mt-0.5">
              ফ্রি <code>*.vercel.app</code> ডোমেইনের ওপর দ্বিতীয় স্তরের সাবডোমেইন (যেমন <code>01.sikkha-pink.vercel.app</code>) Vercel সমর্থন করে না, তাই ব্রাউজারে <code>ERR_CONNECTION_CLOSED</code> দেখায়। সাবডোমেইন চালু করতে সুপার অ্যাডমিনের <strong>"বেস ডোমেইন"</strong> সেটিংসে একটি নিজস্ব মূল ডোমেইন (যেমন <code>yourdomain.com</code>) দিন। তার আগ পর্যন্ত নিচের <strong>তাৎক্ষণিক সক্রিয় পোর্টাল লিংক</strong> ব্যবহার করুন।
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Config Form */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5 space-y-1.5">
          <label className="space-y-1.5 block">
            <span className="font-bold text-emerald-900 block">
              সংক্ষিপ্ত আলাদা পাথ লিংক (এখনই সরাসরি কাজ করে — ডোমেইন কেনা ছাড়াই)
            </span>
            <div className="flex items-stretch">
              <span className="inline-flex items-center px-2.5 bg-emerald-100/70 border border-r-0 border-emerald-300 rounded-l-lg text-emerald-900 font-mono text-[11px] whitespace-nowrap">
                {origin}/
              </span>
              <input
                value={shortCode}
                onChange={e => setShortCode(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="যেমন: 01 বা 02"
                className="flex-1 min-w-0 px-3 py-2 bg-white border border-emerald-300 rounded-r-lg font-mono focus:outline-none focus:border-emerald-600"
              />
            </div>
            <p className="text-[11px] text-emerald-800">
              উদাহরণ: <code>01</code> লিখলে <strong>{origin}/01</strong> লিংকে সরাসরি এই প্রতিষ্ঠানের ওয়েবসাইট খুলবে। মূল লিংক (<code>/{institution.slug}</code>)-ও সচল থাকবে।
            </p>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="font-semibold text-slate-700 block">
              অস্থায়ী / প্ল্যাটফর্ম সাবডোমেইন
            </span>
            <div className="flex items-stretch">
              <input
                value={subdomain}
                onChange={e => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder={institution.slug}
                className="flex-1 min-w-0 px-3 py-2 border border-slate-300 rounded-l-lg font-mono focus:outline-none focus:border-[#0a5c9e]"
              />
              <span className="inline-flex items-center px-2.5 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg text-slate-600 font-mono text-[11px] whitespace-nowrap">
                .{baseDomain}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              {canUseSubdomains ? `প্রিভিউ: ${subdomainUrl || '—'}` : 'নিজস্ব মূল ডোমেইন যুক্ত হলেই সাবডোমেইন সক্রিয় হবে'}
            </p>
          </label>

          <label className="space-y-1.5 block">
            <span className="font-semibold text-slate-700 block">
              কাস্টম ডোমেইন নেম (ঐচ্ছিক)
            </span>
            <input
              value={customDomain}
              onChange={e => setCustomDomain(e.target.value)}
              placeholder="যেমন: namunahighschool.edu.bd"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#0a5c9e]"
            />
            <p className="text-[11px] text-slate-500">
              যুক্ত করলে <code className="font-mono text-slate-700">www.</code> সহ উভয় ঠিকানাই এই প্রতিষ্ঠানে নির্দেশ করবে।
            </p>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">ডোমেইন অবস্থা:</span>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as 'pending' | 'active' | 'disabled')}
              className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
            >
              <option value="pending">অপেক্ষমাণ (Pending DNS)</option>
              <option value="active">সক্রিয় (Active)</option>
              <option value="disabled">বন্ধ (Disabled)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'ডোমেইন সংরক্ষণ করুন'}
          </button>
        </div>
      </form>

      {/* Shareable Links Box */}
      <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-bold text-[#0a5c9e] flex items-center gap-1.5">
            <Share2 className="w-4 h-4" />
            কর্তৃপক্ষকে প্রদর্শনের জন্য প্রস্তুত লিংকসমূহ
          </h3>
          <button
            type="button"
            onClick={() => handleCopy('msg', shareMessage, 'পূর্ণাঙ্গ মেসেজ')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-sky-300 text-[#0a5c9e] rounded-md font-semibold hover:bg-sky-50"
          >
            {copiedKey === 'msg' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            হোয়াটসঅ্যাপ / ইমেইল মেসেজ কপি করুন
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 bg-white border border-sky-100 rounded-md px-3 py-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                তাৎক্ষণিক সক্রিয় পোর্টাল লিংক (Live Now)
              </span>
              <a
                href={livePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-slate-800 hover:text-[#0a5c9e] truncate block"
              >
                {livePortalUrl}
              </a>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('live', livePortalUrl, 'পোর্টাল লিংক')}
                className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                title="কপি করুন"
              >
                {copiedKey === 'live' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a
                href={livePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                title="নতুন ট্যাবে খুলুন"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {subdomainUrl && (
            <div className="flex items-center justify-between gap-2 bg-white border border-sky-100 rounded-md px-3 py-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-sky-700 block">
                  সাবডোমেইন ঠিকানা
                </span>
                <span className="font-mono text-slate-800 truncate block">{subdomainUrl}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('sub', subdomainUrl, 'সাবডোমেইন')}
                className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
                title="কপি করুন"
              >
                {copiedKey === 'sub' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          {customDomainUrl && (
            <div className="flex items-center justify-between gap-2 bg-white border border-sky-100 rounded-md px-3 py-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                  কাস্টম ডোমেইন ঠিকানা
                </span>
                <span className="font-mono text-slate-800 truncate block">{customDomainUrl}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('custom', customDomainUrl, 'কাস্টম ডোমেইন')}
                className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
                title="কপি করুন"
              >
                {copiedKey === 'custom' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          <p className="text-[11px] text-slate-600 pt-1">
            প্রধান প্রদর্শিত লিংক: <span className="font-mono font-semibold text-slate-900">{primaryShareUrl}</span>
          </p>
        </div>
      </div>

      {/* Collapsible DNS Setup Instructions */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDns(v => !v)}
          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-semibold text-slate-700 hover:bg-slate-100"
        >
          <span>DNS ও Vercel সংযোগ নির্দেশিকা (সাবডোমেইন / কাস্টম ডোমেইন)</span>
          {showDns ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showDns && (
          <div className="p-4 space-y-3 bg-white text-[11px] text-slate-700 leading-relaxed">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <p className="font-bold text-slate-900">১. সাবডোমেইনের জন্য (একবার সেট করলেই হবে)</p>
                <p>মূল ডোমেইন (<code className="font-mono">{baseDomain}</code>)-এর DNS প্যানেলে ওয়াইল্ডকার্ড রেকর্ড যুক্ত করুন:</p>
                <p className="font-mono bg-white border border-slate-200 rounded px-2 py-1">
                  Type: <strong>CNAME</strong> | Name: <strong>*</strong> | Value: <strong>{platformConfig.cname_target}</strong>
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <p className="font-bold text-slate-900">২. প্রতিষ্ঠানের নিজস্ব কাস্টম ডোমেইনের জন্য</p>
                <p>ডোমেইন DNS প্যানেলে নিচের রেকর্ডগুলো যুক্ত করুন:</p>
                <p className="font-mono bg-white border border-slate-200 rounded px-2 py-1">
                  Type: <strong>A</strong> | Name: <strong>@</strong> | Value: <strong>{platformConfig.a_record_ip}</strong>
                </p>
                <p className="font-mono bg-white border border-slate-200 rounded px-2 py-1">
                  Type: <strong>CNAME</strong> | Name: <strong>www</strong> | Value: <strong>{platformConfig.cname_target}</strong>
                </p>
              </div>
            </div>
            <p className="text-slate-600">
              ৩. এরপর ডোমেইন/সাবডোমেইনটি <strong>Vercel → Project Settings → Domains</strong>-এ যুক্ত করুন এবং গুগল লগইন সচল রাখতে <strong>Firebase Console → Authentication → Settings → Authorized domains</strong>-এ যোগ করুন। সংযুক্ত হয়ে গেলে উপরের ডোমেইন অবস্থা <strong>"সক্রিয় (Active)"</strong> করে সংরক্ষণ করুন।
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
