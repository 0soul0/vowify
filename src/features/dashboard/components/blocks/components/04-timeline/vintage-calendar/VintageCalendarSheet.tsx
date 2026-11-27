"use client";

import React, { useMemo } from "react";
import { ScheduleEventItem } from "../timeline.types";

const MONTH_ABBR = [
  "Jan.",
  "Feb.",
  "Mar.",
  "Apr.",
  "May",
  "Jun.",
  "Jul.",
  "Aug.",
  "Sep.",
  "Oct.",
  "Nov.",
  "Dec.",
] as const;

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
      return ["-", "-", "-"];
    }

    return [-1, 0, 1].map((offset) => {
      const target = new Date(baseDate);
      target.setDate(baseDate.getDate() + offset);
      // 補零成兩位數 (例如 08, 18)，若不需要補零可改為 String(target.getDate())
      return String(target.getDate()).padStart(2, "0");
    });
  }, [targetDate]);

  const formatVintageDate = (input: string | Date) => {
    const date =
      typeof input === "string"
        ? (() => {
            const match = input
              .trim()
              .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
            if (match) {
              const [, y, m, d] = match.map(Number);
              return new Date(y, m - 1, d);
            }
            return new Date(input);
          })()
        : new Date(input);

    if (Number.isNaN(date.getTime())) {
      return String(input);
    }

    const year = date.getFullYear();
    const monthLabel = MONTH_ABBR[date.getMonth()];
    // 若希望個位數補零（如 08）可改用 String(date.getDate()).padStart(2, "0")
    const day = String(date.getDate());

    return `${year}年 ${monthLabel} ${day}`;
  };

  return (
    <div className="relative mx-auto w-full select-none transition-transform duration-300 md:-rotate-1 md:hover:rotate-0">
      {/* 撕頁卡片本體：增加高度與上下留白 */}
      <div className="torn-calendar-sheet aged-paper-crease relative flex flex-col justify-between overflow-hidden rounded-xs px-4 pb-8 pt-6 sm:px-5 sm:pb-10 sm:pt-7">
        {/* 歲月茶漬與泛黃暈染層 */}
        <div
          className="aged-tea-stain pointer-events-none"
          aria-hidden="true"
        />

        {/* 上半部：裝訂孔、標題、日曆表格 */}
        <div>
          {/* 頂部撕頁裝訂孔與虛線 */}
          <div className="relative z-10 mb-3 flex items-center justify-between px-3 text-[11px] font-bold tracking-widest text-[#5c4936]/75">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#6e553b]/60 bg-[#a98b63]/35 shadow-inner">
              •
            </span>
            <span className="mx-3 h-px flex-1 border-b border-dashed border-[#7a5f43]/55" />
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#6e553b]/60 bg-[#a98b63]/35 shadow-inner">
              •
            </span>
          </div>

          {/* 日曆主標題列 + 右上角褪色紅墨水印記 */}
          <div className="relative z-10 mb-3.5 flex items-center justify-between border-b-2 border-[#473626]/85 pb-2">
            <h3 className="text-xl font-bold tracking-wider text-[#241a12] sm:text-2xl">
              {formatVintageDate(targetDate)}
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
          </div>

          {/* 復古格線日曆表格 */}
          <div className="relative z-10 border border-[#69523b]/75 bg-[#ead7b7]/45 text-sm">
            {/* 欄位表頭 */}
            <div className="grid grid-cols-6 border-b border-[#69523b]/65 bg-[#dcc39c]/35 text-center font-mono text-[11px] text-[#4a3827]">
              <div className="border-r border-[#69523b]/55 py-2 font-semibold">
                NO.
              </div>
              <div className="col-span-2 border-r border-[#69523b]/55 py-2 tracking-widest">
                TIME / EVENT
              </div>
              <div className="col-span-3 py-2 font-semibold tracking-widest text-[#9e2f24]">
                WEDDING DAY
              </div>
            </div>

            {/* 可點擊的行程列 */}
            {items.map((item, index) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`group grid w-full grid-cols-6 border-b border-[#69523b]/55 text-left transition-colors last:border-b-0 focus:outline-none ${
                    isActive
                      ? "bg-[#9e2f24]/15 ring-1 ring-inset ring-[#9e2f24]/55"
                      : "hover:bg-[#cfaE82]/35"
                  }`}
                >
                  <div className="flex items-center justify-center border-r border-[#69523b]/55 py-3.5 font-mono text-xs font-semibold italic text-[#9e2f24] sm:py-4">
                    {index + 1}
                  </div>

                  <div className="col-span-2 flex items-center gap-1.5 border-r border-[#69523b]/55 px-2 py-3.5 sm:py-4">
                    <span className="font-mono text-xs font-bold text-[#38291b] sm:text-sm">
                      {item.time}
                    </span>
                    <span className="font-bold text-[#1e150e] sm:text-base">
                      {item.title}
                    </span>
                  </div>

                  {calendarDays.map((day, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-center border-r border-[#69523b]/55 py-3.5 font-mono text-xs last:border-r-0 sm:py-4 ${
                        isActive && idx === 1
                          ? "font-extrabold text-[#9e2f24] underline decoration-wavy"
                          : "text-[#473626]/85"
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                </button>
              );
            })}

            {/* 底部提示列 */}
            <div className="grid grid-cols-6 text-center font-mono text-xs text-[#594532]/80">
              <div className="border-r border-[#69523b]/55 py-2.5 italic text-[#9e2f24]">
                ✦
              </div>
              <div className="col-span-3 border-r border-[#69523b]/55 px-2.5 py-2.5 text-left text-[11px]">
                點擊上方任一時段查看場地與提醒
              </div>
              <div className="col-span-2 py-2.5" />
            </div>
          </div>
        </div>

        {/* 右下角斑駁歲月感硃砂圓印章 */}
        <div
          aria-hidden="true"
          className="vintage-ink-stamp pointer-events-none absolute bottom-1 right-2 z-20 flex h-14 w-14 -rotate-12 items-center justify-center rounded-full border-2 border-dashed border-[#9e2f24]/80 bg-[#9e2f24]/5 text-[#9e2f24]/85"
        >
          <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-[#9e2f24]/65 text-[10px] font-bold leading-tight tracking-tighter">
            <span>百年</span>
            <span>好合</span>
          </div>
        </div>
      </div>
    </div>
  );
}
