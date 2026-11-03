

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

export type VowifyProject = {
    id: string;
    created_at: string;
    update_at: string | null;
    slug: string | null;
    user_id: string | null;
    project_name: string | null;
    groom_name: string | null;
    bride_name: string | null;
    wedding_date: string | null;
    address: string | null;
    photos_url: string | null;
}