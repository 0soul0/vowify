// utils/formHelper.ts
export function formDataToObject<T extends Record<string, any>>(formData: FormData): T {
    const obj: any = {}
    formData.forEach((value, key) => {
        obj[key] = value as string
    })
    return obj
}


export const getErrorMsg = (validated: any, t?: (key: any) => string) => {
    const msg = validated.error?.issues?.[0]?.message ?? '驗證失敗';
    return t ? t(msg) : msg;
};