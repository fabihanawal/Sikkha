import React from 'react';
import { Institution } from '../../../types';
import { MapPin, Phone, Mail, Globe, Navigation } from 'lucide-react';

interface ContactSectionProps {
  institution: Institution;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ institution }) => {
  const lat = institution.lat || 24.8103;
  const lng = institution.lng || 88.9416;

  // Google Maps embed iframe URL (no API key needed)
  const mapUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=bn&z=15&output=embed`;

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Info Left */}
        <div className="lg:col-span-5 p-6 md:p-8 space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#0a5c9e] text-xs font-semibold mb-2">
              <Navigation className="w-4 h-4" />
              <span>যোগাযোগ ও ক্যাম্পাস অবস্থান</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight">
              {institution.name_bn}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              সরাসরি যোগাযোগ বা দিকনির্দেশনার জন্য নিচের তথ্যসমূহ ব্যবহার করুন।
            </p>
          </div>

          <div className="space-y-3.5 text-xs text-slate-700">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0a5c9e] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold block text-slate-900">ক্যাম্পাস ঠিকানা</span>
                <span className="text-slate-600">{institution.address}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0a5c9e] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold block text-slate-900">অফিস টেলিফোন</span>
                <a href={`tel:${institution.phone}`} className="text-[#0a5c9e] hover:underline font-mono">
                  {institution.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0a5c9e] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold block text-slate-900">ইমেইল ঠিকানা</span>
                <a href={`mailto:${institution.email}`} className="text-[#0a5c9e] hover:underline">
                  {institution.email}
                </a>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>কার্যসময়: রবি - বৃহস্পতি (সকাল ৯:০০ - বিকাল ৪:০০)</span>
          </div>
        </div>

        {/* Map Right (Embed) */}
        <div className="lg:col-span-7 h-72 lg:h-auto min-h-[280px] bg-slate-100 relative">
          <iframe
            title="Google Maps Campus Embed"
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: '300px' }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};
