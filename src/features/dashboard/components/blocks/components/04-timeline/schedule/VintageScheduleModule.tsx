'use client';

import React from 'react';


import '../schedule/vintage-theme.css';
import { useScheduleModule } from './useScheduleModule';
import { PaperTheme, VintageScheduleModuleProps } from './schedule.types';
import { TypewriterText } from './TypewriterText';
import { VintageCalendarSheet } from './VintageCalendarSheet';
import { ScheduleActionBar } from './ScheduleActionBar';
import { RsvpModal } from './RsvpModal';

const THEME_CLASS_MAP: Record<PaperTheme, string> = {
  parchment: 'vintage-theme-parchment',
  kraft: 'vintage-theme-kraft',
  ivory: 'vintage-theme-ivory',
};

export function VintageScheduleModule({
  weddingSlug = 'lin-chen-2024',
  initialData,
  theme = 'parchment',
  enableTypewriter = true,
  className = '',
  onEventSelect,
  onRsvpSuccess,
}: VintageScheduleModuleProps) {
  const {
    data,
    loading,
    activeId,
    activeItem,
    selectEvent,
    isRsvpOpen,
    openRsvp,
    closeRsvp,
  } = useScheduleModule(weddingSlug, initialData, onEventSelect);

  if (loading || !data || !activeItem) {
    return (
      <div className={`parchment-surface mx-auto max-w-[440px] rounded-md p-8 text-center font-mono text-sm ${className}`}>
        LOADING SCHEDULE...
      </div>
    );
  }

  return (
    <section
      className={`parchment-surface ${THEME_CLASS_MAP[theme]} relative mx-auto w-full max-w-[440px] rounded-md border border-[#8a7052]/60 px-5 py-7 sm:px-7 md:max-w-[920px] md:px-12 md:py-11 ${className}`}
      aria-label="Wedding Schedule"
    >
      {/* 復古內框線 */}
      <div className="pointer-events-none absolute inset-2.5 rounded-sm border border-[#7d6447]/30" />

      {/* RWD 雙斷點網格：手機單欄直排，桌機 12 欄左右分欄 */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10">
        
        {/* 1. 標題區 */}
        <header className="md:col-span-5 md:self-end">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#4d3c2b] sm:text-sm">
            {enableTypewriter ? (
              <TypewriterText text={data.sectionLabel || 'SCHEDULE'} speed={65} />
            ) : (
              data.sectionLabel || 'SCHEDULE'
            )}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold tracking-tight text-[#1f1710] sm:text-4xl md:text-[42px] md:leading-tight">
            {enableTypewriter ? (
              <TypewriterText text={data.mainTitle || 'Vintage Calendar'} delay={400} speed={50} />
            ) : (
              data.mainTitle || 'Vintage Calendar'
            )}
          </h2>
          <p className="mt-1.5 font-serif text-base font-medium text-[#3b2d1f] sm:text-lg">
            {enableTypewriter ? (
              <TypewriterText text={data.dateDisplay} delay={1100} speed={45} />
            ) : (
              data.dateDisplay
            )}
          </p>
        </header>

        {/* 2. 撕頁舊日曆模組 */}
        <div className="my-1 md:col-span-7 md:row-span-2 md:my-0">
          <VintageCalendarSheet
            headerText={data.lunarOrZhDate}
            stampText={data.stampText}
            items={data.items}
            activeId={activeId}
            onSelect={selectEvent}
          />
        </div>

        {/* 3. 時間軸清單 + 場地詳情 + 三顆行動按鈕 */}
        <div className="md:col-span-5 md:self-start">
          <div className="space-y-2.5 sm:space-y-3.5" role="tablist">
            {data.items.map((item, idx) => {
              const isSelected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectEvent(item.id)}
                  className={`flex w-full items-baseline gap-4 rounded px-2 py-1 text-left transition-all ${
                    isSelected
                      ? 'bg-[#a63429]/10 text-[#1a120b]'
                      : 'text-[#2b2118]/85 hover:bg-[#cbb38e]/35'
                  }`}
                >
                  <span className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                    {enableTypewriter ? (
                      <TypewriterText text={item.time} delay={1500 + idx * 320} speed={50} />
                    ) : (
                      item.time
                    )}
                  </span>
                  <span className="text-2xl font-bold tracking-wide sm:text-3xl">
                    {enableTypewriter ? (
                      <TypewriterText
                        text={item.title}
                        delay={1750 + idx * 320}
                        speed={75}
                        showCursor={isSelected}
                      />
                    ) : (
                      item.title
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 選中時段的動態提示卡片 */}
          <div className="mt-4 rounded border border-dashed border-[#7d6447]/60 bg-[#f4e6cf]/60 px-3.5 py-2.5 text-xs text-[#4a3928] sm:text-sm">
            <div className="flex items-center justify-between font-bold text-[#a63429]">
              <span>
                {activeItem.time} {activeItem.title}（{activeItem.enTitle}）
              </span>
              <span>{activeItem.locationDetail}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#594633]">
              {activeItem.note}
            </p>
          </div>

          {/* 地點標示 */}
          <div className="mt-4 flex items-center gap-2 text-base font-bold text-[#261d15] sm:text-lg">
            <span className="text-[#a63429]" aria-hidden="true">📍</span>
            <span>Location：{data.venueName}</span>
          </div>

          {/* 底部行動按鈕列 */}
          <ScheduleActionBar
            calendarApiUrl={`/api/wedding/${data.slug}/calendar`}
            mapUrl={data.mapUrl}
            onOpenRsvp={openRsvp}
          />
        </div>
      </div>

      {/* RSVP 回覆彈窗 */}
      <RsvpModal
        open={isRsvpOpen}
        weddingSlug={data.slug}
        venueLabel={`${data.dateDisplay} ・ ${data.venueName}`}
        onClose={closeRsvp}
        onSuccess={onRsvpSuccess}
      />
    </section>
  );
}