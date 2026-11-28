import React from 'react';
import { Sprout } from 'lucide-react';

const Logo = ({ size = 'md', showTagline = false, light = false }) => {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', text: 'text-lg' },
    md: { box: 'w-10 h-10 rounded-xl', icon: 'w-5 h-5', text: 'text-xl' },
    lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} bg-gradient-to-br from-sage-600 to-sage-500 text-white flex items-center justify-center shadow-sm`}
      >
        <Sprout className={s.icon} />
      </div>
      <div className="leading-tight">
        <span
          className={`${s.text} font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-slate-900'
          }`}
        >
          Hobby<span className={light ? 'text-sage-200' : 'text-sage-600'}>Track</span>
        </span>
        {showTagline && (
          <p className={`text-[11px] font-medium ${light ? 'text-sage-100' : 'text-slate-500'}`}>
            Track Your Passion
          </p>
        )}
      </div>
    </div>
  );
};

export default Logo;
