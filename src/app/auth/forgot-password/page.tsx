'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/shared/i18n/I18nContext';
import { ROUTES } from '@/constants/routes';
import {
  AuthCard,
  AuthErrorAlert,
  AuthLoadingFallback,
  OtpVerificationSection,
  EmailStepForm,
  useEmailOtpFlow,
} from '@/features/auth';
import { useAuth } from '@/shared/context/AuthContext';
import { TypeEmailOtp } from '@/shared/type';

type Step = 'email' | 'otp' | 'reset' | 'success';

const ForgotPasswordContent = () => {
  const router = useRouter();
  const { t } = useI18n();
  const { resetPassword } = useAuth();

  const [step, setStep] = useState<Step>('email');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetErrorMsg, setResetErrorMsg] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const {
    email, setEmail,
    otp, setOtp,
    errorMsg, setErrorMsg,
    isSubmitting,
    resendCountdown, setResendCountdown,
    sendCode,
    handleOtpSubmit,
    handleResend,
  } = useEmailOtpFlow();

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await sendCode(TypeEmailOtp.FORGOT_PASSWORD);
    if (ok) {
      setStep('otp');
      setResendCountdown(60);
    }
  };

  const bottomLink = {
    promptText: t('alreadyHaveAccount'),
    linkText: t('loginNow'),
    href: ROUTES.LOGIN,
  };

  const steps: [string, string] = [t('verificationCode') || '驗證信箱', t('resetPasswordTitle') || '重設密碼'];

  // Step 3: 更新密碼
  const handleResetSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResetErrorMsg('');
    setIsResetting(true);
    try {
      const formData = new FormData(e.currentTarget);
      if (!formData.get('email')) {
        formData.append('email', email);
      }
      const result = await resetPassword(formData);
      if (result.success) {
        setStep('success');
      } else {
        setResetErrorMsg(result.error || '密碼重設失敗，請稍後再試');
      }
    } catch (err: unknown) {
      setResetErrorMsg(err instanceof Error ? err.message : '密碼更新發生未預期錯誤');
    } finally {
      setIsResetting(false);
    }
  };

  // ── Step 1：輸入電子郵件 ──────────────────────────────────────────
  if (step === 'email') {
    return (
      <EmailStepForm
        email={email}
        onEmailChange={(v) => { setEmail(v); if (errorMsg) setErrorMsg(''); }}
        onSubmit={handleEmailSubmit}
        isSubmitting={isSubmitting}
        errorMsg={errorMsg}
        submitLabel="發送驗證碼"
        cardTitle={t('forgotPasswordTitle')}
        cardSubtitle={t('forgotPasswordSubtitle') || '輸入您註冊的電子信箱，我們將發送驗證碼給您以重設密碼。'}
        stepIndicator={{ currentStep: 1, steps }}
        bottomLink={bottomLink}
      />
    );
  }

  // ── Step 2：輸入驗證碼 ──────────────────────────────────────────
  if (step === 'otp') {
    return (
      <AuthCard
        onBack={() => { setStep('email'); setErrorMsg(''); }}
        stepIndicator={{ currentStep: 1, steps }}
        bottomLink={bottomLink}
      >
        <OtpVerificationSection
          email={email}
          otp={otp}
          onOtpChange={(val) => { setOtp(val); if (errorMsg) setErrorMsg(''); }}
          onSubmit={(e) => handleOtpSubmit(e, () => setStep('reset'))}
          onResend={handleResend}
          onBackToEmail={() => { setStep('email'); setErrorMsg(''); }}
          isSubmitting={isSubmitting}
          resendCountdown={resendCountdown}
          errorMsg={errorMsg}
          desc="請在 5 分鐘內輸入驗證碼以繼續重設密碼。"
        />
      </AuthCard>
    );
  }

  // ── Step 3：修改密碼 ────────────────────────────────────────────
  if (step === 'reset') {
    return (
      <AuthCard
        title={t('resetPasswordTitle')}
        subtitle={t('resetPasswordSubtitle')}
        onBack={() => { setStep('otp'); setResetErrorMsg(''); }}
        stepIndicator={{ currentStep: 2, steps }}
        bottomLink={bottomLink}
      >
        <AuthErrorAlert message={resetErrorMsg} />

        <form onSubmit={handleResetSubmit} className="space-y-3.5 text-xs">
          <input type="hidden" name="email" value={email} />
          {/* 新密碼 */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
              {t('newPasswordLabel') || '新密碼'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                name='password'
                required
                autoFocus
                placeholder={t('passwordPlaceholder') || '至少 6 位字元'}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); if (resetErrorMsg) setResetErrorMsg(''); }}
                className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* 確認新密碼 */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
              {t('confirmPasswordLabel') || '確認密碼'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                name='confirmPassword'
                required
                placeholder={t('confirmPasswordPlaceholder') || '再次確認密碼'}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); if (resetErrorMsg) setResetErrorMsg(''); }}
                className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isResetting}
            className="w-full mt-4 py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            {isResetting ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>更新中...</span></>
            ) : (
              <span>{t('resetPasswordBtn') || '確認修改密碼'}</span>
            )}
          </button>
        </form>
      </AuthCard>
    );
  }

  // ── Step 4：重設成功 ────────────────────────────────────────────
  return (
    <AuthCard>
      <div className="p-6 rounded-2xl bg-[#FAF9F5] border border-[#C5A880]/40 text-center space-y-4 animate-in zoom-in-95 duration-200">
        <div className="w-14 h-14 rounded-full bg-[#2D3B36] text-[#C5A880] flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-7 h-7 text-[#C5A880]" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-serif text-lg font-bold text-[#2D3B36]">
            {t('passwordResetSuccess')}
          </h3>
          <p className="text-xs text-[#6A665E] leading-relaxed">
            {t('passwordResetSuccessDesc')}
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => router.push(ROUTES.LOGIN)}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            <span>{t('loginNow')}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
          </button>
        </div>
      </div>
    </AuthCard>
  );
};

const ForgotPasswordPage = () => (
  <Suspense fallback={<AuthLoadingFallback />}>
    <ForgotPasswordContent />
  </Suspense>
);

export default ForgotPasswordPage;