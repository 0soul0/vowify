'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';
import { ROUTES } from '@/constants/routes';
import { supabase } from '@/lib/supabase';
import {
  AuthCard,
  AuthErrorAlert,
  AuthLoadingFallback,
  SocialAuthProviders,
  type OAuthProvider,
} from '@/features/auth';

const LoginFormContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = ROUTES.DASHBOARD;

  const { login, isAuthenticated } = useAuth();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);

  // 若已登入，直接導向目標頁面
  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectPath);
    }
  }, [isAuthenticated, redirectPath, router]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const result = await login(new FormData(e.currentTarget));
    setIsSubmitting(false);

    if (result.success) {
      router.replace(redirectPath);
    } else {
      setErrorMsg(result.error || t('invalidCredentials'));
    }
  };

  const handleOAuthLogin = async (provider: OAuthProvider) => {
    setErrorMsg('');
    setOauthLoading(provider);

    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectPath)}`;

    try {
      if (provider === 'google') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: callbackUrl },
        });
        if (error) {
          setErrorMsg(error.message);
          setOauthLoading(null);
        }
        return;
      }

      if (provider === 'line') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'line' as unknown as Parameters<typeof supabase.auth.signInWithOAuth>[0]['provider'],
          options: { redirectTo: callbackUrl },
        });
        if (error) {
          setErrorMsg(
            error.message.includes('not enabled') || error.message.includes('Unsupported')
              ? 'LINE 登入尚未在 Supabase 後台啟用，請先至後台完成設定。'
              : error.message
          );
          setOauthLoading(null);
        }
        return;
      }

      if (provider === 'wechat') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'wechat' as unknown as Parameters<typeof supabase.auth.signInWithOAuth>[0]['provider'],
          options: { redirectTo: callbackUrl },
        });
        if (error) {
          setErrorMsg(
            error.message.includes('not enabled') || error.message.includes('Unsupported')
              ? 'WeChat 登入需至 Supabase 後台或微信開放平台綁定 Client ID。'
              : error.message
          );
          setOauthLoading(null);
        }
        return;
      }

      if (provider === 'whatsapp') {
        setErrorMsg('WhatsApp 驗證登入敬請期待，目前請先使用 Google、LINE 或信箱密碼登入。');
        setOauthLoading(null);
        return;
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '第三方登入連線失敗');
      setOauthLoading(null);
    }
  };

  return (
    <AuthCard
      title={t('loginTitle')}
      subtitle={t('loginSubtitle')}
      onBack={() => {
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
      }}
      bottomLink={{
        promptText: t('dontHaveAccount'),
        linkText: t('createAccountNow'),
        href: ROUTES.REGISTER,
      }}
    >
      {/* Error Message */}
      <AuthErrorAlert message={errorMsg} />

      {/* Account Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Email Field */}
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

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-semibold text-[#4A4844] uppercase tracking-wider">
              {t('passwordLabel')}
            </label>
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="text-[11px] text-[#C5A880] hover:text-[#9e835e] font-medium transition-colors"
            >
              {t('forgotPasswordTitle')}
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#8E8A83] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full pl-10 pr-3.5 py-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E5DF] text-[#2D3B36] placeholder-[#A6A29A] text-xs focus:outline-hidden focus:border-[#C5A880] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 py-3.5 rounded-2xl bg-[#2D3B36] hover:bg-[#1E2824] text-[#FAF9F5] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          <span>{isSubmitting ? t('loading') : t('loginBtn')}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
        </button>
      </form>

      {/* Social OAuth Providers */}
      <SocialAuthProviders
        onOAuthLogin={handleOAuthLogin}
        loadingProvider={oauthLoading}
        disabled={isSubmitting}
      />
    </AuthCard>
  );
};

const LoginPage = () => {
  return (
    <Suspense fallback={<AuthLoadingFallback />}>
      <LoginFormContent />
    </Suspense>
  );
};

export default LoginPage;