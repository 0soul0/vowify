import React, { JSX } from "react";
import { createCollapsibleFieldGroup } from "../factories/CreateCollapsibleFieldGroup";
import {
  coverSchema,
  defaultTextStyles,
  sharedTextGroupSchema,
} from "../blockTypes";
import {
  RomanticCenterHead,
  HeroCoverProps,
} from "../components/01-hero-section/RomanticCenterHead";

// ==========================================
// 1. 預設屬性設定 (Config / Default Props)
// ==========================================
const romanticClassicHeadDefaultProps = {
  bgImage: "https://images.unsplash.com/photo-1519741497674-611481863552",
  titleStyles: {
    ...defaultTextStyles,
    text: "bfdb & bfd",
    fontSize: "36px",
  },
  subStyles: {
    ...defaultTextStyles,
    text: "在浩瀚宇宙中，我們於此相遇，許下永恆諾言。",
    fontSize: "14px",
    fontStyle: "italic",
    color: "#e5e7eb",
  },
  dateStyles: {
    ...defaultTextStyles,
    text: "2026-12-10 • 12:00",
    fontSize: "12px",
    color: "#d1d5db",
  },
};

// ==========================================
// 2. 欄位設定結構 (Fields Schema)
// ==========================================
const romanticClassicHeadFields = {
  bgImage: createCollapsibleFieldGroup("✨ 封面設定", coverSchema),
  titleStyles: createCollapsibleFieldGroup(
    "✨ 標題 (Title) 設定",
    sharedTextGroupSchema,
  ),
  subStyles: createCollapsibleFieldGroup(
    "✨ 副標 (Subtitle) 設定",
    sharedTextGroupSchema,
  ),
  dateStyles: createCollapsibleFieldGroup(
    "✨ 日期 (Date) 設定",
    sharedTextGroupSchema,
  ),
};

// ==========================================
// 3. 模組組裝與匯出 (Module Definition)
// ==========================================
export function CreateRomanticConfig<TProps>(
  CoverComponent: React.ComponentType<TProps>,
) {
  return {
    category: "heads",
    label: "浪漫經典封面",
    defaultProps: romanticClassicHeadDefaultProps,
    fields: romanticClassicHeadFields,
    render: (props: any) => <CoverComponent {...props} />,
  };
}
