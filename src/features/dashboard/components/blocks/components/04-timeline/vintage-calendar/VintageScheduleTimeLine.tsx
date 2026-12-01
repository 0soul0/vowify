"use client";

import { useMemo, useState } from "react";
import "../vintage-calendar/vintage.theme.css";

import { VintageCalendarSheet } from "./VintageCalendarSheet";
import {
  ScheduleEventItem,
  VintageScheduleModuleProps,
} from "../timeline.types";
import { StyledParagraph } from "../../../shared/StyledParagraph ";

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
  const hour = get("hour");
  const minute = get("minute");

  return `${year}.${month}.${day} (${weekday}) ${hour}:${minute}`;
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

  return (
    //  <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none"></section>
    <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5">
      <div
        className="relative mx-auto overflow-hidden bg-transparent px-3 w-full rounded-md "
        aria-label="Wedding Schedule"
      >
        {/* 復古內框線 */}
        <div className="pointer-events-none absolute inset-2.5 rounded-sm " />

        {/* RWD 雙斷點網格：手機單欄直排，桌機 12 欄左右分欄 */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10">
          {/* 1. 標題區 */}
          <header className="md:col-span-5 md:self-end">
            <p
              style={{ fontSize: data.mainTitleStyles?.fontSize }}
              className="mt-1 text-4xl tracking-tight md:leading-tight"
            >
              {data.mainTitleStyles?.text}
            </p>
            <p className="mt-1.5 text-2xl font-medium text-[#3b2d1f] sm:text-lg">
              {formatEventDateTime(data.targetDate)}
            </p>
          </header>

          {/* 2. 撕頁舊日曆模組 */}
          <div className="my-1 md:col-span-7 md:row-span-2 md:my-0">
            <VintageCalendarSheet
              targetDate={formatEventDateTime(data.targetDate)}
              items={data.items}
              activeId={activeItem.id}
              onSelect={handleSelectEvent}
            />
          </div>

          {/* 3. 時間軸清單 + 場地詳情 */}
          <div className="md:col-span-5 md:self-start">
            <div className="space-y-2.5 sm:space-y-3.5" role="tablist">
              {data.items.map((item) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectEvent(item.id)}
                    className={`flex w-full items-baseline gap-4 rounded px-2 py-1 text-left transition-all ${
                      isSelected
                        ? "bg-[#a63429]/10 text-[#1a120b]"
                        : "text-[#2b2118]/85 hover:bg-[#cbb38e]/35"
                    }`}
                  >
                    <span className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                      {item.time}
                    </span>
                    <span className="text-2xl font-bold tracking-wide sm:text-3xl">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 選中時段的動態提示卡片 */}
            <div className="mt-4 rounded border border-dashed border-[#7d6447]/60 bg-[#f4e6cf]/60 px-3.5 py-2.5 text-[#4a3928] text-[18px] sm:text-[22px]">
              <div className="flex items-center justify-between gap-2 font-bold text-[#a63429]">
                <span className="font-bold">
                  {activeItem.time} {activeItem.title}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-[#594633]">
                {activeItem.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
