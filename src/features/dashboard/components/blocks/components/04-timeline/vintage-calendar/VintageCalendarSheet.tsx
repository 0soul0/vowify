"use client";

import { useMemo } from "react";
import { ScheduleEventItem } from "../timeline.types";

interface VintageCalendarSheetProps {
  targetDate: string;
  items: ScheduleEventItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function VintageCalendarSheet({
  targetDate,
  items,
  activeId,
  onSelect,
}: VintageCalendarSheetProps) {
  // 自動根據婚禮日期計算 [前一天, 婚禮當天, 後一天]
  const calendarDays = useMemo(() => {
    // 若傳入 "YYYY-MM-DD" 字串，拆解建立本地 Date 以避免時區偏移導致日期少一天
    const baseDate =
      typeof targetDate === "string"
        ? (() => {
            const [y, m, d] = targetDate.split("-").map(Number);
            return y && m && d ? new Date(y, m - 1, d) : new Date(targetDate);
          })()
        : new Date(targetDate);

    if (Number.isNaN(baseDate.getTime())) {
      return ["-", "-"];
    }

    return [-1, 0].map((offset) => {
      const target = new Date(baseDate);
      target.setDate(baseDate.getDate() + offset);
      // 補零成兩位數 (例如 08, 18)，若不需要補零可改為 String(target.getDate())
      return String(target.getDate()).padStart(2, "0");
    });
  }, [targetDate]);

  return (
    <div className="relative mx-auto w-full select-none transition-transform duration-300 md:-rotate-1 md:hover:rotate-0">
      {/* 隱藏的 SVG 手繪墨水濾鏡：讓直挺的 CSS 框線產生手畫微抖與紙張暈墨感 */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter
            id="hand-drawn-ink"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045"
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 日曆本體：使用 schedule-bg.png 作為線圈復古紙張背景 */}
      <div className="relative flex flex-col justify-between overflow-hidden px-5 pb-9 pt-12 sm:px-7 sm:pb-11 sm:pt-14">
        <img
          src="/images/schedule-bg.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-fill"
        />

        {/* 上半部：標題、日曆表格（套用輕微 3D 透視傾斜以貼合紙張角度） */}
        <div
          className="relative z-10"
          style={{
            transform: "perspective(600px) rotateX(5.5deg)",
            transformOrigin: "50% 55%",
          }}
        >
          {/* 日曆主標題列 + 右上角褪色紅墨水印記 */}
          <div className="relative z-10 mb-3.5 flex items-center justify-between pb-2">
            <h3 className="text-2xl font-bold tracking-wider text-[#241a12] sm:text-2xl">
              {targetDate}
            </h3>
            <svg
              className="h-9 w-12 text-[#9e2f24] opacity-75"
              viewBox="0 0 64 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path
                d="M8 14 C22 8, 42 12, 54 24 C44 26, 26 22, 14 18 Z"
                fill="rgba(158,47,36,0.12)"
              />
              <path d="M18 17 L48 34 M28 12 L42 6 L46 14" />
              <circle cx="44" cy="22" r="4" />
            </svg>

            {/* 手繪雙線底線 */}
            <svg
              className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-full text-[#473626]/85"
              viewBox="0 0 400 10"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 2 4 Q 110 2, 210 5 T 398 3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 6 8 Q 140 9, 260 6 T 394 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.65"
              />
            </svg>
          </div>

          {/* 復古手繪格線日曆表格 */}
          <div className="relative z-10 bg-[#ead7b7]/20 text-sm">
            {/* 獨立的手繪線條層（套用 SVG 濾鏡，避免文字一起變模糊） */}
            <div
              aria-hidden="true"
              style={{
                filter: "url(#hand-drawn-ink)",
                borderRadius: "50px 15px 150px 15px / 15px 140px 15px 170px",
              }}
              className="pointer-events-none absolute inset-0 z-20 border-[2px] border-[#523e2b]/85"
            />

            {/* 欄位表頭 */}
            <div className="relative grid grid-cols-6 bg-[#dcc39c]/35 text-center font-mono text-[11px] text-[#4a3827]">
              <div className="relative py-2 font-semibold">
                NO.
                <span
                  aria-hidden="true"
                  style={{ filter: "url(#hand-drawn-ink)" }}
                  className="pointer-events-none absolute inset-y-0 right-0 w-[1.5px] bg-[#523e2b]/75"
                />
              </div>
              <div className="relative col-span-3 py-2 tracking-widest">
                TIME / EVENT
                <span
                  aria-hidden="true"
                  style={{ filter: "url(#hand-drawn-ink)" }}
                  className="pointer-events-none absolute inset-y-0 right-0 w-[1.5px] bg-[#523e2b]/75"
                />
              </div>
              <div className="col-span-2 py-2 font-semibold tracking-widest text-[#9e2f24]">
                WEDDING DAY
              </div>

              {/* 表頭手繪橫線 */}
              <div
                aria-hidden="true"
                style={{ filter: "url(#hand-drawn-ink)" }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#523e2b]/80"
              />
            </div>

            {/* 可點擊的行程列 */}
            {items.map((item, index) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`group relative grid w-full grid-cols-6 text-left text-[20px] font-bold transition-colors focus:outline-none sm:text-[20px] ${
                    isActive ? "bg-[#9e2f24]/15" : "hover:bg-[#cfae82]/35"
                  }`}
                >
                  {/* 選中時的手繪紅筆圈選外框 */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      style={{
                        filter: "url(#hand-drawn-ink)",
                        borderRadius:
                          "18px 240px 14px 210px / 210px 14px 240px 18px",
                      }}
                      className="pointer-events-none absolute inset-[2px] z-20 border-[2px] border-[#9e2f24]/75"
                    />
                  )}

                  <div className="relative flex items-center justify-center py-3.5 font-mono font-semibold italic text-[#9e2f24] sm:py-4">
                    {index + 1}
                    <span
                      aria-hidden="true"
                      style={{ filter: "url(#hand-drawn-ink)" }}
                      className="pointer-events-none absolute inset-y-0 right-0 w-[1.5px] bg-[#523e2b]/65"
                    />
                  </div>

                  <div className="relative col-span-3 flex items-center gap-1.5 px-2 py-3.5 sm:py-4">
                    <span className="font-mono font-bold text-[#38291b]">
                      {item.time}
                    </span>
                    <span className="font-bold text-[#1e150e]">
                      {item.title}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ filter: "url(#hand-drawn-ink)" }}
                      className="pointer-events-none absolute inset-y-0 right-0 w-[1.5px] bg-[#523e2b]/65"
                    />
                  </div>

                  {calendarDays.map((day, idx) => (
                    <div
                      key={idx}
                      className={`text-1xl relative flex items-center justify-center py-3.5 font-mono sm:py-4 ${
                        isActive && idx === 1
                          ? "font-extrabold text-[#9e2f24] underline decoration-wavy"
                          : "text-[#473626]/85"
                      }`}
                    >
                      {day}
                      {idx < calendarDays.length - 1 && (
                        <span
                          aria-hidden="true"
                          style={{ filter: "url(#hand-drawn-ink)" }}
                          className="pointer-events-none absolute inset-y-0 right-0 w-[1.5px] bg-[#523e2b]/65"
                        />
                      )}
                    </div>
                  ))}

                  {/* 列與列之間的手繪橫線 */}
                  <div
                    aria-hidden="true"
                    style={{ filter: "url(#hand-drawn-ink)" }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-[#523e2b]/65"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
