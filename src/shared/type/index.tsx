

export const TypeEmailOtp = {
    REGISTER: 'register' as const,
    FORGOT_PASSWORD: 'forgot-password' as const,
    UNLIMITED: 'unlimited' as const,
}


export type User = {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
}
