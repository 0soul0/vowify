
import { ComponentConfig, CustomFieldRender } from "@puckeditor/core";
import { Calendar } from "lucide-react"; // 請依您專案實際引入的 Icon 為準

export type CoverProps = {
  // category: string,
  groomName: string;
  brideName: string;
  namesFontSize?: string;
  coverQuote: string;
  quoteFontSize?: string;
  weddingDate: string;
  weddingTime: string;
  dateFontSize?: string;
  coverPhotoUrl: string;
};

// 1. 自訂 Custom Render 函式
const renderNamesFontSize: CustomFieldRender<string | undefined> = ({ value, onChange }) => {
  const selectedValue = value ?? "text-3xl sm:text-4xl";
  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 mt-1 space-y-1.5">
      <label className="text-xs font-semibold text-gray-500 block">
        姓名字體大小 (Groom & Bride)
      </label>
      <select
        className="w-full p-2 border rounded text-sm bg-white text-gray-800"
        value={selectedValue}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="text-2xl sm:text-3xl">小 (24px/30px)</option>
        <option value="text-3xl sm:text-4xl">中 (30px/36px)</option>
        <option value="text-4xl sm:text-5xl">大 (36px/48px)</option>
        <option value="text-5xl sm:text-6xl">特大 (48px/60px)</option>
      </select>
    </div>
  );
};

const renderQuoteFontSize: CustomFieldRender<string | undefined> = ({ value, onChange }) => {
  const selectedValue = value ?? "text-xs";
  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 mt-1 space-y-1.5">
      <label className="text-xs font-semibold text-gray-500 block">
        箴言字體大小 (Quote Size)
      </label>
      <select
        className="w-full p-2 border rounded text-sm bg-white text-gray-800"
        value={selectedValue}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="text-[11px]">極小 (11px)</option>
        <option value="text-xs">小 (12px)</option>
        <option value="text-sm">中 (14px)</option>
        <option value="text-base">大 (16px)</option>
      </select>
    </div>
  );
};

// 2. 元件 Config 定義
export const CoverConfig: ComponentConfig<CoverProps> = {
  // category: "covers",
  label: "浪漫封面 (Hero Cover)",
  fields: {
    groomName: { type: "text", label: "新郎姓名 (Groom)" },
    brideName: { type: "text", label: "新娘姓名 (Bride)" },
    namesFontSize: {
      type: "custom",
      label: "姓名字體設定",
      render: renderNamesFontSize,
    },
    coverQuote: { type: "textarea", label: "浪漫箴言 (Quote)" },
    quoteFontSize: {
      type: "custom",
      label: "箴言字體設定",
      render: renderQuoteFontSize,
    },
    weddingDate: { type: "text", label: "婚禮日期 (YYYY-MM-DD)" },
    weddingTime: { type: "text", label: "宴客時間 (HH:mm)" },
    dateFontSize: {
      type: "select",
      label: "└ ↳ 日期時間字體大小",
      options: [
        { label: "極小 (11px)", value: "text-[11px]" },
        { label: "小 (12px)", value: "text-xs" },
        { label: "中 (14px)", value: "text-sm" },
        { label: "大 (16px)", value: "text-base" },
      ],
    },
    coverPhotoUrl: { type: "text", label: "封面照片 URL" },
  },

  defaultProps: {
    groomName: "Ethan",
    brideName: "Olivia",
    namesFontSize: "text-3xl sm:text-4xl",
    coverQuote: "在浩瀚宇宙中，我們於此相遇、許下永恆諾言。",
    quoteFontSize: "text-xs",
    weddingDate: "2026-11-28",
    weddingTime: "12:00",
    dateFontSize: "text-xs",
    coverPhotoUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=1200",
  },

  // 🌟 必須要有這個頂層 render 函式（剛才型別報錯就是因為漏掉此處）
  render: ({
    groomName = "Ethan",
    brideName = "Olivia",
    namesFontSize = "text-3xl sm:text-4xl",
    coverQuote,
    quoteFontSize = "text-xs",
    weddingDate,
    weddingTime,
    dateFontSize = "text-xs",
    coverPhotoUrl,
  }) => {
    const defaultImage =
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=1200";

    return (
      <div className="relative min-h-[460px] flex flex-col justify-end p-6 text-white overflow-hidden shrink-0">
        <img
          src={coverPhotoUrl?.trim() ? coverPhotoUrl : defaultImage}
          alt={`${groomName} & ${brideName} Wedding Cover`}
          className="absolute inset-0 w-full h-full object-cover brightness-[0.82]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20 pointer-events-none" />

        <div className="relative z-10 text-center space-y-3 pb-2">
          <span className="text-[11px] uppercase tracking-[0.3em] text-[#C5A880] font-medium block">
            Wedding Invitation
          </span>

          <h1 className={`font-serif tracking-wide font-normal text-white ${namesFontSize}`}>
            {groomName}
            <span className="text-[#C5A880] font-light mx-2">&</span>
            {brideName}
          </h1>

          {coverQuote && (
            <p className={`text-white/90 italic font-serif px-4 line-clamp-2 ${quoteFontSize}`}>
              {coverQuote}
            </p>
          )}

          {(weddingDate || weddingTime) && (
            <div className={`pt-2 flex items-center justify-center gap-2 font-sans text-white/80 ${dateFontSize}`}>
              <Calendar className="w-3.5 h-3.5 text-[#C5A880]" />
              {weddingDate && <span>{weddingDate}</span>}
              {weddingDate && weddingTime && <span>•</span>}
              {weddingTime && <span>{weddingTime}</span>}
            </div>
          )}
        </div>
      </div>
    );
  },
};