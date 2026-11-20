'use client';

import React from 'react';
import { ScheduleEventItem } from './schedule.types';


interface VintageCalendarSheetProps {
  headerText: string;
  stampText?: [string, string];
  items: ScheduleEventItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function VintageCalendarSheet({
  headerText,
  stampText = ['百年', '好合'],
  items,
  activeId,
  onSelect,
}: VintageCalendarSheetProps) {
  return (
    <div className="relative mx-auto w-full max-w-[390px] select-none transition-transform duration-300 md:-rotate-1 md:hover:rotate-0">
      {/* 撕頁卡片本體 */}
      <div className="torn-calendar-sheet aged-paper-crease relative overflow-hidden rounded-[2px] px-4 pb-6 pt-4 sm:px-5">
        {/* 歲月茶漬與泛黃暈染層 */}
        <div className="aged-tea-stain pointer-events-none" aria-hidden="true" />

        {/* 頂部撕頁裝訂孔與虛線 */}
        <div className="relative z-10 mb-2.5 flex items-center justify-between px-3 text-[11px] font-bold tracking-widest text-[#5c4936]/75">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#6e553b]/60 bg-[#a98b63]/35 shadow-inner">
            •
          </span>
          <span className="mx-3 h-[1px] flex-1 border-b border-dashed border-[#7a5f43]/55" />
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#6e553b]/60 bg-[#a98b63]/35 shadow-inner">
            •
          </span>
        </div>

        {/* 日曆主標題列 + 右上角褪色紅墨水印記 */}
        <div className="relative z-10 mb-2.5 flex items-center justify-between border-b-2 border-[#473626]/85 pb-1.5">
          <h3 className="text-xl font-bold tracking-wider text-[#241a12] sm:text-2xl">
            {headerText}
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
            <div className="border-r border-[#69523b]/55 py-1.5 font-semibold">
              NO.
            </div>
            <div className="col-span-2 border-r border-[#69523b]/55 py-1.5 tracking-widest">
              TIME / EVENT
            </div>
            <div className="col-span-3 py-1.5 tracking-widest text-[#9e2f24] font-semibold">
              WEDDING DAY
            </div>
          </div>

          {/* 可點擊的行程列 */}
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`group grid w-full grid-cols-6 border-b border-[#69523b]/55 text-left transition-colors last:border-b-0 focus:outline-none ${
                  isActive
                    ? 'bg-[#9e2f24]/15 ring-1 ring-inset ring-[#9e2f24]/55'
                    : 'hover:bg-[#cfaE82]/35'
                }`}
              >
                {/* 左側流程序號（紅墨水手寫感） */}
                <div className="flex items-center justify-center border-r border-[#69523b]/55 py-2.5 font-mono text-xs italic font-semibold text-[#9e2f24]">
                  {item.calendarDayNum}
                </div>

                {/* 中間時間 + 活動名稱 */}
                <div className="col-span-2 flex items-center gap-1.5 border-r border-[#69523b]/55 px-2 py-2.5">
                  <span className="font-mono text-xs font-bold text-[#38291b] sm:text-sm">
                    {item.time}
                  </span>
                  <span className="font-bold text-[#1e150e] sm:text-base">
                    {item.title}
                  </span>
                </div>

                {/* 右側婚禮日期格（SEP / 14 / SAT） */}
                {item.rowDates.map((d: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined, idx: React.Key | null | undefined) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-center border-r border-[#69523b]/55 py-2.5 font-mono text-xs last:border-r-0 ${
                      isActive && idx === 1
                        ? 'font-extrabold text-[#9e2f24] underline decoration-wavy'
                        : 'text-[#473626]/85'
                    }`}
                  >
                    {d}
                  </div>
                ))}
              </button>
            );
          })}

          {/* 底部提示列 */}
          <div className="grid grid-cols-6 text-center font-mono text-xs text-[#594532]/80">
            <div className="border-r border-[#69523b]/55 py-2 italic text-[#9e2f24]">
              ✦
            </div>
            <div className="col-span-3 border-r border-[#69523b]/55 px-2.5 py-2 text-left text-[11px]">
              點擊上方任一時段查看場地與提醒
            </div>
            <div className="col-span-2 py-2" />
          </div>

          {/* 右下角斑駁歲月感硃砂圓印章 */}
          <div
            aria-hidden="true"
            className="vintage-ink-stamp pointer-events-none absolute -bottom-2 right-2 flex h-14 w-14 -rotate-12 items-center justify-center rounded-full border-2 border-dashed border-[#9e2f24]/80 bg-[#9e2f24]/5 text-[#9e2f24]/85"
          >
            <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-[#9e2f24]/65 text-[10px] font-bold leading-tight tracking-tighter">
              <span>{stampText[0]}</span>
              <span>{stampText[1]}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}