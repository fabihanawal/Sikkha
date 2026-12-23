import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-6 left-6 z-40 bg-slate-800/80 hover:bg-[#0a5c9e] text-white p-2.5 rounded-full shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-sky-400"
      aria-label="উপরে যান (Back to Top)"
      title="উপরে যান"
    >
      <ChevronUp className="w-5 h-5" />
    </button>
  );
};
