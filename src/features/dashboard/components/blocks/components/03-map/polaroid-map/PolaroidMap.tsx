import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { MapProps } from "../map.type";

export default function PolaroidMap({ mapConfig }: MapProps) {
  const { queryStyles, captionStyles } = mapConfig;

  const encodedQuery = encodeURIComponent(queryStyles.text);
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=18&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    //  <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-1 px-1 pb-5"></section>
    <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5">
      <a
        href={externalMapUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`在 Google 地圖開啟 ${captionStyles.text}（${queryStyles.text}）`}
        className="group block w-full focus:outline-none"
      >
        <figure
          className="relative mx-auto w-full rotate-[-0.6deg] bg-[#EAE2D3] p-3 pb-4 sm:p-4 sm:pb-9 text-[#241D17] shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_4px_12px_rgba(0,0,0,0.35)] 
        transition-all duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5 group-focus-visible:ring-2
         group-focus-visible:ring-[#C4933B]"
        >
          {/* 相紙微微泛黃與邊緣陳舊感 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(120,98,70,0.28)]"
          />

          {/* 頂部中央立體黃銅圖釘 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-1/2 z-30 -translate-x-1/2"
          >
            <span className="absolute top-2 left-2.5 h-4 w-4 rounded-full bg-black/50 blur-[2px]" />
            <span className="relative block h-4 w-4 rounded-full border border-[#594016] bg-[radial-gradient(circle_at_32%_28%,#FCE59C_0%,#C4933B_55%,#634615_100%)] shadow-[0_2px_4px_rgba(0,0,0,0.65)]" />
          </div>

          {/* 拍立得照片視窗（點擊整塊地圖開啟外部 Google Map） */}
          <div
            className={`relative w-full h-62.5 sm:h-125 overflow-hidden border border-[#BEB3A0] bg-[#1E1B18]`}
          >
            <iframe
              title={`${captionStyles.text} - ${queryStyles.text}`}
              src={embedSrc}
              width="100%"
              height="100%"
              tabIndex={-1}
              style={{
                border: 0,
                pointerEvents: "none",
                filter:
                  "grayscale(100%) contrast(1.12) brightness(0.95) sepia(0.12)",
              }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* 相片暗角 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(0,0,0,0.42)]"
            />

            {/* 滑鼠移入或聚焦時的開啟提示徽章 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 rounded bg-[#1E1712]/85 px-2.5 py-1 font-serif text-xs tracking-wider text-[#EAE2D3] opacity-90 shadow transition-opacity group-hover:opacity-100"
            >
              點擊開啟 Google 地圖 ↗
            </div>
          </div>

          {/* 拍立得下方留白處的文字 */}
          <figcaption className="relative z-10 mt-3.5 sm:mt-4 flex items-baseline justify-between gap-2 px-1 font-serif">
            <div className="min-w-0">
              <StyledParagraph
                styles={captionStyles}
                className="truncate text-sm sm:text-lg font-semibold tracking-wider"
              />
              <StyledParagraph
                styles={queryStyles}
                className="mt-0.5 truncate font-mono"
              />
            </div>
          </figcaption>
        </figure>
      </a>
    </section>
  );
}
