'use client';

import React from 'react';
import { ShieldCheck, Loader2, ArrowRight, RefreshCw } from 'lucide-react';
import { useI18n } from '@/shared/i18n/I18nContext';
import { AuthErrorAlert } from './AuthErrorAlert';

interface OtpVerificationSectionProps {
  email: string;
  otp: string;
  onOtpChange: (val: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  onResend: () => void;
  onBackToEmail: () => void;
  isSubmitting?: boolean;
  resendCountdown?: number;
  errorMsg?: string | null;
  title?: string;
  desc?: string;
}

export const OtpVerificationSection = ({
  email,
  otp,
  onOtpChange,
  onSubmit,
  onResend,
  onBackToEmail,
  isSubmitting = false,
  resendCountdown = 0,
  errorMsg,
  title = '驗證碼已發送',
  desc = '請在 5 分鐘內輸入驗證碼完成驗證。',
}: OtpVerificationSectionProps) => {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      {/* Icon & Description */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-[#F0EDE6] border border-[#E8E5DF] flex items-center justify-center mx-auto shadow-2xs">
          <ShieldCheck className="w-8 h-8 text-[#C5A880]" />
        </div>
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold text-[#2D3B36] tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-[#8E8A83] leading-relaxed max-w-xs mx-auto">
            我們已發送 6 位數驗證碼至
          </p>
          <p className="text-sm font-semibold text-[#2D3B36]">{email}</p>
          <p className="text-xs text-[#8E8A83] leading-relaxed">{desc}</p>
        </div>
      </div>

      {/* Error alert */}
      <AuthErrorAlert message={errorMsg} />

      {/* OTP Form */}
      <div className="space-y-4">
        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <input type="hidden" name="email" value={email} />
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
              {t('verificationCode')}
            </label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name='otp'
                required
                autoFocus
                maxLength={6}
                placeholder={t('enterCode')}
                value={otp}
                onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, ''))}
                className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-sm tracking-widest font-mono focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otp.trim().length !== 6}
            className="w-full py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>驗證中...</span>
              </>
            ) : (
              <>
                <span>確定驗證碼</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
              </>
            )}
          </button>
        </form>

        {/* Resend and Back actions */}
        <div className="flex flex-col gap-2 pt-1 text-center">
          <button
            type="button"
            onClick={onResend}
            disabled={resendCountdown > 0 || isSubmitting}
            className="w-full py-2.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F5] text-[#2D3B36] text-xs font-medium flex items-center justify-center gap-2 hover:bg-white hover:border-[#C5A880] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3 text-[#C5A880]" />
            )}
            <span>
              {resendCountdown > 0
                ? `${t('resendCode')} (${resendCountdown}s)`
                : t('resendCode')}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToEmail}
            className="text-xs text-[#8E8A83] hover:text-[#2D3B36] transition-colors py-1 cursor-pointer"
          >
            {t('backToEmailInput')}
          </button>
        </div>
      </div>
    </div>
  );
};
