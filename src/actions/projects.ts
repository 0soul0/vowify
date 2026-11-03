'use server'

import { supabase } from "@/lib/supabase";
import { DB_TABLES } from "@/lib/supabase";
import { CreateProjectSchema } from "@/shared/schemas/projectSchema";
import { withRedisCheck } from "@/shared/utils/check";
import { getErrorMsg } from "@/shared/utils/formHelper";

// ----------------------------------------------------------------------
// 0. 取得專案列表 (Get Projects)
// ----------------------------------------------------------------------
export const getProjects = withRedisCheck(
    async (redis, formData: FormData) => {
        try {
            const rawData = {
                user_id: formData.get('user_id') as string | "",
            }

            const { data, error } = await supabase
                .from(DB_TABLES.PROJECTS)
                .select('*')
                .eq('user_id', rawData.user_id)
                .order('created_at', { ascending: false });

            if (error || !data) {
                return { success: false, error: error?.message };
            }

            return { success: true, datas: data };

        } catch (error) {
            return { success: false, error: error instanceof Error ? error.message : "伺服器發生未預期錯誤" };
        }
    }
)

// ----------------------------------------------------------------------
// 1. 建立專案 (Create Project)
// ----------------------------------------------------------------------
export const createProjectAction = withRedisCheck(
    async (redis, formData: FormData) => {
        const rawData = {
            project_name: formData.get('project_name'),
            slug: formData.get('slug'),
            groom_name: formData.get('groom_name'),
            bride_name: formData.get('bride_name'),
            wedding_date: formData.get('wedding_date'),
            address: formData.get('address'),
            user_id: formData.get('user_id'),
        };

        const validated = CreateProjectSchema.safeParse(rawData);

        if (!validated.success) {
            return { success: false, error: getErrorMsg(validated) };
        }

        try {
            const { data, error } = await supabase
                .from(DB_TABLES.PROJECTS)
                .insert(validated.data)
                .select()
                .single();

            if (error || !data) {
                return { success: false, error: error?.message };
            }

            // 如果建立成功，同步更新 Redis 計數
            try {
                await redis.incr(`user:${rawData.user_id}:project_count`);
            } catch (redisErr) {
                console.warn("Redis incr 失敗:", redisErr);
            }

            return { success: true, data: data };

        } catch (error) {
            return { success: false, error: error instanceof Error ? error.message : "伺服器發生未預期錯誤" };
        }
    }
)

// ----------------------------------------------------------------------
// 2. 刪除專案 (Delete Project)
// ----------------------------------------------------------------------
export const deleteProjectAction = withRedisCheck(
    async (redis, projectId: string, userId: string) => {
        if (!projectId) {
            return { success: false, error: "無效的專案 ID" };
        }

        try {
            let query = supabase
                .from(DB_TABLES.PROJECTS)
                .delete()
                .eq('id', projectId);

            if (userId) {
                query = query.eq('user_id', userId);
            }

            const { error } = await query;

            if (error) {
                return { success: false, error: error.message };
            }

            // 同步清理 Redis 快取
            try {
                await redis.del(`project:${projectId}`);
            } catch (redisErr) {
                console.warn("Redis del 失敗:", redisErr);
            }

            return { success: true, message: "專案已刪除" };
        } catch (error) {
            console.error("刪除專案失敗:", error);
            return { success: false, error: "刪除操作失敗" };
        }
    }
)

// ----------------------------------------------------------------------
// 3. 根據 ID 取得專案 (Get Project By ID)
// ----------------------------------------------------------------------
export const getProjectByIdAction = withRedisCheck(
    async (redis, projectId: string) => {
        if (!projectId) {
            return { success: false, error: "無效的專案 ID" };
        }

        try {
            // 1. 先嘗試從 Redis 快取讀取
            try {
                const cachedProject = await redis.get(`project:${projectId}`);
                if (cachedProject) {
                    return { success: true, data: typeof cachedProject === 'string' ? JSON.parse(cachedProject) : cachedProject, source: 'cache' };
                }
            } catch (cacheErr) {
                console.warn("Redis get 失敗:", cacheErr);
            }

            // 2. 資料庫查詢
            const { data: project, error } = await supabase
                .from(DB_TABLES.PROJECTS)
                .select('*')
                .eq('id', projectId)
                .single();

            if (error || !project) {
                return { success: false, error: "找不到該專案" };
            }

            // 3. 寫回 Redis 快取
            try {
                await redis.setex(`project:${projectId}`, 3600, JSON.stringify(project));
            } catch (cacheErr) {
                console.warn("Redis setex 失敗:", cacheErr);
            }

            return { success: true, data: project, source: 'database' };
        } catch (error) {
            console.error("查詢專案失敗:", error);
            return { success: false, error: "查詢操作失敗" };
        }
    }
)
