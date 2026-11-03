import { z } from "zod";

export const CreateProjectSchema = z.object({
  project_name: z
    .string()
    .min(1, { message: "專案名稱為必填" })
    .max(150, { message: "專案名稱最多 150 個字元" }),

  slug: z
    .string()
    .min(1, { message: "網址代稱 (slug) 為必填" })
    .max(100, { message: "slug 最多 100 個字元" })
    .regex(/^[a-zA-Z0-9_-]+$/, {
      message: "slug 只能包含英數字、連字號 (-) 與底線 (_)",
    })
    .transform((val) => val.toLowerCase()),

  groom_name: z
    .string()
    .min(1, { message: "新郎姓名為必填" })
    .max(50, { message: "新郎姓名最多 50 個字元" }),

  bride_name: z
    .string()
    .min(1, { message: "新娘姓名為必填" })
    .max(50, { message: "新娘姓名最多 50 個字元" }),

  wedding_date: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: "請輸入有效的婚禮日期",
    })
    .optional()
    .nullable(),

  address: z
    .string()
    .max(255, { message: "地址最多 255 個字元" })
    .optional()
    .nullable()
    .or(z.literal("")),

  // photos_url: z
  //   .string()
  //   .url({ message: "圖片網址格式不正確" })
  //   .optional()
  //   .nullable()
  //   .or(z.literal("")),

  user_id: z
    .string()
    .uuid({ message: "無效的使用者 ID 格式" })
    .optional()
    .nullable(),
});


export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;