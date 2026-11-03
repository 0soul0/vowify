export function formDataToObject<T extends Record<string, unknown>>(formData: FormData): T {
    const obj: Record<string, unknown> = {};
    formData.forEach((value, key) => {
        obj[key] = value as string;
    });
    return obj as T;
}

export const getErrorMsg = (
    validated: { error?: { issues?: Array<{ message: string }> } },
    t?: (key: any) => string
): string => {
    const msg = validated.error?.issues?.[0]?.message ?? '驗證失敗';
    return t ? t(msg) : msg;
};
