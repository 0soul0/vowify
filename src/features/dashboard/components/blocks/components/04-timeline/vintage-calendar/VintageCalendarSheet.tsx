"use client";

import { useMemo } from "react";
import { ScheduleEventItem } from "../timeline.types";
import { chenYuluoyan } from "@/app/invite/[type]/page";

interface VintageCalendarSheetProps {
  title: string;
  targetDate: string;
  items: ScheduleEventItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function VintageCalendarSheet({
  title,
  targetDate,
  items,
  activeId,
  onSelect,
}: VintageCalendarSheetProps) {
  // 自動根據婚禮日期計算 [前一天, 婚禮當天]
  const calendarDays = useMemo(() => {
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
      return String(target.getDate()).padStart(2, "0");
    });
  }, [targetDate]);

  return (
    <div className="relative mx-auto w-full select-none transition-transform duration-300 md:-rotate-1 md:hover:rotate-0 lg:rotate-0">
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
      <div className="relative flex flex-col justify-between overflow-hidden px-5 pb-9 pt-12 sm:px-7 sm:pb-11 sm:pt-14 lg:px-12 lg:pb-14 lg:pt-20">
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
          <div className="relative z-10 mb-3.5 lg:mb-5 items-center justify-between pb-2 lg:pb-3">
            <h3
              style={{
                fontWeight: 700,
                fontFamily: chenYuluoyan.style.fontFamily,
              }}
              className="text-[25px] md:text-[37px] lg:text-[42px] tracking-wider text-[#241a12]"
            >
              {title}
            </h3>
            <h3
              style={{
                fontWeight: 700,
                fontFamily: chenYuluoyan.style.fontFamily,
              }}
              className="text-[32px] md:text-[48px] lg:text-[54px] tracking-wider text-[#241a12]"
            >
              {targetDate}
            </h3>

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
            {/* 可點擊的行程列 */}
            {items.map((item, index) => {
              const isSelected = item.id === activeId;
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(item.id);
                    }
                  }}
                  style={{
                    fontWeight: 600,
                    fontFamily: chenYuluoyan.style.fontFamily,
                  }}
                  key={item.id}
                  className={`text-[28px] md:text-[42px] lg:text-[46px] transition-colors lg:cursor-pointer lg:rounded-sm lg:py-1 ${
                    isSelected ? "lg:bg-[#cbb082]/35" : "lg:hover:bg-[#cbb082]/20"
                  }`}
                >
                  <div className="relative col-span-3 flex items-center">
                    <div
                      className={`relative h-10 w-15 md:h-15 md:w-23 lg:h-16 lg:w-24 shrink-0 overflow-hidden ${
                        index == 0 ? "translate-y-2.5" : ""
                      }`}
                    >
                      <img
                        src={item.icon}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full scale-180 object-contain"
                      />
                    </div>
                    <span className="font-mono text-[#38291b] md:px-4">
                      {item.time}
                    </span>
                    <span className="text-[#1e150e] ps-2">{item.title}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}