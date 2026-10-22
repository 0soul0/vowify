'use client';

import React, { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserPlus, Mail, Lock, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';
import { ROUTES } from '@/constants/routes';
import { registerUserAction } from '@/actions/auth';
import {
  AuthCard,
  AuthErrorAlert,
  AuthLoadingFallback,
  OtpVerificationSection,
  EmailStepForm,
  useEmailOtpFlow,
} from '@/features/auth';
import { CreateRegisterUserSchema } from '@/shared/schemas/authSchema';
import { formDataToObject, getErrorMsg } from '@/shared/utils/formHelper';
import { TranslationKey } from '@/shared/i18n/translations';
import { TypeEmailOtp } from '@/shared/type';

type Step = 'email' | 'otp' | 'info';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = ROUTES.DASHBOARD;

  const { isAuthenticated, setSessionUser } = useAuth();
  const { t } = useI18n();

  const [step, setStep] = useState<Step>('email');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registerErrorMsg, setRegisterErrorMsg] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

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

  // 若已登入直接導向目標頁面
  useEffect(() => {
    if (isAuthenticated) router.replace(redirectPath);
  }, [isAuthenticated, redirectPath, router]);

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await sendCode(TypeEmailOtp.REGISTER);
    if (ok) {
      setStep('otp');
      setResendCountdown(60);
    }
  };

  const bottomLink = {
    promptText: t('alreadyHaveAccount'),
    linkText: t('loginNow'),
    href: redirectPath,
  };

  const steps: [string, string] = [t('verificationCode') || '驗證信箱', t('profileSettingsTitle') || '完善資料'];

  // Step 3: 完成註冊並直接登入
  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setRegisterErrorMsg('');
    const formData = new FormData(e.currentTarget)
    const validated = CreateRegisterUserSchema().safeParse(formDataToObject(formData))
    if (!validated.success) {
      setRegisterErrorMsg(getErrorMsg(validated, t))
      return
    }

    setIsRegistering(true);
    try {
      const result = await registerUserAction(formData);
      if (result.success && result.user) {
        setSessionUser(result.user);
        router.replace(redirectPath);
      } else {
        setRegisterErrorMsg(t(result.error as TranslationKey));
      }
    } catch (err: unknown) {
      setRegisterErrorMsg(err instanceof Error ? err.message : '註冊發生未預期錯誤');
    } finally {
      setIsRegistering(false);
    }
  };

  // ── Step 1：輸入 Email ───────────────────────────────────────────
  if (step === 'email') {
    return (
      <EmailStepForm
        email={email}
        onEmailChange={(v) => { setEmail(v); if (errorMsg) setErrorMsg(''); }}
        onSubmit={handleEmailSubmit}
        isSubmitting={isSubmitting}
        errorMsg={errorMsg}
        submitLabel="發送驗證信"
        cardTitle={t('registerTitle')}
        cardSubtitle={t('registerSubtitle') || '輸入您的電子郵件信箱，我們將發送驗證碼給您。'}
        stepIndicator={{ currentStep: 1, steps }}
        bottomLink={bottomLink}
      />
    );
  }

  // ── Step 2：輸入驗證碼 ──────────────────────────────────────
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
          onSubmit={(e) => handleOtpSubmit(e, () => setStep('info'))}
          onResend={handleResend}
          onBackToEmail={() => { setStep('email'); setErrorMsg(''); }}
          isSubmitting={isSubmitting}
          resendCountdown={resendCountdown}
          errorMsg={errorMsg}
        />
      </AuthCard>
    );
  }

  // ── Step 3：填寫註冊資料 ──────────────────────────────────────────
  return (
    <AuthCard
      title={t('registerTitle') || '建立新帳號'}
      subtitle={t('registerSubtitle') || '信箱已通過驗證，請填寫以下資訊完成註冊'}
      onBack={() => { setStep('otp'); setRegisterErrorMsg(''); }}
      stepIndicator={{ currentStep: 2, steps }}
      bottomLink={bottomLink}
    >
      <AuthErrorAlert message={registerErrorMsg} />

      <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
        {/* 姓名/用戶名 */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
            {t('fullNameLabel') || '姓名'}
          </label>
          <div className="relative">
            <UserPlus className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name='name'
              required
              autoFocus
              placeholder="請輸入姓名"
              value={name}
              onChange={(e) => { setName(e.target.value); if (registerErrorMsg) setRegisterErrorMsg(''); }}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* 已驗證的 Email */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
            {t('emailLabel')}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              name="email"
              required
              value={email}
              readOnly
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#F0EDE6]/60 border border-[#E8E5DF] text-[#6A665E] text-xs cursor-not-allowed select-none"
            />
            <Check className="w-4 h-4 text-[#C5A880] absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* 密碼 */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
            {t('passwordLabel')}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              name='password'
              required
              placeholder={t('passwordPlaceholder') || '至少 6 位字元'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (registerErrorMsg) setRegisterErrorMsg(''); }}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* 確認密碼 */}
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
              onChange={(e) => { setConfirmPassword(e.target.value); if (registerErrorMsg) setRegisterErrorMsg(''); }}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isRegistering}
          className="w-full mt-4 py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          {isRegistering ? (
            <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>註冊中...</span></>
          ) : (
            <span>{t('submitRegister') || '註冊帳號'}</span>
          )}
        </button>
      </form>
    </AuthCard>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoadingFallback />}>
      <RegisterFormContent />
    </Suspense>
  );
}
