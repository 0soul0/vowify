'use server'

import { redis } from "@/lib/redis";
import { resend } from "@/lib/resend";
import { supabase } from "@/lib/supabase";
import bcrypt from 'bcryptjs'
import { DB_TABLES } from "@/lib/supabase";


export async function createProject(formData: FormData) {


    const rawData = {
        project_name: formData.get('project_name'),
        groom_name: formData.get('groom_name'),
        bride_name: formData.get('bride_name'),
        wedding_date: formData.get('wedding_date'),
        slug: formData.get('slug'),
        template_id: formData.get('template_id') || 'modern_chic',
    }


}