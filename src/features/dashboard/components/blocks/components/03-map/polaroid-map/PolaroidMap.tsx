import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { MapProps } from "../map.type";
import { titleFont } from "@/app/invite/[type]/page";

export default function PolaroidMap({
  is3d,
  type,
  mapConfig,
}: { is3d: string; type: string } & MapProps) {
  const { queryStyles, captionStyles, noteStyles } = mapConfig;

  const encodedQuery = encodeURIComponent(queryStyles.text);
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const ismap3d = is3d == "true";

  const map_icon =
    type == "ceremony" ? "/images/map_3D_church.png" : "/images/map_3D.png";

  return (
    <section className="relative bg-transparent w-full max-w-[1440px] mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-3 pb-5 lg:px-10 lg:py-12">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* 桌機版左側場地資訊卡（手機/平板隱藏，維持原本畫面） */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-6 rounded-md border border-[#8c6d46]/40 bg-[#f6ebd7]/75 p-8 shadow-[0_12px_28px_rgba(0,0,0,0.22)] backdrop-blur-[2px]">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.22em] text-[#6e5132] uppercase">
              VENUE LOCATION
            </p>
            <div
              style={{ fontFamily: titleFont.style.fontFamily }}
              className="text-[#241a12]"
            >
              <StyledParagraph styles={captionStyles} className="text-black" />
            </div>
            <div className="text-[#3b2616]">
              <StyledParagraph styles={queryStyles} className="text-black" />
            </div>
          </div>

          {noteStyles?.text && (
            <>
              <div className="h-px w-full bg-[#473626]/25" />
              <div className="rounded-sm border border-[#473626]/25 bg-[#ead7b7]/55 p-5 text-[#38291b]">
                <StyledParagraph
                  styles={noteStyles}
                  className="text-[#1e150e]"
                />
              </div>
            </>
          )}

          <div>
            <a
              href={externalMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#7A5638]/80 bg-[#F4E6C8] px-4 py-2 font-serif text-base font-semibold tracking-wider text-[#3B2616] shadow-[0_2px_6px_rgba(59,38,22,0.25)] transition-all duration-200 hover:bg-[#FAF0D7] hover:border-[#5C3D24]"
            >
              <svg
                className="w-4 h-4 text-[#9E2A22] shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
              <span>在 Google 地圖開啟</span>
            </a>
          </div>
        </aside>

        {/* 拍立得地圖主體（手機/平板維持原高度，桌機佔右側 7 欄） */}
        <div className="w-full lg:col-span-7">
          <a
            href={externalMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`在 Google 地圖開啟 ${captionStyles.text}（${queryStyles.text}）`}
            className="group block w-full focus:outline-none"
          >
            <div className="relative mx-auto w-full h-88 sm:h-164 lg:h-[620px] xl:h-[680px] rotate-[-0.4deg] bg-transparent">
              {/* 左上角復古地圖風格標籤 */}
              <div
                aria-hidden="true"
                className="
                pointer-events-none absolute top-[10.5%] left-[7.5%] z-40
                inline-flex items-center gap-1.5
                rounded-2xl bg-[#F4E6C8]/70 px-2.5 py-1 lg:px-3.5 lg:py-1.5
                font-serif text-[14px] md:text-[20px] font-semibold tracking-wider text-[#3B2616]
                border border-[#7A5638]/80
                shadow-[0_2px_6px_rgba(59,38,22,0.28),inset_0_0_0_1px_rgba(255,248,231,0.65)]
                transition-all duration-200
                group-hover:scale-105 group-hover:bg-[#FAF0D7] group-hover:border-[#5C3D24]
              "
              >
                {/* 復古磚紅地標圖示 */}
                <svg
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9E2A22] shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                <span>點擊開啟地圖</span>
              </div>

              {/* 拍立得相紙外框 */}
              <img
                src={map_icon}
                alt=""
                aria-hidden="true"
                className="w-full h-full p-3 object-contain rounded-sm"
              />

              {/* 拍立得下方留白處的文字（桌機版改由左側資訊卡呈現，避免與地圖下方裁切重疊） */}
              <figcaption className="lg:hidden absolute bottom-[2.5%] left-[7%] right-[7%] h-[17%] z-40 flex items-center justify-between gap-2 px-1 font-serif select-none pointer-events-none">
                <div className="min-w-0 relative">
                  {/* 局部柔邊底襯：只墊在文字後方，隔開地圖線條干擾 */}
                  <div
                    aria-hidden="true"
                    className="
                    pointer-events-none absolute -inset-x-3 -inset-y-1.5 -z-10
                    rounded-xl bg-[#EFE0BE]/85 blur-[6px]
                  "
                  />

                  <StyledParagraph
                    styles={captionStyles}
                    className="text-black"
                  />
                  <StyledParagraph
                    styles={queryStyles}
                    className="text-black"
                  />
                </div>
              </figcaption>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
