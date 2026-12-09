"use client";

import { useMemo, useState } from "react";
import "../vintage-calendar/vintage.theme.css";

import { VintageCalendarSheet } from "./VintageCalendarSheet";
import {
  ScheduleEventItem,
  VintageScheduleModuleProps,
} from "../timeline.types";
import { chenYuluoyan } from "@/app/invite/[type]/page";

function formatEventDateTime(isoString: string | undefined): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const parts = new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const year = get("year");
  const month = get("month");
  const day = get("day");
  const weekday = get("weekday").replace("週", ""); // 轉成單字：六

  return `${year}.${month}.${day} (${weekday})`;
}

export function VintageScheduleTimeLine({
  timeLineConfig: scheduleData,
}: VintageScheduleModuleProps) {
  const data = scheduleData;

  const [selectedId, setSelectedId] = useState<string>(
    () => data?.items?.[0]?.id ?? "-1",
  );

  const activeItem = useMemo<ScheduleEventItem | null>(() => {
    if (!data?.items?.length) return null;
    return data.items.find((item) => item.id === selectedId) ?? data.items[0];
  }, [data, selectedId]);

  const handleSelectEvent = (id: string) => {
    setSelectedId(id);
  };

  if (!data || !activeItem) {
    return (
      <div className="parchment-surface mx-auto max-w-110 rounded-md p-8 text-center font-mono text-sm">
        NO SCHEDULE DATA PROVIDED
      </div>
    );
  }

  const formattedDate = formatEventDateTime(data.targetDate);
  const mainTitle = data.mainTitleStyles?.text || "";

  return (
    <section className="relative bg-transparent w-full max-w-[1440px] mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-3 pb-5 lg:px-10 lg:py-12">
      <div
        className="relative mx-auto overflow-hidden bg-transparent px-3 lg:px-0 w-full rounded-md"
        aria-label="Wedding Schedule"
      >
        {/* 復古內框線 */}
        <div className="pointer-events-none absolute inset-2.5 rounded-sm lg:hidden" />

        {/* 手機/平板維持原本單欄；桌機 (lg:) 改為 12 欄左右分欄 */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10 lg:gap-12">
          {/* 桌機版左側資訊與選中行程焦點卡（手機/平板隱藏，維持原本畫面） */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between gap-6 rounded-md border border-[#8c6d46]/40 bg-[#f6ebd7]/75 p-8 shadow-[0_12px_28px_rgba(0,0,0,0.22)] backdrop-blur-[2px]">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#6e5132] uppercase">
                WEDDING SCHEDULE
              </p>
              <h2
                style={{
                  fontSize: data.mainTitleStyles?.fontSize || "36px",
                  fontWeight: 700,
                  fontFamily: chenYuluoyan.style.fontFamily,
                }}
                className="mt-2 text-[#241a12] leading-tight"
              >
                {mainTitle}
              </h2>
              {formattedDate && (
                <p className="mt-2 font-mono text-xl font-bold tracking-wider text-[#473626]">
                  {formattedDate}
                </p>
              )}
            </div>

            <div className="h-px w-full bg-[#473626]/25" />

            {/* 目前點選的行程重點 */}
            <div className="rounded-sm border border-[#473626]/25 bg-[#ead7b7]/55 p-5">
              <div className="flex items-center gap-3">
                {activeItem.icon && (
                  <img
                    src={activeItem.icon}
                    alt=""
                    aria-hidden="true"
                    className="h-11 w-11 shrink-0 object-contain"
                  />
                )}
                <div>
                  <p className="font-mono text-base font-semibold text-[#5c4428]">
                    {activeItem.time}
                  </p>
                  <p
                    style={{ fontFamily: chenYuluoyan.style.fontFamily }}
                    className="text-3xl font-bold text-[#1e150e] leading-snug"
                  >
                    {activeItem.title}
                  </p>
                </div>
              </div>
              {"description" in activeItem &&
                typeof activeItem.description === "string" &&
                activeItem.description && (
                  <p
                    style={{ fontFamily: chenYuluoyan.style.fontFamily }}
                    className="mt-3 text-2xl text-[#38291b] leading-relaxed"
                  >
                    {activeItem.description}
                  </p>
                )}
            </div>

            <p className="text-xs text-[#5c4428]/80 font-mono">
              點擊右側日曆行程可切換檢視
            </p>
          </aside>

          {/* 撕頁舊日曆模組：手機/平板佔滿 12 欄，桌機佔右側 7 欄 */}
          <div className="col-span-12 lg:col-span-7">
            <VintageCalendarSheet
              title={mainTitle}
              targetDate={formattedDate}
              items={data.items}
              activeId={activeItem.id}
              onSelect={handleSelectEvent}
            />
          </div>
        </div>
      </div>
    </section>
  );
}