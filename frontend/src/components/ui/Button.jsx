import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-sage-600 text-white hover:bg-sage-700 active:bg-sage-800 shadow-sm focus:ring-sage-500',
  secondary:
    'bg-sage-100 text-sage-800 hover:bg-sage-200 active:bg-sage-300 focus:ring-sage-400',
  outline:
    'bg-white text-slate-700 border border-slate-200 hover:bg-cream-100 hover:border-slate-300 focus:ring-sage-400',
  ghost:
    'bg-transparent text-slate-600 hover:bg-sage-50 hover:text-sage-800 focus:ring-sage-400',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm focus:ring-rose-500',
  'danger-outline':
    'bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 focus:ring-rose-400',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-base rounded-2xl gap-2',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
};

export default Button;
