import { redis } from "@/lib/redis";
import { resend } from "@/lib/resend";

export function withRedisCheck<TArgs extends unknown[], TReturn>(
    fn: (redisClient: NonNullable<typeof redis>, ...args: TArgs) => Promise<TReturn>
) {
    return async function (...args: TArgs): Promise<TReturn | { success: false; error: string }> {
        if (!redis) {
            return { success: false, error: "伺服器 Redis 設定錯誤" };
        }
        return fn(redis, ...args);
    };
}

export function withResendCheck<TArgs extends unknown[], TReturn>(
    fn: (resendClient: NonNullable<typeof resend>, ...args: TArgs) => Promise<TReturn>
) {
    return async function (...args: TArgs): Promise<TReturn | { success: false; error: string }> {
        if (!resend) {
            return { success: false, error: "伺服器郵件服務 (Resend) 設定錯誤" };
        }
        return fn(resend, ...args);
    };
}
