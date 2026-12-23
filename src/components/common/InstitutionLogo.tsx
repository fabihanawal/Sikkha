import React from 'react';

interface InstitutionLogoProps {
  name: string;
  logoUrl?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const InstitutionLogo: React.FC<InstitutionLogoProps> = ({
  name,
  logoUrl,
  className = '',
  size = 'md'
}) => {
  // Extract 1 to 3 initial letters/graphemes from the Bengali/English name
  const initials = React.useMemo(() => {
    if (!name) return 'ন';
    const words = name.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].substring(0, 2);
    }
    return words.slice(0, 3).map(w => w.charAt(0)).join('.');
  }, [name]);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
    xl: 'w-20 h-20 text-lg'
  }[size];

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} Logo`}
        className={`rounded-full object-cover border border-slate-200 shadow-xs ${sizeClasses} ${className}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => {
          // If the image fails to load, replace with inline placeholder
          e.currentTarget.style.display = 'none';
          const fallback = e.currentTarget.parentElement?.querySelector('.logo-fallback');
          if (fallback) {
            (fallback as HTMLElement).style.display = 'flex';
          }
        }}
      />
    );
  }

  return (
    <div
      className={`logo-fallback rounded-full flex items-center justify-center font-bold tracking-tight bg-slate-100 text-sky-800 border-2 border-sky-600/30 shadow-xs select-none ${sizeClasses} ${className}`}
      aria-label={`${name} Logo Placeholder`}
    >
      <span>{initials}</span>
    </div>
  );
};
