'use client';

import React from 'react';
import { Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useI18n } from '@/shared/i18n/I18nContext';
import { AuthCard, AuthErrorAlert } from '@/features/auth';
import type { ComponentProps } from 'react';

type AuthCardProps = ComponentProps<typeof AuthCard>;

interface EmailStepFormProps {
  email: string;
  onEmailChange: (value: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isSubmitting: boolean;
  errorMsg: string;
  submitLabel: string;
  cardTitle: string;
  cardSubtitle: string;
  stepIndicator: AuthCardProps['stepIndicator'];
  bottomLink: AuthCardProps['bottomLink'];
}

export function EmailStepForm({
  email,
  onEmailChange,
  onSubmit,
  isSubmitting,
  errorMsg,
  submitLabel,
  cardTitle,
  cardSubtitle,
  stepIndicator,
  bottomLink,
}: EmailStepFormProps) {
  const { t } = useI18n();

  return (
    <AuthCard
      title={cardTitle}
      subtitle={cardSubtitle}
      stepIndicator={stepIndicator}
      bottomLink={bottomLink}
    >
      <AuthErrorAlert message={errorMsg} />

      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
            {t('emailLabel')}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              autoFocus
              placeholder="name@example.com"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !email}
          className="w-full mt-2 py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>發送中...</span>
            </>
          ) : (
            <>
              <span>{submitLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
            </>
          )}
        </button>
      </form>
    </AuthCard>
  );
}
