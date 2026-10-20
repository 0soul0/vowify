
import { z } from 'zod'

export const CreateProjectSchema = z.object({
    project_name: z.string().min(1, '請輸入專案名稱').max(150),
    groom_name: z.string().min(1, '請輸入新郎姓名').max(50),
    bride_name: z.string().min(1, '請輸入新娘姓名').max(50),
    wedding_date: z.string().min(1, '請選擇婚禮日期'),
    slug: z.string().min(3, 'Slug 至少 3 個字元').max(100),
    template_id: z.string().optional().default('modern_chic'),
})

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>

// 2. 修改專案用的 Schema (欄位通常大部分變成可选 .optional())
export const UpdateProjectSchema = CreateProjectSchema.partial().extend({
    id: z.string().uuid('無效的專案 ID'),
})
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>