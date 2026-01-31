import React from 'react';

export const LoadingInk: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
        <div className="absolute inset-0 border-t-4 border-islamic-gold rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-islamic-gold font-kufi animate-pulse">جاري نظم القوافي...</p>
    </div>
  );
};