import React from 'react';
import { Loader2 } from 'lucide-react';

export const AuthLoadingFallback = () => {
  return (
    <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center">
      <Loader2 className="w-6 h-6 text-[#C5A880] animate-spin" />
    </div>
  );
};
