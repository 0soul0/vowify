'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ROUTES } from '@/constants/routes';
import type { Session } from '@supabase/supabase-js';
import { User } from '@/shared/type';
import { clearSessionAction, getSessionUserAction, loginAction, resetPasswordAction, resetPasswordForEmailAction, setSessionUserAction } from '@/actions/auth'
import { CreateAuthSchema, CreateResetPasswordSchema } from '@/shared/schemas/authSchema'
import { formDataToObject, getErrorMsg } from '../utils/formHelper';
import { useI18n } from '../i18n/I18nContext';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSessionUser: (user: User) => void;
  login: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}


const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setSessionUser: () => { },
  login: async () => ({ success: true }),
  forgotPassword: async () => ({ success: false }),
  resetPassword: async () => ({ success: false }),
  logout: async () => { },
});

const COOKIE_AUTH_KEY = 'vowify_auth';

/**
 * 設定登入狀態 Cookie（登入成功時呼叫）
 * 作用：在瀏覽器寫入一個輕量級的旗標，供前端介面快速判斷或讓 Middleware 做第一道路由攔截。
 */
function setAuthCookie() {
  if (typeof document !== 'undefined') { // 確保只在瀏覽器端執行，避免伺服器端渲染 (SSR) 報錯
    document.cookie = `${COOKIE_AUTH_KEY}=true;path=/;max-age=2592000;SameSite=Lax`;
    // 說明：
    // - ${COOKIE_AUTH_KEY}=true : 寫入代表已登入的鍵值對
    // - path=/ : 全站所有頁面皆可讀取此 Cookie
    // - max-age=2592000 : 存活時間 30 天（2,592,000秒）
    // - SameSite=Lax : 防範部分跨站請求偽造 (CSRF) 攻擊
  }
}

function clearAuthCookie() {
  if (typeof document !== 'undefined') {
    document.cookie = `${COOKIE_AUTH_KEY}=;path=/;max-age=0;SameSite=Lax`;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const { t } = useI18n()
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // 初始化：從 HttpOnly Cookie 還原登入狀態
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const result = await getSessionUserAction();
        if (result.success && result.user) {
          setUser(result.user);
        }
      } catch (err) {
        console.error('還原 session 失敗:', err);
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const setSessionUser = async (userData: User) => {
    try {
      const res = await setSessionUserAction(userData)
      if (res.success) {
        setUser(userData);
        setAuthCookie();
      } else {
        console.error('寫入 Cookie 失敗')
      }

    } catch (err) {
      console.error('網路或伺服器錯誤:', err)
    }
  };

  const login = async (formData: FormData): Promise<{ success: boolean; error?: string }> => {

    // 2. 先驗證自訂資料庫用戶 (02_vowify_users)
    try {
      const validated = CreateAuthSchema().safeParse(formDataToObject(formData))
      if (!validated.success) {
        return { success: false, error: getErrorMsg(validated, t) };
      }

      const result = await loginAction(formData)
      if (result.success && result.user) {
        setSessionUser(result.user);
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }

  };

  const forgotPassword = async (formData: FormData): Promise<{ success: boolean; error?: string }> => {
    try {

      const validated = CreateAuthSchema().safeParse(formDataToObject(formData))
      if (!validated.success) {
        return { success: false, error: getErrorMsg(validated, t) };
      }

      const result = await resetPasswordForEmailAction(formData)
      if (result.success) {
        return { success: true };
      }

      return { success: false, error: result.error };

    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  };

  const resetPassword = async (formData: FormData): Promise<{ success: boolean; error?: string }> => {
    try {

      const validated = CreateResetPasswordSchema().safeParse(formDataToObject(formData))
      if (!validated.success) {
        return { success: false, error: getErrorMsg(validated, t) };
      }

      const result = await resetPasswordAction(formData)
      if (result.success) {
        return { success: true };
      }

      return { success: false, error: result.error };

    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  };

  const logout = async () => {
    setUser(null);
    clearAuthCookie();
    await clearSessionAction();
    try {
      await clearSessionAction();
    } catch {

    }
    router.push(ROUTES.LOGIN);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        setSessionUser,
        login,
        forgotPassword,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
