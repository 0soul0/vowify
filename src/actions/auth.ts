"use server";

import { redis } from "@/lib/redis";
import { resend } from "@/lib/resend";
import bcrypt from 'bcryptjs';
import { supabase, DB_TABLES } from "@/lib/supabase";
import { cookies } from 'next/headers'
import { TypeEmailOtp, type User } from "@/shared/type";
import { CreateAuthSchema, CreateResetPasswordSchema, CreateEmailSchema, CreateVerifyOtpSchema, CreateRegisterUserSchema } from '@/shared/schemas/authSchema'
import { formDataToObject, getErrorMsg } from "@/shared/utils/formHelper";

const STORAGE_AUTH_USER = 'vowify_auth_user';
const PASSWORD_SALT = 10;

/**
 * 伺服器端：將使用者資料安全寫入 HttpOnly Cookie
 */
export async function setSessionUserAction(user: User) {

    const cookieStore = await cookies()

    const sessionValue = JSON.stringify(user)
    // 寫入 HttpOnly Cookie (前端 JavaScript 無法讀取，防範 XSS 攻擊)
    cookieStore.set(STORAGE_AUTH_USER, sessionValue, {
        httpOnly: true,                             // 關鍵：禁止 JS 讀取
        secure: process.env.NODE_ENV === 'production', // 生產環境強制 HTTPS
        sameSite: 'lax',                            // 防範 CSRF 攻擊
        path: '/',                                  // 全站有效
        maxAge: 60 * 60 * 24 * 7,                   // 7 天後過期
    })

    return { success: true }
}

/**
 * 伺服器端：登出時清除 Cookie
 */
export async function clearSessionAction() {
    const cookieStore = await cookies()
    cookieStore.delete(STORAGE_AUTH_USER)
    return { success: true }
}

/**
 * 伺服器端：從 HttpOnly Cookie 讀取使用者資料
 */
export async function getSessionUserAction(): Promise<{ success: boolean; user: User | null }> {
    try {
        const cookieStore = await cookies()
        const sessionCookie = cookieStore.get(STORAGE_AUTH_USER)
        if (!sessionCookie?.value) {
            return { success: true, user: null }
        }
        const user: User = JSON.parse(sessionCookie.value)
        return { success: true, user }
    } catch {
        return { success: false, user: null }
    }
}

export async function sendVerificationCodeAction(formData: FormData) {

    // 2. 檢查伺服器端連線實例是否正常
    if (!redis) {
        return { success: false, error: "伺服器 Redis 設定錯誤" };
    }

    if (!resend) {
        return { success: false, error: "伺服器 Resend 設定錯誤" };
    }

    const rawData = {
        email: formData.get('email') as string | "",
        type: formData.get('type') as string | "",
    }

    const validated = CreateEmailSchema().safeParse(rawData)
    if (!validated.success) {
        return { success: false, error: getErrorMsg(validated) };
    }

    try {

        if (rawData.type == TypeEmailOtp.REGISTER) {
            const { isEmailExists, error: checkError } = await handleIsEmailExists(rawData.email);
            if (isEmailExists) {
                return { success: false, error: checkError };
            }
        }

        // 3. 生成 6 位數隨機驗證碼
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // 4. 將驗證碼寫入 Redis，設定 300 秒（5分鐘）後自動過期
        await redis.set(`verify:${rawData.email}`, otp, "EX", 300);

        // 5. 透過 Resend 發送驗證信
        // 尚未在 Resend 綁定自訂網域前，必須使用 onboarding@resend.dev 作為寄件者
        const fromEmail = process.env.RESEND_FROM_EMAIL || "Vowify <onboarding@resend.dev>";

        const { error } = await resend.emails.send({
            from: fromEmail,
            to: [rawData.email],
            subject: "【驗證碼】您的系統驗證信",
            html: getHtmlContent(otp),
        });

        if (error) {
            console.error("Resend 寄信失敗:", error);
            return { success: false, error: error.message || "驗證信發送失敗，請稍後再試" };
        }

        return { success: true, message: "驗證信已成功發送" };
    } catch (err: unknown) {
        console.error("發送驗證碼發生未預期錯誤:", err);
        return { success: false, error: err instanceof Error ? err.message : "伺服器發生未預期錯誤" };
    }
}

export async function verifyOtpAction(formData: FormData) {

    if (!redis) {
        return { success: false, error: "伺服器 Redis 設定錯誤" };
    }

    const rawData = {
        email: formData.get('email') as string | "",
        otp: formData.get('otp') as string | "",
    }

    const validated = CreateVerifyOtpSchema().safeParse(rawData)

    if (!validated.success) {
        return { success: false, error: getErrorMsg(validated) };
    }

    try {
        const storedOtp = await redis.get(`verify:${rawData.email}`);
        if (!storedOtp) {
            return { success: false, error: "驗證碼已過期" };
        }

        if (storedOtp !== rawData.otp) {
            return { success: false, error: "驗證碼錯誤" };
        }

        await redis.del(`verify:${rawData.email}`);
        return { success: true, message: "驗證成功" };

    } catch (err: unknown) {

        console.error("驗證失敗發生未預期錯誤:", err);
        return { success: false, error: err instanceof Error ? err.message : "伺服器發生未預期錯誤" };
    }
}

