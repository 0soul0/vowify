'use server'

import { supabase } from "@/lib/supabase";
import { DB_TABLES } from "@/lib/supabase";
import { CreateProjectSchema } from "@/shared/schemas/projectSchema";
import { withRedisCheck } from "@/shared/utils/check";
import { getErrorMsg } from "@/shared/utils/formHelper";
import { mapDbProjectToFrontend, type DbProject, type DbGuest, mapDbGuestToFrontend } from "@/lib/db/projects";
import type { InvitationConfig, Guest } from "@/features/dashboard/types";

// ----------------------------------------------------------------------
// 0. 取得專案列表 (Get Projects)
// ----------------------------------------------------------------------
export const getProjectsAction = withRedisCheck(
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
            const { data: project, error } = await supabase
                .from(DB_TABLES.PROJECTS)
                .select('*')
                .eq('id', projectId)
                .single();

            if (error || !project) {
                return { success: false, error: "找不到該專案" };
            }

            let guests: Guest[] = [];
            try {
                const { data: guestRows } = await supabase
                    .from(DB_TABLES.GUESTS)
                    .select('*')
                    .eq('project_id', projectId);

                if (guestRows) {
                    guests = (guestRows as DbGuest[]).map(mapDbGuestToFrontend);
                }
            } catch {
                // 容許 guests 表異常
            }

            const mappedProject = mapDbProjectToFrontend(project as DbProject, guests);

            // 寫回 Redis 快取
            try {
                await redis.setex(`project:${projectId}`, 3600, JSON.stringify(mappedProject));
            } catch (cacheErr) {
                console.warn("Redis setex 失敗:", cacheErr);
            }

            return { success: true, data: mappedProject, source: 'database' };
        } catch (error) {
            console.error("查詢專案失敗:", error);
            return { success: false, error: "查詢操作失敗" };
        }
    }
)

// ----------------------------------------------------------------------
// 4. 更新專案設定 (Update Project Config)
// ----------------------------------------------------------------------
export const updateProjectConfigAction = withRedisCheck(
    async (redis, projectId: string, config: InvitationConfig) => {
        if (!projectId) {
            return { success: false, error: "無效的專案 ID" };
        }

        try {
            const updatePayload = {
                project_name: config.title,
                groom_name: config.groomName,
                bride_name: config.brideName,
                wedding_date: config.weddingDate ? new Date(config.weddingDate).toISOString() : null,
                slug: config.slug,
                address: config.weddingVenue || config.address || null,
                update_at: new Date().toISOString(),
            };

            const { error } = await supabase
                .from(DB_TABLES.PROJECTS)
                .update(updatePayload)
                .eq('id', projectId);

            if (error) {
                return { success: false, error: error.message };
            }

            try {
                await redis.del(`project:${projectId}`);
            } catch (redisErr) {
                console.warn("Redis del 失敗:", redisErr);
            }

            return { success: true };
        } catch (error) {
            console.error("更新專案失敗:", error);
            return { success: false, error: "更新操作失敗" };
        }
    }
)

// ----------------------------------------------------------------------
// 5. 更新賓客名冊 (Update Project Guests)
// ----------------------------------------------------------------------
export const updateProjectGuestsAction = withRedisCheck(
    async (redis, projectId: string, guests: Guest[], deletedGuestIds: string[] = []) => {
        if (!projectId) {
            return { success: false, error: "無效的專案 ID" };
        }

        try {
            if (guests.length > 0) {
                const payload = guests.map((g) => ({
                    id: g.id,
                    project_id: projectId,
                    name: g.name,
                    phone: g.phone,
                    email: g.email || null,
                    status: g.status,
                    attendees_count: g.attendeesCount,
                    is_vegetarian: g.isVegetarian,
                    vegetarian_count: g.vegetarianCount || 0,
                    need_baby_chair: g.needBabyChair,
                    baby_chair_count: g.babyChairCount || 0,
                    relation: g.relation,
                    table_number: g.tableNumber || null,
                    message: g.message || null,
                }));

                const { error: upsertErr } = await supabase
                    .from(DB_TABLES.GUESTS)
                    .upsert(payload);

                if (upsertErr) console.warn("Supabase upsertGuests 失敗:", upsertErr);
            }

            if (deletedGuestIds.length > 0) {
                const { error: deleteErr } = await supabase
                    .from(DB_TABLES.GUESTS)
                    .delete()
                    .in('id', deletedGuestIds);

                if (deleteErr) console.warn("Supabase deleteGuests 失敗:", deleteErr);
            }

            try {
                await redis.del(`project:${projectId}`);
            } catch (redisErr) {
                console.warn("Redis del 失敗:", redisErr);
            }

            return { success: true };
        } catch (error) {
            console.error("更新賓客名單失敗:", error);
            return { success: false, error: "更新賓客名單失敗" };
        }
    }
)
