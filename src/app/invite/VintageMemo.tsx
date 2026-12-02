import { Fragment, type CSSProperties, type ReactNode } from "react";

interface VintageMemoProps {
  /** 備註標題（選填） */
  title?: string;
  /** 備註內容（支援 \n 與 <br> 換行） */
  text?: string;
  /** 也可直接傳入 children */
  children?: ReactNode;
  /** 筆記本底圖路徑（對應上方去背後的正面筆記本圖片） */
  bgImage?: string;
  /** 自訂外層樣式 */
  style?: CSSProperties;
  /** 自訂 className */
  className?: string;
}

function renderLineBreaks(value: ReactNode): ReactNode {
  if (typeof value !== "string") return value;

  const normalized = value.replace(/<br\s*\/?>/gi, "\n").replace(/\\n/g, "\n");

  const lines = normalized.split("\n");

  return lines.map((line, index) => (
    <Fragment key={index}>
      {line}
      {index < lines.length - 1 && <br />}
    </Fragment>
  ));
}

export function VintageMemo({
  title,
  text,
  children,
  bgImage = "/vintage-notepad.jpg", // 替換為你儲存的正面筆記本圖片路徑
  style,
  className = "",
}: VintageMemoProps) {
  const content = children ?? text;

  return (
    <section
      className="px-5 "
      style={{
        position: "relative",
        width: "100%",
        margin: "0 auto",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        /* 頂部留白避開金屬線圈，四周依螢幕寬度自動縮放內距 */
        boxSizing: "border-box",
        color: "#3b2f2f",
      }}
    >
      {title && (
        <h3
          style={{
            margin: "0 0 clamp(8px, 2vw, 14px) 0",
            fontSize: "clamp(1.05rem, 3.2vw, 1.35rem)",
            fontWeight: 700,
            letterSpacing: "0.05em",
            borderBottom: "1px dashed rgba(92, 68, 51, 0.35)",
            paddingBottom: "6px",
            minWidth: 0,
            overflowWrap: "break-word",
          }}
        >
          {title}
        </h3>
      )}

      <p
        style={{
          margin: 0,
          width: "100%",
          minWidth: 0,
          fontSize: "clamp(0.9rem, 2.6vw, 1.05rem)",
          lineHeight: 1.75,
          letterSpacing: "0.03em",
          /* 確保寬度不足時自動折行，且不會被空白撐爆 */
          whiteSpace: "normal",
          overflowWrap: "break-word",
          wordBreak: "break-word",
        }}
      >
        {renderLineBreaks(content)}
      </p>
    </section>
  );
}
