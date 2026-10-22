import { z } from 'zod'

// #region -- Public Schemas

export const CreateAuthSchema = () => {
    return z.object({
        email: createEmailSchema(),
        password: createPasswordSchema(),
    })
}

export const CreateResetPasswordSchema = () => {
    return z.object({
        email: createEmailSchema(),
        password: createPasswordSchema(),
        confirmPassword: createPasswordSchema(),
    }).refine((data) => data.password === data.confirmPassword, {
        message: 'validation.password_mismatch',
        path: ['confirmPassword'],
    })
}

export const CreateVerifyOtpSchema = () => {
    return z.object({
        email: createEmailSchema(),
        otp: createOtpSchema(),
    })
}

export const CreateEmailSchema = () => {
    return z.object({
        email: createEmailSchema(),
    })
}

export const CreateRegisterUserSchema = () => {
    return z.object({
        email: createEmailSchema(),
        password: createPasswordSchema(),
        name: createNameSchema(),
        confirmPassword: createPasswordSchema(),
    }).refine((data) => data.password === data.confirmPassword, {
        message: 'validation.password_mismatch',
        path: ['confirmPassword'],
    })
}

// #endregion


// #region -- Private Schemas

const createNameSchema = () => {
    return z.string()
        .min(1, { message: 'validation.name_required' })
}

const createEmailSchema = () => {
    return z.string()
        .min(1, { message: 'validation.email_required' })
        .refine(
            (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
            { message: 'validation.email_invalid' }
        )
}

const createPasswordSchema = () => {
    return z.string()
        .min(1, { message: 'validation.password_required' })
        .min(6, { message: 'validation.password_min_length' })
}

const createOtpSchema = () => {
    return z.string()
        .length(6, { message: 'validation.otp_required' })
}

// #endregion