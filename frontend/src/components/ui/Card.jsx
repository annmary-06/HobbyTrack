import React from 'react';

const Card = ({
  children,
  className = '',
  hover = false,
  padding = 'p-5 sm:p-6',
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-100 shadow-card ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
