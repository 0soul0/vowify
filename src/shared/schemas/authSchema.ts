import { z } from 'zod'


export const CreateAuthSchema = <T extends (key: any) => string>(t: T) => {
    return z.object({
        email: createEmailSchema(t),
        password: createPasswordSchema(t),
    })
}


export const CreateResetPasswordSchema = <T extends (key: any) => string>(t: T) => {
    return z.object({
        email: createEmailSchema(t),
        password: createPasswordSchema(t),
        confirmPassword: createPasswordSchema(t),
    }).refine((data) => data.password === data.confirmPassword, {
        message: t('validation.password_mismatch'),
        path: ['confirmPassword'],
    })
}

export const CreateVerifyOtpSchema = <T extends (key: any) => string>(t: T) => {
    return z.object({
        email: createEmailSchema(t),
        otp: createOtpSchema(t),
    })
}

export const CreateEmailSchema = <T extends (key: any) => string>(t: T) => {
    return z.object({
        email: createEmailSchema(t),
    })
}

const createEmailSchema = <T extends (key: any) => string>(t: T) => {
    return z.string()
        .min(1, { message: t('validation.email_required') })
        .refine(
            (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
            { message: t('validation.email_invalid') }
        )
}

const createPasswordSchema = <T extends (key: any) => string>(t: T) => {
    return z.string()
        .min(1, { message: t('validation.password_required') })
        .min(6, { message: t('validation.password_min_length') })
}

const createOtpSchema = <T extends (key: any) => string>(t: T) => {
    return z.string()
        .length(6, { message: t('validation.otp_required') })
}

