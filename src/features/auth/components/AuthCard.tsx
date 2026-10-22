'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, Check } from 'lucide-react';
import { useI18n, LanguageSwitcher } from '@/shared/i18n/I18nContext';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';


export interface StepIndicatorConfig {
  currentStep: number; // 1 or 2
  steps: [string, string]; // e.g. ['驗證信箱', '重設密碼']
}

export interface BottomLinkConfig {
  promptText: string; // e.g. "已經有帳號？"
  linkText: string;   // e.g. "立即登入"
  href: string;
}

interface AuthCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  onBack?: () => void;
  stepIndicator?: StepIndicatorConfig;
  bottomLink?: BottomLinkConfig;
}

export const AuthCard = ({
  title,
  subtitle,
  children,
  onBack,
  stepIndicator,
  bottomLink,
}: AuthCardProps) => {
  const { t } = useI18n();
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.history.length > 1 &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
    } else {
      router.push(ROUTES.HOME);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#2D3B36] flex flex-col justify-between selection:bg-[#C5A880]/30 selection:text-[#2D3B36]">
      {/* Top Navbar */}
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6A665E] hover:text-[#2D3B36] transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>{t('back')}</span>
        </button>
        <LanguageSwitcher />
      </header>

      {/* Main Container */}
      <div className="w-full max-w-md mx-auto px-6 py-8">
        <div className="bg-white border border-[#E8E5DF] rounded-3xl p-8 sm:p-10 shadow-[0_12px_35px_rgba(45,59,54,0.05)] space-y-7">
          {/* Brand Header */}
          <div className="text-center space-y-3">
            <Link href={ROUTES.HOME} className="inline-flex items-center gap-2 justify-center group mb-1">
              <div className="w-10 h-10 rounded-xl bg-[#2D3B36] flex items-center justify-center text-[#FAF9F5] shadow-xs group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-[#C5A880]" />
              </div>
              <span className="font-serif text-xl font-bold tracking-wider text-[#2D3B36]">
                VOWIFY
              </span>
            </Link>

            {/* Optional Step Indicator */}
            {stepIndicator && (
              <div className="flex items-center justify-center gap-2 text-[11px] text-[#8E8A83] pt-1">
                {/* Step 1 */}
                <div
                  className={`flex items-center gap-1.5 transition-colors ${stepIndicator.currentStep >= 2
                    ? 'text-[#C5A880] font-medium'
                    : 'text-[#2D3B36] font-semibold'
                    }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border ${stepIndicator.currentStep >= 2
                      ? 'bg-[#C5A880] text-white border-[#C5A880]'
                      : 'bg-[#2D3B36] text-white border-[#2D3B36]'
                      }`}
                  >
                    {stepIndicator.currentStep >= 2 ? <Check className="w-2.5 h-2.5" /> : '1'}
                  </div>
                  <span>{stepIndicator.steps[0]}</span>
                </div>

                <div
                  className={`w-8 h-px ${stepIndicator.currentStep >= 2 ? 'bg-[#C5A880]' : 'bg-[#E8E5DF]'
                    }`}
                />

                {/* Step 2 */}
                <div
                  className={`flex items-center gap-1.5 transition-colors ${stepIndicator.currentStep === 2
                    ? 'text-[#2D3B36] font-semibold'
                    : 'text-[#A6A29A]'
                    }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border ${stepIndicator.currentStep === 2
                      ? 'bg-[#2D3B36] text-white border-[#2D3B36]'
                      : 'border-[#E8E5DF] bg-[#FAF9F5] text-[#A6A29A]'
                      }`}
                  >
                    2
                  </div>
                  <span>{stepIndicator.steps[1]}</span>
                </div>
              </div>
            )}

            {/* Title & Subtitle */}
            {title && (
              <h1 className="font-serif text-2xl font-bold text-[#2D3B36] tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs text-[#8E8A83] max-w-xs mx-auto leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* Children Content */}
          {children}

          {/* Bottom Switch Link */}
          {bottomLink && (
            <div className="text-center pt-2 text-xs text-[#8E8A83]">
              <span>{bottomLink.promptText} </span>
              <Link
                href={bottomLink.href}
                className="font-semibold text-[#2D3B36] hover:text-[#C5A880] underline underline-offset-4 transition-colors"
              >
                {bottomLink.linkText}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer Minimal Copyright */}
      <footer className="py-6 text-center text-xs text-[#8E8A83]">
        <p>© {new Date().getFullYear()} Vowify. Luxury Digital Wedding Platform.</p>
      </footer>
    </div>
  );
};
