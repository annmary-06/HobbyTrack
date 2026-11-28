import React from 'react';
import Button from './Button';

const EmptyState = ({ icon: Icon, title, description, actionLabel, onAction, illustration }) => {
  return (
    <div className="bg-white rounded-3xl border border-dashed border-sage-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center">
      {illustration ? (
        <div className="mb-4">{illustration}</div>
      ) : Icon ? (
        <div className="w-14 h-14 rounded-2xl bg-sage-50 text-sage-600 flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      ) : null}
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1.5 max-w-md">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
