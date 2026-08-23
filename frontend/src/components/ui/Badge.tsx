import { type ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'outline' | 'brown' | 'olive-subtle';
  size?: 'xs' | 'sm' | 'md';
  icon?: ReactNode;
  className?: string;
}

const variants = {
  default: 'bg-olive-100/80 text-olive-800 border border-olive-200/60',
  'olive-subtle': 'bg-olive-50 text-olive-700 border border-olive-100',
  brown: 'bg-brown-100/80 text-brown-800 border border-brown-200/60',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200/80',
  error: 'bg-rose-50 text-rose-700 border border-rose-200/80',
  info: 'bg-blue-50 text-blue-700 border border-blue-200/80',
  outline: 'bg-white/80 text-text-secondary border border-border shadow-2xs',
};

const sizes = {
  xs: 'px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase',
  sm: 'px-2.5 py-0.5 text-xs font-semibold',
  md: 'px-3 py-1 text-xs font-semibold',
};

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  icon,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full leading-none whitespace-nowrap
        ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
