import React from 'react';

export const inputBaseClass =
  'w-full rounded-xl border border-slate-200 bg-cream-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-all duration-200 focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20 disabled:opacity-60';

const FormField = ({ label, error, required, hint, children, className = '' }) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
};

export default FormField;
