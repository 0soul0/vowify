import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { MapProps } from "../map.type";

export default function PolaroidMap({ mapConfig }: MapProps) {
  const { queryStyles, captionStyles, noteStyles } = mapConfig;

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
        <div className="relative mx-auto w-full h-88 sm:h-164 rotate-[-0.4deg] bg-transparent">
          {/* 唯一正中間卡片頂端圖釘 */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 translate-y-1 z-40 drop-shadow-md pointer-events-none"
          >
            {/* 釘孔陰影（緊貼圖釘針尖扎入點，不飄浮） */}
            <span className="pointer-events-none absolute top-3.5 md:top-4 left-1/2 -translate-x-1/2 flex items-center justify-center">
              <span className="w-5 h-2 rounded-full bg-black/55 blur-[1px]" />
              <span className="absolute w-1.5 h-1 rounded-full bg-[#241608]" />
            </span>
            {/* 精緻復古黃銅圖釘 SVG（壓低位置使針尖實實在在扎入釘孔） */}
            <span className="pointer-events-none absolute -top-5 md:-top-6 left-1/2 -translate-x-1/2 drop-shadow-[0_2px_3px_rgba(0,0,0,0.38)]">
              <svg
                className="w-8 h-11 md:w-9 md:h-12 overflow-visible"
                viewBox="0 0 48 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* 釘頭古銅金放射漸層 */}
                  <radialGradient
                    id="vintage-pin-head"
                    cx="36%"
                    cy="28%"
                    r="72%"
                  >
                    <stop offset="0%" stopColor="#FFF5D6" />
                    <stop offset="28%" stopColor="#E6C37A" />
                    <stop offset="68%" stopColor="#A67C3D" />
                    <stop offset="100%" stopColor="#5C3E18" />
                  </radialGradient>
                  {/* 內盤雕刻凹槽漸層 */}
                  <radialGradient
                    id="vintage-pin-inlay"
                    cx="40%"
                    cy="35%"
                    r="65%"
                  >
                    <stop offset="0%" stopColor="#F5DC9C" />
                    <stop offset="55%" stopColor="#B88E4A" />
                    <stop offset="100%" stopColor="#6E4C1E" />
                  </radialGradient>
                  {/* 握柄立體金屬漸層 */}
                  <linearGradient
                    id="vintage-pin-neck"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#5A3D17" />
                    <stop offset="25%" stopColor="#D7B26A" />
                    <stop offset="45%" stopColor="#FFF0C2" />
                    <stop offset="72%" stopColor="#9E7333" />
                    <stop offset="100%" stopColor="#4A3010" />
                  </linearGradient>
                  {/* 底盤立體漸層 */}
                  <linearGradient
                    id="vintage-pin-base"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#4F3412" />
                    <stop offset="22%" stopColor="#CFA75C" />
                    <stop offset="44%" stopColor="#FCE9B5" />
                    <stop offset="78%" stopColor="#8F6529" />
                    <stop offset="100%" stopColor="#3E270C" />
                  </linearGradient>
                  {/* 鋼鐵針尖漸層 */}
                  <linearGradient
                    id="vintage-pin-needle"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#55524E" />
                    <stop offset="40%" stopColor="#EAE6DF" />
                    <stop offset="75%" stopColor="#8E8982" />
                    <stop offset="100%" stopColor="#3B3834" />
                  </linearGradient>
                </defs>

                {/* 鋼鐵針尖 */}
                <path
                  d="M22.2 42 L25.8 42 L24.4 58.5 C24.2 59.5 23.8 59.5 23.6 58.5 Z"
                  fill="url(#vintage-pin-needle)"
                />
                {/* 針尖與底盤交接暗部 */}
                <ellipse
                  cx="24"
                  cy="42"
                  rx="2.6"
                  ry="0.9"
                  fill="#2C1C09"
                  opacity="0.7"
                />

                {/* 下底盤（貼近紙面的寬邊緣） */}
                <ellipse
                  cx="24"
                  cy="40.5"
                  rx="11.5"
                  ry="4"
                  fill="#422B0F"
                  stroke="#321F09"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx="24"
                  cy="38.5"
                  rx="11.5"
                  ry="3.8"
                  fill="url(#vintage-pin-base)"
                  stroke="#6D4B1D"
                  strokeWidth="0.7"
                />
                {/* 底盤邊緣細高光 */}
                <path
                  d="M14.5 38.2 C18 39.8 30 39.8 33.5 38.2"
                  stroke="#FFF3CE"
                  strokeWidth="0.6"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />

                {/* 束腰握柄 */}
                <path
                  d="M17.8 23.5 C19.4 28.5 19.6 33.5 18 37.8 C20.8 39.2 27.2 39.2 30 37.8 C28.4 33.5 28.6 28.5 30.2 23.5 Z"
                  fill="url(#vintage-pin-neck)"
                  stroke="#5E3F16"
                  strokeWidth="0.75"
                />

                {/* 頂部寬圓帽底緣 */}
                <ellipse
                  cx="24"
                  cy="20.5"
                  rx="16.5"
                  ry="8.2"
                  fill="#4F3412"
                  stroke="#362209"
                  strokeWidth="0.9"
                />
                {/* 頂部寬圓帽主體 */}
                <ellipse
                  cx="24"
                  cy="17.8"
                  rx="16.5"
                  ry="8.2"
                  fill="url(#vintage-pin-head)"
                  stroke="#704D1E"
                  strokeWidth="0.9"
                />

                {/* 復古同心刻紋外圈 */}
                <ellipse
                  cx="24"
                  cy="17.5"
                  rx="13.2"
                  ry="6.1"
                  fill="none"
                  stroke="#6B481B"
                  strokeWidth="0.75"
                  strokeDasharray="1.8 1.5"
                  opacity="0.75"
                />
                {/* 內盤浮雕凹槽 */}
                <ellipse
                  cx="24"
                  cy="17.3"
                  rx="10.2"
                  ry="4.5"
                  fill="url(#vintage-pin-inlay)"
                  stroke="#FCE7B2"
                  strokeWidth="0.55"
                  strokeOpacity="0.6"
                />

                {/* 中央古典四芒星徽章刻紋 */}
                <path
                  d="M24 14.3 L25.1 16.5 L28.2 17.3 L25.1 18.1 L24 20.3 L22.9 18.1 L19.8 17.3 L22.9 16.5 Z"
                  fill="#5A3C15"
                  opacity="0.68"
                />
                <circle
                  cx="24"
                  cy="17.3"
                  r="0.9"
                  fill="#FFF3CF"
                  opacity="0.85"
                />

                {/* 頂蓋左上角柔和鏡面高光 */}
                <path
                  d="M12.5 14.2 C15.2 11.4 20.8 10.6 25.5 11.2"
                  stroke="#FFFDF4"
                  strokeWidth="1.2"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>

          {/* </div> */}

          {/* 【地圖視窗容器】 */}
          {/* 調整 top/left 使其更貼合底片的內框 border，並加上微幅圓角 rounded 防止直角溢出 */}
          <div className="absolute top-[6%] left-[6%] right-[6%] bottom-[17%] z-10">
            {/* 1. 地圖 iframe */}
            <iframe
              title={`${captionStyles.text} - ${queryStyles.text}`}
              src={embedSrc}
              width="100%"
              height="100%"
              tabIndex={-1}
              style={{
                border: 0,
                pointerEvents: "none",
                // 增強紙張感濾鏡：提高對比、降低亮度、套用暖褐色調、並模擬紙張微顆粒與霧面
                filter:
                  "grayscale(100%) contrast(0.95) brightness(0.92) sepia(0.24) saturate(0.85)",
              }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* 拍立得相紙外框 */}
          <img
            src="/images/photo-polaroid.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full"
          />

          {/* 拍立得下方留白處的文字 */}
          {/* z-index 提升至 40，確保文字與底片一體，且字體可微調為更仿舊或手寫風格 */}
          <figcaption className="absolute bottom-[3%] left-[8%] right-[8%] h-[16%] z-40 flex items-center justify-between gap-2 px-1 font-serif select-none pointer-events-none">
            <div className="min-w-0">
              <StyledParagraph
                styles={captionStyles}
                className="truncate text-sm sm:text-lg font-semibold tracking-wider text-[#2e2620]/90" // 稍微調柔和
              />
              <StyledParagraph
                styles={queryStyles}
                className="mt-0.5 truncate font-mono text-xs sm:text-sm text-[#4a3f35]/80"
              />
            </div>
          </figcaption>
        </div>
      </a>
    </section>
  );
}
