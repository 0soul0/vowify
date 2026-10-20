import React from 'react';
import { AlertCircle } from 'lucide-react';

interface AuthErrorAlertProps {
  message?: string | null;
}

export const AuthErrorAlert = ({ message }: AuthErrorAlertProps) => {
  if (!message) return null;

  return (
    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 animate-in fade-in duration-200">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
};
