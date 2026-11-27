import React from "react";
import { createCollapsibleFieldGroup } from "../factories/CreateCollapsibleFieldGroup";
import { createDateTimeField } from "../factories/CreateDateTimeField";
import { createImageField } from "../factories/CreateImageField";
import {
  defaultTextStyles,
  sharedTextGroupSchema,
} from "../block.type";

// ==========================================
// 1. 預設屬性設定 (Config / Default Props)
// ==========================================

const heroDefault = {
  photoUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
  targetDate: "2026-11-28T17:30:00+08:00",
  displayCoupleStyles: {
    ...defaultTextStyles,
    text: "bride & groom",
    fontSize: 40,
  },
  invitationMessageStyles: {
    ...defaultTextStyles,
    text: "時光流轉，愛意如初。謹訂於良辰吉時敬備喜酌，誠摯邀請您蒞臨見證，與我們共度這段溫柔而珍貴的時刻。",
    fontSize: 20,
  },
};

// ==========================================
// 2. 欄位設定結構 (Fields Schema)
// ==========================================
const timeLineFields = {
  photoUrl: createImageField("封面圖片設定", "背景圖片"),
  displayCoupleStyles: createCollapsibleFieldGroup(
    "標題 (Title) 設定",
    sharedTextGroupSchema,
  ),
  invitationMessageStyles: createCollapsibleFieldGroup(
    "副標 (Subtitle) 設定",
    sharedTextGroupSchema,
  ),
  targetDate: createDateTimeField("婚禮日期設定", "婚禮日期與時間"),
};

// ==========================================
// 3. 模組組裝與匯出 (Module Definition)
// ==========================================
export function CreateHeroConfig<TProps extends { heroConfig?: any }>(
  CoverComponent: React.ComponentType<TProps>,
  label: string,
  category: string,
) {
  return {
    category: category,
    label: label,
    fields: timeLineFields,
    defaultProps: heroDefault,
    render: (props: any) => (
      <CoverComponent {...({ heroConfig: props } as TProps)} />
    ),
  };
}
