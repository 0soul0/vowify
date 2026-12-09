import { type CSSProperties, type ReactNode } from "react";
import { titleFont } from "./[type]/page";

interface VintageMemoProps {
  /** 備註標題（選填） */
  title?: string;
  /** 備註內容（支援 \n 與 <br> 換行） */
  text: string[];
  /** 也可直接傳入 children */
  children?: ReactNode;
  /** 筆記本底圖路徑（對應上方去背後的正面筆記本圖片） */
  bgImage?: string;
  /** 自訂外層樣式 */
  style?: CSSProperties;
  /** 自訂 className */
  className?: string;
}

export function VintageMemo({
  title,
  text,
  children,
  bgImage,
  style,
  className = "",
}: VintageMemoProps) {
  return (
    <div className="w-full max-w-[1440px] mx-auto lg:px-10 lg:py-8">
      <section
        className={`w-full lg:max-w-5xl mx-auto pt-4 px-6 pb-5 lg:pt-10 lg:px-14 lg:pb-12 ${className}`}
        style={{
          position: "relative",
          backgroundImage: bgImage ? `url(${bgImage})` : undefined,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          boxSizing: "border-box",
          color: "#3b2f2f",
          ...style,
        }}
      >
        {title && (
          <h3
            style={{
              fontWeight: 700,
              letterSpacing: "0.05em",
              borderBottom: "1px dashed rgba(92, 68, 51, 0.35)",
              minWidth: 0,
              overflowWrap: "break-word",
              fontFamily: titleFont.style.fontFamily,
            }}
            className="m-0 mb-[clamp(8px,2vw,14px)] lg:mb-6 pb-1.5 lg:pb-3 text-[28px] md:text-[42px] lg:text-[44px]"
          >
            {title}
          </h3>
        )}

        {/* 手機與平板維持原本上下單欄；桌機 (lg:) 改為左右雙欄呈現交通資訊 */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-8">
          <p
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              margin: 0,
              width: "100%",
              minWidth: 0,
              fontWeight: 600,
              lineHeight: 1.75,
              letterSpacing: "0.03em",
            }}
            className="text-[18px] md:text-[27px] lg:text-[24px] lg:gap-3.5 lg:rounded-sm lg:border lg:border-[#5c4433]/20 lg:bg-[#f6ebd7]/45 lg:p-5"
          >
            <img
              src="../images/icon_mrt.png"
              alt="MRT icon"
              style={{
                marginTop: 0,
                flexShrink: 0,
              }}
              className="h-9 w-9 md:h-14 md:w-14 lg:h-12 lg:w-12"
            />
            <span
              style={{
                flex: 1,
                minWidth: 0,
                whiteSpace: "normal",
                overflowWrap: "break-word",
                wordBreak: "break-word",
              }}
            >
              {text[0]}
            </span>
          </p>

          <p
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              margin: 0,
              width: "100%",
              minWidth: 0,
              fontWeight: 600,
              lineHeight: 1.75,
              letterSpacing: "0.03em",
            }}
            className="text-[18px] md:text-[27px] lg:text-[24px] lg:gap-3.5 lg:rounded-sm lg:border lg:border-[#5c4433]/20 lg:bg-[#f6ebd7]/45 lg:p-5"
          >
            <img
              src="../images/icon_car.png"
              alt="Car icon"
              style={{
                marginTop: 0,
                flexShrink: 0,
              }}
              className="h-9 w-9 md:h-14 md:w-14 lg:h-12 lg:w-12"
            />
            <span
              style={{
                flex: 1,
                minWidth: 0,
                whiteSpace: "normal",
                overflowWrap: "break-word",
                wordBreak: "break-word",
              }}
            >
              {text[1]}
            </span>
          </p>
        </div>

        {children}
      </section>
    </div>
  );
}