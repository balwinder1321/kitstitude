import { Link } from 'react-router-dom';
import kitsLogoImg from '../../assets/kits-logo.png';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'light' | 'dark' | 'simple';
  showSubtitle?: boolean;
  to?: string;
  className?: string;
}

export default function BrandLogo({
  size = 'md',
  variant = 'light',
  showSubtitle = true,
  to = '/',
  className = '',
}: BrandLogoProps) {
  const isDark = variant === 'dark';

  const logoSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-13 h-13',
    xl: 'w-16 h-16',
    hero: 'w-20 h-20 sm:w-24 sm:h-24',
  };

  const textSizes = {
    sm: 'text-base font-extrabold',
    md: 'text-lg font-extrabold',
    lg: 'text-2xl sm:text-3xl font-extrabold',
    xl: 'text-3xl sm:text-4xl font-black',
    hero: 'text-4xl sm:text-5xl font-black',
  };

  const subtitleSizes = {
    sm: 'text-[9.5px]',
    md: 'text-[10px]',
    lg: 'text-xs sm:text-sm',
    xl: 'text-xs sm:text-sm',
    hero: 'text-sm sm:text-base',
  };

  const Content = (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 group select-none max-w-full min-w-0 overflow-hidden ${className}`}>
      {/* College Logo Emblem */}
      <div
        className={`relative flex-shrink-0 ${logoSizes[size]} transition-transform duration-200 group-hover:scale-105 ${
          isDark
            ? 'p-1 bg-white/10 rounded-xl backdrop-blur-md border border-white/20 shadow-md'
            : 'p-0.5'
        }`}
      >
        <img
          src={kitsLogoImg}
          alt="Kamala Institute of Technology & Science Emblem"
          className="w-full h-full object-contain filter drop-shadow-sm"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center leading-tight min-w-0 overflow-hidden">
        <div className={`tracking-tight ${textSizes[size]}`}>
          <span className={isDark ? 'text-white drop-shadow-xs' : 'text-brown-950'}>KITS</span>
          <span className={isDark ? 'text-olive-400 font-black drop-shadow-xs' : 'text-olive-700'}>titude</span>
        </div>
        {showSubtitle && (
          <div
            className={`font-medium tracking-normal truncate ${subtitleSizes[size]} ${
              isDark ? 'text-brown-200/90' : 'text-text-secondary'
            }`}
          >
            Kamala Institute of Technology & Science
          </div>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex focus:outline-hidden max-w-full min-w-0 overflow-hidden">
        {Content}
      </Link>
    );
  }

  return Content;
}
