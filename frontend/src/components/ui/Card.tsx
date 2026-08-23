import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  variant?: 'default' | 'glass' | 'subtle' | 'gradient' | 'bordered';
  onClick?: () => void;
}

const paddings = {
  none: '',
  xs: 'p-3',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
  xl: 'p-8 sm:p-10',
};

const variants = {
  default: 'bg-white border-border shadow-[var(--shadow-card)]',
  glass: 'glass-card shadow-[var(--shadow-card)]',
  subtle: 'bg-surface-dim/80 border-border-subtle shadow-xs',
  gradient: 'bg-gradient-to-br from-white via-olive-50/20 to-white border-olive-200/60 shadow-[var(--shadow-card)]',
  bordered: 'bg-white border-2 border-border shadow-xs',
};

export default function Card({
  children,
  className = '',
  padding = 'md',
  hover = false,
  variant = 'default',
  onClick,
}: CardProps) {
  return (
    <div
      className={`
        rounded-2xl border transition-all duration-250 ease-out
        ${variants[variant]}
        ${hover ? 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] hover:border-olive-300/80 cursor-pointer' : ''}
        ${paddings[padding]}
        ${className}
      `}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = '',
  action,
}: {
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`flex items-center justify-between pb-4 mb-4 border-b border-border/80 ${className}`}>
      <div>{children}</div>
      {action && <div className="flex-shrink-0 ml-3">{action}</div>}
    </div>
  );
}

export function CardTitle({
  children,
  className = '',
  size = 'md',
}: {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClasses = {
    sm: 'text-sm font-bold',
    md: 'text-base sm:text-lg font-bold',
    lg: 'text-xl font-extrabold',
  };

  return (
    <h3 className={`text-brown-900 tracking-tight leading-snug ${sizeClasses[size]} ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-xs sm:text-sm text-text-secondary mt-1 leading-relaxed ${className}`}>
      {children}
    </p>
  );
}
