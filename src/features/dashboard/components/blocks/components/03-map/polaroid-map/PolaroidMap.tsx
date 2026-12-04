import { section } from "framer-motion/client";
import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { MapProps } from "../map.type";
import { titleFont } from "@/app/invite/[type]/page";

export default function PolaroidMap({
  is3d,
  mapConfig,
}: { is3d: string } & MapProps) {
  const { queryStyles, captionStyles, noteStyles } = mapConfig;

  const encodedQuery = encodeURIComponent(queryStyles.text);
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const ismap3d = is3d == "true";

  return (
    <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5">
      <a
        href={externalMapUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`在 Google 地圖開啟 ${captionStyles.text}（${queryStyles.text}）`}
        className="group block w-full focus:outline-none"
      >
        <div className="relative mx-auto w-full h-88 sm:h-164 rotate-[-0.4deg] bg-transparent">
          {/* 拍立得相紙外框 */}
          {ismap3d ? (
            <img
              src="/images/map_3D.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full p-3"
            />
          ) : (
            <img
              src="/images/map.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full p-3"
            />
          )}

          {/* 拍立得下方留白處的文字 */}
          <figcaption className="absolute bottom-[2.5%] left-[7%] right-[7%] h-[17%] z-40 flex items-center justify-between gap-2 px-1 font-serif select-none pointer-events-none">
            <div className="min-w-0 relative">
              {/* 局部柔邊底襯：只墊在文字後方，隔開地圖線條干擾 */}
              <div
                aria-hidden="true"
                className="
        pointer-events-none absolute -inset-x-3 -inset-y-1.5 -z-10
        rounded-xl bg-[#EFE0BE]/85 blur-[6px]
      "
              />

              <StyledParagraph styles={captionStyles} className="text-black" />
              <StyledParagraph styles={queryStyles} className="text-black" />
            </div>
          </figcaption>
        </div>
      </a>
    </section>
  );
}
