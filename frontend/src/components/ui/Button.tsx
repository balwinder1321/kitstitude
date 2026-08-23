import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'brown-outline' | 'white';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  children: ReactNode;
}

const variants = {
  primary: 'bg-olive-600 text-white hover:bg-olive-700 active:bg-olive-800 shadow-xs hover:shadow-sm focus-visible:ring-olive-500',
  secondary: 'bg-brown-800 text-white hover:bg-brown-900 active:bg-brown-950 shadow-xs hover:shadow-sm focus-visible:ring-brown-700',
  outline: 'border border-olive-600 text-olive-700 bg-white/80 hover:bg-olive-50 active:bg-olive-100 focus-visible:ring-olive-500',
  'brown-outline': 'border border-brown-700 text-brown-800 bg-white/80 hover:bg-brown-50 active:bg-brown-100 focus-visible:ring-brown-700',
  ghost: 'text-text-secondary hover:text-text hover:bg-surface-dim active:bg-surface-subtle focus-visible:ring-olive-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-xs focus-visible:ring-red-500',
  white: 'bg-white text-brown-900 hover:bg-surface-canvas active:bg-surface-subtle shadow-md hover:shadow-lg focus-visible:ring-white',
};

const sizes = {
  xs: 'px-2.5 py-1 text-xs rounded-lg',
  sm: 'px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-xl',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl',
  lg: 'px-6 py-3.5 text-base font-semibold rounded-xl shadow-sm',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  iconRight,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 font-medium select-none
        transition-all duration-200 ease-out cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      <span>{children}</span>
      {!isLoading && iconRight}
    </button>
  );
}
