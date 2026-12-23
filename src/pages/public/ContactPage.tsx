import React, { useState } from 'react';
import { useInstitution } from '../../context/InstitutionContext';
import { sendContactMessage } from '../../lib/data-service';
import { Send, MapPin, Phone, Mail, CheckCircle2, AlertCircle } from 'lucide-react';

const LAST_SUBMIT_KEY = 'shikkha_last_contact_ts';

export const ContactPage: React.FC = () => {
  const { institution, showToast, t } = useInstitution();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Anti-bot honeypot
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!institution) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check: If bot filled this invisible field, silent reject
    if (honeypot.trim()) {
      return;
    }

    if (!name.trim() || !phone.trim() || !message.trim()) {
      showToast('নাম, মোবাইল নম্বর এবং বার্তা আবশ্যিক', 'error');
      return;
    }

    // Client-side rate limit check: 1 submission per minute
    const lastSubmitTime = localStorage.getItem(LAST_SUBMIT_KEY);
    const now = Date.now();
    if (lastSubmitTime && now - parseInt(lastSubmitTime, 10) < 60000) {
      showToast(t.contact.rateLimitWarning, 'error');
      return;
    }

    setSubmitting(true);
    try {
      await sendContactMessage(institution.id, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim()
      });

      localStorage.setItem(LAST_SUBMIT_KEY, String(now));
      setSentSuccess(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      showToast(t.contact.messageSent, 'success');
    } catch (err) {
      console.error(err);
      showToast('বার্তা পাঠাতে সমস্যা হয়েছে', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const lat = institution.lat || 24.8103;
  const lng = institution.lng || 88.9416;
  const mapUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=bn&z=15&output=embed`;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">
          {t.contact.title}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          যেকোনো জিজ্ঞাসা, মতামত বা পরামর্শের জন্য আমাদের সাথে যোগাযোগ করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-xl p-6 md:p-8 shadow-xs border border-slate-200 space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-[#0a5c9e]">
              {t.contact.sendMessage}
            </h2>
            <p className="text-xs text-slate-500">
              নিচের ফরমটি পূরণ করে বার্তা পাঠান।
            </p>
          </div>

          {sentSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-sm text-emerald-950">
                {t.contact.messageSent}
              </h3>
              <p className="text-xs text-emerald-800">
                কর্তৃপক্ষ আপনার বার্তা পর্যালোচনা করে দ্রুত সাড়া প্রদান করবে।
              </p>
              <button
                onClick={() => setSentSuccess(false)}
                className="mt-2 text-xs font-semibold text-emerald-800 hover:underline"
              >
                আরেকটি বার্তা পাঠান
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Anti-bot Honeypot field (hidden from view) */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_url_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">
                  {t.contact.senderName} *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    {t.contact.senderPhone} *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01712345678"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    {t.contact.senderEmail}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">
                  {t.contact.messageBody} *
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="আপনার জিজ্ঞাসা বা বার্তা বিস্তারিত লিখুন..."
                  required
                  maxLength={2000}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0a5c9e]/20 focus:border-[#0a5c9e]"
                />
                <span className="text-[10px] text-slate-400 block text-right">
                  সর্বোচ্চ ২০০০ অক্ষর
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto bg-[#0a5c9e] hover:bg-[#084b81] disabled:opacity-60 text-white font-semibold text-xs px-6 py-2.5 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'পাঠানো হচ্ছে...' : t.contact.sendBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Contact Info & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-200 space-y-4 text-xs text-slate-700">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              অফিস যোগাযোগের ঠিকানা
            </h2>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0a5c9e] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-slate-900">ক্যাম্পাস অবস্থান:</strong>
                <span>{institution.address}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#0a5c9e] shrink-0" />
              <div>
                <strong className="block text-slate-900">ফোন:</strong>
                <a href={`tel:${institution.phone}`} className="text-[#0a5c9e] hover:underline font-mono">
                  {institution.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#0a5c9e] shrink-0" />
              <div>
                <strong className="block text-slate-900">ইমেইল:</strong>
                <a href={`mailto:${institution.email}`} className="text-[#0a5c9e] hover:underline">
                  {institution.email}
                </a>
              </div>
            </div>
          </div>

          {/* Map Preview */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden h-64">
            <iframe
              title="Campus Map Embed"
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
