'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useI18n } from '@/shared/i18n/I18nContext';

export type OAuthProvider = 'google' | 'line' | 'wechat' | 'whatsapp';

export const GoogleIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const LineIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="#06C755">
    <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.019 9.587.39.085.922.26 1.057.595.122.302.08.774.039 1.08l-.164 1.002c-.05.302-.236 1.184 1.037.646 1.274-.538 6.877-4.095 9.387-7.009C23.018 14.28 24 12.38 24 10.304z" />
  </svg>
);

export const WeChatIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="#07C160">
    <path d="M8.5 2C4.36 2 1 4.91 1 8.5c0 2.01 1.05 3.8 2.69 4.98L3 17l3.86-1.54c.52.12 1.06.18 1.64.18.3 0 .6-.02.9-.06-.38-.95-.6-1.99-.6-3.08 0-4.42 3.81-8 8.5-8 .37 0 .73.02 1.09.07C16.89 3.01 12.98 2 8.5 2zm-2.25 4c.69 0 1.25.56 1.25 1.25S6.94 8.5 6.25 8.5 5 7.94 5 7.25 5.56 6 6.25 6zm4.5 0c.69 0 1.25.56 1.25 1.25S11.44 8.5 10.75 8.5 9.5 7.94 9.5 7.25 10.06 6 10.75 6zM15.5 9.5c-3.87 0-7 2.69-7 6s3.13 6 7 6c.49 0 .96-.05 1.41-.15L20 22.5l-.75-2.69c1.62-1.07 2.75-2.73 2.75-4.81 0-3.31-3.13-6-7-6zm-2 3c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm4 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1z" />
  </svg>
);

export const WhatsAppIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="#25D366">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.42.06-.64.3-.22.25-.85.83-.85 2.02s.87 2.35.99 2.51c.13.17 1.71 2.61 4.14 3.66.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28z" />
  </svg>
);

interface SocialAuthProvidersProps {
  onOAuthLogin: (provider: OAuthProvider) => void;
  loadingProvider?: OAuthProvider | null;
  disabled?: boolean;
}

export const SocialAuthProviders = ({
  onOAuthLogin,
  loadingProvider,
  disabled = false,
}: SocialAuthProvidersProps) => {
  const { t } = useI18n();

  return (
    <div className="space-y-4 pt-1">
      {/* Divider */}
      <div className="relative my-1">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E8E5DF]" />
        </div>
        <div className="relative flex justify-center text-[11px]">
          <span className="bg-white px-3 text-[#8E8A83]">
            {t('orThirdPartyLogin') || '或使用第三方帳號登入'}
          </span>
        </div>
      </div>

      {/* Buttons 2x2 */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Google */}
        <button
          type="button"
          disabled={disabled || !!loadingProvider}
          onClick={() => onOAuthLogin('google')}
          className="py-2.5 px-3 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] hover:bg-white hover:border-[#C5A880] text-[#2D3B36] text-xs font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          {loadingProvider === 'google' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#C5A880]" />
          ) : (
            <GoogleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>Google</span>
        </button>

        {/* LINE */}
        <button
          type="button"
          disabled={disabled || !!loadingProvider}
          onClick={() => onOAuthLogin('line')}
          className="py-2.5 px-3 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] hover:bg-white hover:border-[#06C755] text-[#2D3B36] text-xs font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          {loadingProvider === 'line' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#06C755]" />
          ) : (
            <LineIcon className="w-4 h-4 shrink-0" />
          )}
          <span>LINE</span>
        </button>

        {/* WeChat */}
        <button
          type="button"
          disabled={disabled || !!loadingProvider}
          onClick={() => onOAuthLogin('wechat')}
          className="py-2.5 px-3 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] hover:bg-white hover:border-[#07C160] text-[#2D3B36] text-xs font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          {loadingProvider === 'wechat' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#07C160]" />
          ) : (
            <WeChatIcon className="w-4 h-4 shrink-0" />
          )}
          <span>WeChat</span>
        </button>

        {/* WhatsApp */}
        <button
          type="button"
          disabled={disabled || !!loadingProvider}
          onClick={() => onOAuthLogin('whatsapp')}
          className="py-2.5 px-3 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] hover:bg-white hover:border-[#25D366] text-[#2D3B36] text-xs font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          {loadingProvider === 'whatsapp' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#25D366]" />
          ) : (
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
          )}
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
