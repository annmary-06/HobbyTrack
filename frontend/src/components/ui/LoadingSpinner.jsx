import React from 'react';

const LoadingSpinner = ({ fullScreen = false, label = 'Loading...' }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-10 h-10 rounded-full border-4 border-sage-100 border-t-sage-600 animate-spin" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center">{content}</div>
    );
  }
  return content;
};

export default LoadingSpinner;