export async function loginAction(formData: FormData) {

    const validated = CreateAuthSchema().safeParse(formDataToObject(formData))

    if (!validated.success) {
        return { success: false, error: getErrorMsg(validated) };
    }

    try {
        const { data: user, error } = await supabase
            .from(DB_TABLES.USERS)
            .select('*')
            .eq('email', validated.data.email)
            .maybeSingle();
        if (error || !user) {
            return { success: false, error: "電子信箱或密碼錯誤" };
        }

        // const isPasswordValid = await bcrypt.compare(
        //     validated.data.password, // 使用者輸入的明文密碼
        //     user.password            // 資料庫裡原本存的雜湊密碼
        // );

        const isPasswordValid =validated.data.password == user.password

        if (!isPasswordValid) {
            return {
                success: false,
                error: "電子信箱或密碼錯誤"
            };
        }

        user.password = "";
        return {
            success: true,
            user: user
        };

    } catch (err) {
        console.error("登入發生未預期錯誤：", err);
        return { success: false, error: err instanceof Error ? err.message : "登入失敗" };
    }
}

export async function resetPasswordForEmailAction(formData: FormData) {
    try {
        const rawData = {
            email: formData.get('email') as string | "",
            password: formData.get('password') as string | "",
        }

        const validated = CreateAuthSchema().safeParse(rawData)

        if (!validated.success) {
            return { success: false, error: getErrorMsg(validated) };
        }

        const { error: updateError } = await supabase
            .from(DB_TABLES.USERS)
            .update({ password: rawData.password })
            .eq('email', rawData.email)
            .select()

        if (updateError) {
            return { success: false, error: "更新密碼失敗" };
        }
        return { success: true };
    } catch (err) {
        console.error('重設密碼發生未預期錯誤：', err);
        return { success: false, error: err instanceof Error ? err.message : "重設密碼失敗" };
    }
}

export async function registerUserAction(formData: FormData) {

    const validated = CreateRegisterUserSchema().safeParse(formDataToObject(formData))

    if (!validated.success) {
        return { success: false, error: getErrorMsg(validated) };
    }


    try {
        const { isEmailExists, error: isEmailExistsError } = await handleIsEmailExists(validated.data.email)

        if (isEmailExists) {
            return { success: false, error: isEmailExistsError };
        }

        //const hashedPassword = await bcrypt.hash(validated.data.password, PASSWORD_SALT);
        const hashedPassword = validated.data.password;

        const { data, error } = await supabase
            .from(DB_TABLES.USERS)
            .insert([
                {
                    email: validated.data.email,
                    password: hashedPassword,
                    name: validated.data.name
                }
            ])
            .select()
            .single();

        if (error) {
            console.error('註冊失敗：', error.message);
            return { success: false, error: error.message };
        }

        return {
            success: true,
            user: {
                id: data.id,
                email: data.email,
                name: data.name
            }
        };

    } catch (err: unknown) {
        console.error('註冊發生未預期錯誤：', err);
        return { success: false, error: err instanceof Error ? err.message : "伺服器發生未預期錯誤" };
    }
}

/**
 * 重置密碼
 */
export async function resetPasswordAction(formData: FormData) {

    try {

        const rawData = {
            email: formData.get('email') as string | "",
            password: formData.get('password') as string | "",
            confirmPassword: formData.get('confirmPassword') as string | "",
        }

        const validated = CreateResetPasswordSchema().safeParse(rawData)
        if (!validated.success) {
            return { success: false, error: getErrorMsg(validated) };
        }

        // const hashedPassword = await bcrypt.hash(rawData.password, PASSWORD_SALT);
        const hashedPassword = rawData.password;

        const { error } = await supabase
            .from(DB_TABLES.USERS)
            .update({ password: hashedPassword })
            .eq('email', rawData.email);

        if (error) {
            console.error("更新密碼失敗：", error.message);
            return { success: false, error: error.message };
        }

        return { success: true, message: "密碼重設成功" };

    } catch (err: unknown) {
        console.error("重設密碼未預期錯誤：", err);
        return { success: false, error: err instanceof Error ? err.message : "伺服器發生未預期錯誤" };
    }
}

const getHtmlContent = (otp: string) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
          <h2 style="color: #333; text-align: center;">電子郵件驗證</h2>
          <p>您好，您正在進行身分驗證，請輸入以下 6 位數驗證碼：</p>
          <div style="background-color: #f4f4f5; padding: 15px; text-align: center; border-radius: 6px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #4F46E5;">${otp}</span>
          </div>
          <p style="color: #666; font-size: 14px; text-align: center;">此驗證碼有效時間為 5 分鐘。如果您並未請求此信件，請忽略它。</p>
        </div>
      `
}

const handleIsEmailExists = async (email: string) => {

    try {
        const { data, error } = await supabase
            .from(DB_TABLES.USERS)
            .select('id')
            .eq('email', email.trim())
            .maybeSingle();

        if (error) {
            console.error("檢查 Email 失敗：", error.message);
            return { isEmailExists: false, error: error.message };
        }

        if (data) {
            return { isEmailExists: true, user: data, error: "Email 已存在" };
        } else {
            return { isEmailExists: false, error: "Email 不存在" };
        }

    } catch (err: unknown) {
        console.error("檢查 Email 未預期錯誤：", err);
        return { isEmailExists: false, error: err instanceof Error ? err.message : "伺服器發生未預期錯誤" };
    }
}
