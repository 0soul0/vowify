'use client';

import React, { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, UserPlus, ArrowRight, Lock, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';
import { ROUTES } from '@/constants/routes';
import {
  sendVerificationCodeAction,
  verifyOtpAction,
  registerUserWithHashedPasswordAction,
} from '@/actions/auth';
import {
  AuthCard,
  AuthErrorAlert,
  AuthLoadingFallback,
  OtpVerificationSection,
} from '@/features/auth';
import { CreateVerifyOtpSchema } from '@/shared/schemas/authSchema';
import { formDataToObject, getErrorMsg } from '@/shared/utils/formHelper';

type Step = 'email' | 'otp' | 'info';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || ROUTES.DASHBOARD;

  const { isAuthenticated, setSessionUser } = useAuth();
  const { t } = useI18n();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  // 若已登入直接導向目標頁面
  useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectPath);
    }
  }, [isAuthenticated, redirectPath, router]);

  // 重發驗證碼倒數計時
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  // 發送驗證信邏輯（含先檢查 Email 是否已被註冊）
  const handleSendCode = async (formData: FormData): Promise<boolean> => {

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      // 2. 未註冊才發送驗證碼
      const result = await sendVerificationCodeAction(formData);
      if (!result.success) {
        setErrorMsg(result.error || '發送失敗');
        return false;
      }
      return true;
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '伺服器連線失敗');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 1: 提交 Email
  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('email', email);

    const ok = await handleSendCode(formData);
    if (ok) {
      setStep('otp');
      setResendCountdown(60);
    }
  };

  // 重新發送驗證碼
  const handleResend = async () => {
    if (resendCountdown > 0 || isSubmitting) return;

    const formData = new FormData();
    formData.append('email', email);
    const ok = await handleSendCode(formData);
    if (ok) {
      setResendCountdown(60);
    }
  };

  // Step 2: 驗證 OTP
  const handleOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget)

    const validated = CreateVerifyOtpSchema(t).safeParse(formDataToObject(formData))
    if (!validated.success) {
      setErrorMsg(getErrorMsg(validated))
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const result = await verifyOtpAction(formData);
      if (result.success) {
        setStep('info');
      } else {
        setErrorMsg(result.error || '驗證碼錯誤或已過期');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '驗證失敗，請稍後重試');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: 完成註冊並直接登入
  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setErrorMsg('請輸入姓名');
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t('passwordMinLength'));
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(t('passwordMismatch'));
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const result = await registerUserWithHashedPasswordAction(email.trim(), password, cleanName);
      if (result.success && result.user) {
        setSessionUser(result.user);
        router.replace(redirectPath);
      } else {
        setErrorMsg(result.error || '註冊失敗');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '註冊發生未預期錯誤');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Step 1：輸入 Email ───────────────────────────────────────────
  if (step === 'email') {
    return (
      <AuthCard
        title={t('registerTitle')}
        subtitle={t('registerSubtitle') || '輸入您的電子郵件信箱，我們將發送驗證碼給您。'}
        stepIndicator={{
          currentStep: 1,
          steps: [t('verificationCode') || '驗證信箱', t('profileSettingsTitle') || '完善資料'],
        }}
        bottomLink={{
          promptText: t('alreadyHaveAccount'),
          linkText: t('loginNow'),
          href: ROUTES.buildLoginUrl(redirectPath !== ROUTES.DASHBOARD ? redirectPath : undefined),
        }}
      >
        <AuthErrorAlert message={errorMsg} />

        <form onSubmit={handleEmailSubmit} className="space-y-4 text-xs">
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
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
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
                <span>發送驗證信</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
              </>
            )}
          </button>
        </form>
      </AuthCard>
    );
  }

  // ── Step 2：輸入驗證碼 ──────────────────────────────────────
  if (step === 'otp') {
    return (
      <AuthCard
        onBack={() => {
          setStep('email');
          setErrorMsg('');
        }}
        stepIndicator={{
          currentStep: 1,
          steps: [t('verificationCode') || '驗證信箱', t('profileSettingsTitle') || '完善資料'],
        }}
        bottomLink={{
          promptText: t('alreadyHaveAccount'),
          linkText: t('loginNow'),
          href: ROUTES.buildLoginUrl(redirectPath !== ROUTES.DASHBOARD ? redirectPath : undefined),
        }}
      >
        <OtpVerificationSection
          email={email}
          otp={otp}
          onOtpChange={(val) => {
            setOtp(val);
            if (errorMsg) setErrorMsg('');
          }}
          onSubmit={handleOtpSubmit}
          onResend={handleResend}
          onBackToEmail={() => {
            setStep('email');
            setErrorMsg('');
          }}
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
      onBack={() => {
        setStep('otp');
        setErrorMsg('');
      }}
      stepIndicator={{
        currentStep: 2,
        steps: [t('verificationCode') || '驗證信箱', t('profileSettingsTitle') || '完善資料'],
      }}
      bottomLink={{
        promptText: t('alreadyHaveAccount'),
        linkText: t('loginNow'),
        href: ROUTES.buildLoginUrl(redirectPath !== ROUTES.DASHBOARD ? redirectPath : undefined),
      }}
    >
      <AuthErrorAlert message={errorMsg} />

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
              required
              autoFocus
              placeholder="請輸入姓名"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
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
              required
              placeholder={t('passwordPlaceholder') || '至少 6 位字元'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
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
              required
              placeholder={t('confirmPasswordPlaceholder') || '再次確認密碼'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-4 py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>註冊中...</span>
            </>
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
