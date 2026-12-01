//物件命名規則 [Theme/Style] + [Layout/Variant] + Cover

export const sharedTextGroupSchema = {
  text: {
    type: "text" as const,
    label: "文字內容",
  },
  fontSize: {
    type: "number" as const,
    label: "字體 Size (例: 36px)",
  },
  fontFamily: {
    type: "select" as const,
    label: "字型樣式",
    options: [
      { label: "預設無襯線體 (Sans-serif)", value: "sans-serif" },
      { label: "經典襯線體 (Serif)", value: "serif" },
      { label: "優雅手寫體 (Cursive)", value: "cursive" },
      { label: "等寬體 (Monospace)", value: "monospace" },
    ],
  },
  fontStyle: {
    type: "select" as const,
    label: "字體粗斜體",
    options: [
      { label: "標準 (Normal)", value: "normal" },
      { label: "斜體 (Italic)", value: "italic" },
      { label: "粗體 (Bold)", value: "bold" },
    ],
  },
  color: {
    type: "color" as const,
    label: "字體顏色",
  },
  rotate: {
    type: "number" as const,
    label: "旋轉角度 (度 deg)",
  },
  offsetX: {
    type: "number" as const,
    label: "水平位移 X (px)",
  },
  offsetY: {
    type: "number" as const,
    label: "垂直位移 Y (px)",
  },
};

export const backgroundSchema = {
  title: { type: "text" as const, label: "標題文字" },
  bgImage: { type: "image" as const, label: "背景圖片（可從電腦選取）" },
  backgroundColor: { type: "color" as const, label: "背景底色" },
};

export const defaultTextStyles: TextStyles = {
  text: "",
  fontSize: 16,
  // fontFamily: "serif",
  fontStyle: "normal",
  color: "#3b2d1f",
  rotate: 0,
  offsetX: 0,
  offsetY: 0,
};

export type backgroundStyles = {
  bgImage: string;
  backgroundColor?: string;
};

export type TextStyles = {
  text: string;
  fontSize: number;
  fontFamily?: string; // 💡 新增：字型屬性
  fontStyle: string;
  color: string;
  rotate: number;
  offsetX: number;
  offsetY: number;
};
