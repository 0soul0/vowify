"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Config, Data } from "@puckeditor/core";
import {
  ThemeTokens,
  THEME_PRESETS,
  FONT_PRESETS,
  WeddingBlocks,
  RootProps,
  FontId,
  IntroTriggerMode,
  IntroVariant,
  ThemeId,
  TextOffset,
  HeroProps,
  InvitationProps,
  VenueMapProps,
  GalleryProps,
  TimelineProps,
  RsvpFormProps,
  createOffsetField,
  getOffsetStyle,
  getFontSizeStyle,
  GiftInfoProps,
  LoveStoryProps,
  TrafficGuideProps,
} from "./wedding-types";
import { IntroOverlay } from "./IntroOverlay";

const ThemeContext = createContext<{
  tokens: ThemeTokens;
  fontFamily: string;
}>({
  tokens: THEME_PRESETS.latte.tokens,
  fontFamily: FONT_PRESETS.serif_tc.fontFamily,
});

function useWeddingStyle() {
  return useContext(ThemeContext);
}

function WeddingRoot({
  children,
  themeId = "latte",
  fontId = "serif_tc",
  introEnabled = true,
  introVariant = "envelope",
  introTriggerMode = "tap_or_auto",
  introMonogram = "J & E",
  introMonogramOffset = { x: 0, y: 0, fontSize: 30 },
  introSubtitle = "2026.11.21 • 誠摯邀請",
  introSubtitleOffset = { x: 0, y: 0, fontSize: 12 },
  introAutoDelaySec = 2.5,
}: {
  children: React.ReactNode;
  themeId?: ThemeId;
  fontId?: FontId;
  introEnabled?: boolean;
  introVariant?: IntroVariant;
  introTriggerMode?: IntroTriggerMode;
  introMonogram?: string;
  introMonogramOffset?: TextOffset;
  introSubtitle?: string;
  introSubtitleOffset?: TextOffset;
  introAutoDelaySec?: number;
}) {
  const tokens = THEME_PRESETS[themeId]?.tokens ?? THEME_PRESETS.latte.tokens;
  const fontFamily =
    FONT_PRESETS[fontId]?.fontFamily ?? FONT_PRESETS.serif_tc.fontFamily;

  const [introView, setIntroView] = useState<"content" | "freeze" | "playing">(
    "content",
  );

  const hasIntro = introEnabled && introVariant !== "none";

  const handleToggleFreeze = () => {
    setIntroView((prev) => (prev === "freeze" ? "content" : "freeze"));
  };

  return (
    <ThemeContext.Provider value={{ tokens, fontFamily }}>
      <div
        className="min-h-screen w-full overflow-x-hidden"
        style={{
          backgroundColor: tokens.surface,
          color: tokens.text,
          fontFamily,
        }}
      >
        {/* 頂部控制列（RWD 自適應） */}
        <div
          className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-2 text-xs border-b"
          style={{
            backgroundColor: tokens.cardBg,
            borderColor: tokens.border,
          }}
        >
          <span
            className="truncate max-w-[180px] sm:max-w-none text-[11px] sm:text-xs"
            style={{ color: tokens.mutedText }}
          >
            {THEME_PRESETS[themeId]?.label} · {FONT_PRESETS[fontId]?.label}
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleFreeze}
              disabled={!hasIntro}
              className="rounded-md border px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-medium disabled:opacity-40 transition"
              style={{
                borderColor: tokens.primary,
                backgroundColor:
                  introView === "freeze" ? tokens.primary : "transparent",
                color:
                  introView === "freeze" ? tokens.accentText : tokens.primary,
              }}
            >
              {introView === "freeze" ? "回到喜帖內容" : "定格開場畫面"}
            </button>
          </div>
        </div>

        {(introView === "freeze" || introView === "playing") && (
          <IntroOverlay
            enabled={introEnabled}
            variant={introVariant}
            triggerMode={introTriggerMode}
            monogram={introMonogram}
            monogramOffset={introMonogramOffset}
            subtitle={introSubtitle}
            subtitleOffset={introSubtitleOffset}
            autoDelaySec={introAutoDelaySec}
            tokens={tokens}
            onFinish={() => setIntroView("content")}
          />
        )}

        {/* 主內容容器：手機保有喜帖寬度，平板與桌機適度展開並置中 */}
        <main className="mx-auto w-full max-w-md sm:max-w-xl md:max-w-2xl pb-12 sm:pb-16">
          {children}
        </main>
      </div>
    </ThemeContext.Provider>
  );
}

// 1. Hero 主視覺元件（RWD + 文字 X/Y 位移）
function HeroBlock({
  variant,
  coverImage,
  coupleNames,
  coupleNamesOffset,
  weddingDate,
  weddingDateOffset,
}: HeroProps) {
  const { tokens } = useWeddingStyle();

  if (variant === "polaroid") {
    return (
      <section className="px-4 sm:px-6 py-6 sm:py-8 flex justify-center">
        <div
          className="w-full max-w-xs sm:max-w-sm p-3 sm:p-4 pb-6 sm:pb-7 shadow-md border rounded-sm"
          style={{
            backgroundColor: tokens.cardBg,
            borderColor: tokens.border,
          }}
        >
          <img
            src={coverImage}
            alt={coupleNames}
            className="w-full h-64 sm:h-72 md:h-80 object-cover"
          />
          <div className="mt-4 text-center">
            <div
              className="text-xl sm:text-2xl font-semibold break-words transition-transform duration-150"
              style={getOffsetStyle(coupleNamesOffset)}
            >
              {coupleNames}
            </div>
            <div
              className="text-xs sm:text-sm mt-1 transition-transform duration-150"
              style={{
                color: tokens.mutedText,
                ...getOffsetStyle(weddingDateOffset),
              }}
            >
              {weddingDate}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === "magazine") {
    return (
      <section className="px-4 sm:px-6 py-6 sm:py-8 space-y-3 sm:space-y-4">
        <div
          className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2"
          style={{ borderColor: tokens.border }}
        >
          <span
            className="text-[11px] sm:text-xs tracking-widest uppercase"
            style={{ color: tokens.primary }}
          >
            THE WEDDING ISSUE
          </span>
          <span
            className="text-xs sm:text-sm transition-transform duration-150"
            style={{
              color: tokens.mutedText,
              ...getOffsetStyle(weddingDateOffset),
            }}
          >
            {weddingDate}
          </span>
        </div>
        <h1
          className="text-3xl sm:text-4xl font-bold tracking-tight break-words transition-transform duration-150"
          style={getOffsetStyle(coupleNamesOffset)}
        >
          {coupleNames}
        </h1>
        <img
          src={coverImage}
          alt={coupleNames}
          className="w-full h-64 sm:h-80 md:h-96 object-cover rounded-md sm:rounded-lg"
        />
      </section>
    );
  }

  if (variant === "minimal") {
    return (
      <section className="px-5 sm:px-8 py-8 sm:py-12 text-center space-y-5 sm:space-y-6">
        <div
          className="text-xs sm:text-sm tracking-[0.25em] sm:tracking-[0.3em] transition-transform duration-150"
          style={{
            color: tokens.mutedText,
            ...getOffsetStyle(weddingDateOffset),
          }}
        >
          {weddingDate}
        </div>
        <h1
          className="text-2xl sm:text-3xl font-medium tracking-wider break-words transition-transform duration-150"
          style={getOffsetStyle(coupleNamesOffset)}
        >
          {coupleNames}
        </h1>
        <img
          src={coverImage}
          alt={coupleNames}
          className="mx-auto w-56 sm:w-64 md:w-72 h-72 sm:h-80 md:h-96 object-cover rounded-t-full"
        />
      </section>
    );
  }

  // full_bleed
  return (
    <section className="relative h-80 sm:h-[420px] md:h-[460px] w-full overflow-hidden">
      <img
        src={coverImage}
        alt={coupleNames}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent flex flex-col items-center justify-end p-5 sm:p-8 text-white text-center">
        <div
          className="text-xs sm:text-sm tracking-[0.22em] sm:tracking-[0.28em] transition-transform duration-150"
          style={getOffsetStyle(weddingDateOffset)}
        >
          {weddingDate}
        </div>
        <h1
          className="mt-1.5 text-3xl sm:text-4xl font-semibold break-words transition-transform duration-150"
          style={getOffsetStyle(coupleNamesOffset)}
        >
          {coupleNames}
        </h1>
      </div>
    </section>
  );
}

// 2. 邀請函引言元件（RWD + 所有文字 X/Y 位移）
function InvitationBlock({
  variant,
  groomParents,
  groomParentsOffset,
  brideParents,
  brideParentsOffset,
  message,
  messageOffset,
  signOff,
  signOffOffset,
}: InvitationProps) {
  const { tokens } = useWeddingStyle();

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      {variant === "chinese_vertical" && (
        <div className="px-5 sm:px-8 py-7 sm:py-9 space-y-6">
          <div className="flex justify-center items-start gap-5 sm:gap-8 min-h-[190px] sm:min-h-[220px]">
            <p
              className="text-sm sm:text-base leading-[2.1] tracking-[0.18em] max-h-[240px] transition-transform duration-150"
              style={{
                writingMode: "vertical-rl",
                ...getOffsetStyle(messageOffset),
              }}
            >
              {message}
            </p>
            <div
              className="text-xs sm:text-sm leading-loose tracking-[0.14em] space-y-3 border-r pr-4 sm:pr-6"
              style={{
                writingMode: "vertical-rl",
                color: tokens.mutedText,
                borderColor: tokens.border,
              }}
            >
              <div style={getOffsetStyle(groomParentsOffset)}>
                {groomParents}
              </div>
              <div style={getOffsetStyle(brideParentsOffset)}>
                {brideParents}
              </div>
            </div>
          </div>

          <div
            className="pt-4 border-t text-center text-sm sm:text-base font-medium tracking-[0.2em] transition-transform duration-150"
            style={{
              borderColor: tokens.border,
              color: tokens.primary,
              ...getOffsetStyle(signOffOffset),
            }}
          >
            {signOff}
          </div>
        </div>
      )}

      {variant === "western_center" && (
        <div className="px-6 sm:px-10 py-8 sm:py-10 text-center space-y-4 sm:space-y-5">
          <div
            className="text-[11px] sm:text-xs tracking-[0.3em] uppercase"
            style={{ color: tokens.primary }}
          >
            TOGETHER WITH THEIR FAMILIES
          </div>

          <div
            className="text-xs sm:text-sm space-y-1 leading-relaxed"
            style={{ color: tokens.mutedText }}
          >
            <div style={getOffsetStyle(groomParentsOffset)}>{groomParents}</div>
            <div style={getOffsetStyle(brideParentsOffset)}>{brideParents}</div>
          </div>

          <div
            className="mx-auto h-px w-12 my-2"
            style={{ backgroundColor: tokens.border }}
          />

          <p
            className="mx-auto max-w-md text-sm sm:text-base leading-relaxed sm:leading-loose break-words transition-transform duration-150"
            style={getOffsetStyle(messageOffset)}
          >
            {message}
          </p>

          <div
            className="pt-2 text-sm sm:text-base font-semibold tracking-[0.18em] transition-transform duration-150"
            style={{
              color: tokens.primary,
              ...getOffsetStyle(signOffOffset),
            }}
          >
            {signOff}
          </div>
        </div>
      )}

      {variant === "signature" && (
        <div className="px-6 sm:px-10 py-7 sm:py-9 text-left space-y-4">
          <div
            className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs pb-3 border-b"
            style={{
              color: tokens.mutedText,
              borderColor: tokens.border,
            }}
          >
            <span style={getOffsetStyle(groomParentsOffset)}>
              男方：{groomParents}
            </span>
            <span style={getOffsetStyle(brideParentsOffset)}>
              女方：{brideParents}
            </span>
          </div>

          <p
            className="text-sm sm:text-base leading-relaxed sm:leading-loose break-words transition-transform duration-150"
            style={getOffsetStyle(messageOffset)}
          >
            {message}
          </p>

          <div
            className="pt-3 text-right text-xl sm:text-2xl italic font-serif tracking-wide transition-transform duration-150"
            style={{
              color: tokens.primary,
              ...getOffsetStyle(signOffOffset),
            }}
          >
            {signOff}
          </div>
        </div>
      )}
    </section>
  );
}

// 3. 婚宴資訊與地圖元件（RWD + 所有文字 X/Y 位移）
function VenueMapBlock({
  variant,
  dateTimeText,
  dateTimeOffset,
  venueName,
  venueNameOffset,
  address,
  addressOffset,
  mapUrl,
}: VenueMapProps) {
  const { tokens } = useWeddingStyle();
  const isDark = variant === "dark_banquet";

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl"
      style={{
        backgroundColor: isDark ? tokens.primary : tokens.cardBg,
        color: isDark ? tokens.accentText : tokens.text,
        border:
          variant === "minimal_line"
            ? `1px dashed ${tokens.primary}`
            : `1px solid ${tokens.border}`,
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase opacity-80">
            VENUE & SCHEDULE
          </div>
          <div
            className="mt-2 text-sm sm:text-base font-medium break-words transition-transform duration-150"
            style={getOffsetStyle(dateTimeOffset)}
          >
            {dateTimeText}
          </div>
          <div
            className="mt-1.5 text-lg sm:text-xl font-bold break-words transition-transform duration-150"
            style={getOffsetStyle(venueNameOffset)}
          >
            {venueName}
          </div>
          <div
            className="mt-1 text-xs sm:text-sm opacity-80 break-words transition-transform duration-150"
            style={getOffsetStyle(addressOffset)}
          >
            {address}
          </div>
        </div>

        <a
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full sm:w-auto text-center rounded-lg px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-medium shrink-0 transition hover:opacity-90"
          style={{
            backgroundColor: isDark ? tokens.accentText : tokens.primary,
            color: isDark ? tokens.primary : tokens.accentText,
          }}
        >
          開啟 Google Maps 導航
        </a>
      </div>
    </section>
  );
}

// 4. 婚紗照藝廊元件（RWD）
function GalleryBlock({ variant, photosCsv }: GalleryProps) {
  const urls = photosCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6">
      {variant === "carousel" && (
        <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2">
          {urls.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`婚紗照 ${idx + 1}`}
              className="w-56 sm:w-64 h-72 sm:h-80 object-cover rounded-lg shrink-0"
            />
          ))}
        </div>
      )}

      {variant === "masonry" && (
        <div className="columns-1 sm:columns-2 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
          {urls.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`婚紗照 ${idx + 1}`}
              className={`w-full object-cover rounded-lg break-inside-avoid ${
                idx % 2 === 0 ? "h-56 sm:h-64" : "h-44 sm:h-48"
              }`}
            />
          ))}
        </div>
      )}

      {variant === "grid_3x3" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {urls.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`婚紗照 ${idx + 1}`}
              className="w-full min-w-0 aspect-square object-cover rounded-md sm:rounded-lg"
            />
          ))}
        </div>
      )}
    </section>
  );
}

// 5. 婚禮倒數 / 流程元件（RWD + 流程文字 X/Y 位移）
function TimelineBlock({
  variant,
  countdownTarget,
  stepsText,
  stepsTextOffset,
}: TimelineProps) {
  const { tokens } = useWeddingStyle();
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const targetTime = new Date(countdownTarget).getTime();
    if (Number.isNaN(targetTime)) {
      setDaysLeft(null);
      return;
    }
    const diffDays = Math.max(
      0,
      Math.ceil((targetTime - Date.now()) / (1000 * 60 * 60 * 24)),
    );
    setDaysLeft(diffDays);
  }, [countdownTarget]);

  const steps = stepsText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [time, ...rest] = line.split("|");
      return { time: (time || "").trim(), title: rest.join("|").trim() };
    });

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl border"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      {daysLeft !== null && (
        <div
          className="text-center pb-4 mb-4 sm:pb-5 sm:mb-5 border-b"
          style={{ borderColor: tokens.border }}
        >
          <span
            className="text-xs sm:text-sm"
            style={{ color: tokens.mutedText }}
          >
            距離婚禮還有
          </span>
          <div
            className="text-2xl sm:text-3xl font-bold mt-0.5"
            style={{ color: tokens.primary }}
          >
            {daysLeft} 天
          </div>
        </div>
      )}

      <div
        className="transition-transform duration-150"
        style={getOffsetStyle(stepsTextOffset)}
      >
        {variant === "horizontal_cards" ? (
          <div className="flex sm:grid sm:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
            {steps.map((s, i) => (
              <div
                key={i}
                className="min-w-[140px] sm:min-w-0 p-3 sm:p-4 rounded-lg border shrink-0 sm:shrink"
                style={{ borderColor: tokens.border }}
              >
                <div
                  className="text-xs sm:text-sm font-bold"
                  style={{
                    color: tokens.primary,
                    ...getFontSizeStyle(stepsTextOffset),
                  }}
                >
                  {s.time}
                </div>
                <div
                  className="mt-1 text-xs sm:text-sm break-words"
                  style={getFontSizeStyle(stepsTextOffset)}
                >
                  {s.title}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="space-y-4 border-l-2 pl-4 sm:pl-6 ml-1"
            style={{ borderColor: tokens.secondary }}
          >
            {steps.map((s, i) => (
              <div key={i} className="relative">
                <div
                  className="text-xs sm:text-sm font-bold"
                  style={{
                    color: tokens.primary,
                    ...getFontSizeStyle(stepsTextOffset),
                  }}
                >
                  {s.time}
                </div>
                <div
                  className="text-sm sm:text-base break-words"
                  style={getFontSizeStyle(stepsTextOffset)}
                >
                  {s.title}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// 6. RSVP 回覆表單元件（RWD + 標題/說明文字 X/Y 位移）
function RsvpFormBlock({
  variant,
  heading,
  headingOffset,
  subtext,
  subtextOffset,
  defaultTableGroup,
}: RsvpFormProps) {
  const { tokens } = useWeddingStyle();
  const [submitted, setSubmitted] = useState(false);

  const inputClass =
    variant === "underline"
      ? "w-full min-w-0 bg-transparent border-b py-2 text-sm sm:text-base focus:outline-none"
      : "w-full min-w-0 rounded-lg border px-3 sm:px-3.5 py-2 sm:py-2.5 text-sm sm:text-base focus:outline-none";

  const inputStyle: React.CSSProperties = {
    borderColor: tokens.border,
    color: tokens.text,
  };

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl border"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      <h2
        className="text-lg sm:text-xl font-bold transition-transform duration-150"
        style={getOffsetStyle(headingOffset)}
      >
        {heading}
      </h2>
      <p
        className="mt-1 text-xs sm:text-sm transition-transform duration-150"
        style={{
          color: tokens.mutedText,
          ...getOffsetStyle(subtextOffset),
        }}
      >
        {subtext}
      </p>

      {submitted ? (
        <div
          className="mt-4 p-4 rounded-lg text-sm sm:text-base text-center"
          style={{
            backgroundColor: tokens.surface,
            color: tokens.primary,
          }}
        >
          已收到您的回覆（預設群組：{defaultTableGroup}），期待與您相見！
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          className="mt-4 space-y-3.5 sm:space-y-4"
        >
          <input
            type="text"
            required
            placeholder="您的姓名"
            className={inputClass}
            style={inputStyle}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <select
              className={inputClass}
              style={inputStyle}
              defaultValue="attend"
            >
              <option value="attend">準時出席</option>
              <option value="not_attend">不克前往，獻上祝福</option>
            </select>

            <input
              type="text"
              placeholder="飲食需求（一般餐、素食、兒童餐）"
              className={inputClass}
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition hover:opacity-90"
            style={{
              backgroundColor: tokens.primary,
              color: tokens.accentText,
            }}
          >
            送出回覆
          </button>
        </form>
      )}
    </section>
  );
}

// 7. 交通與停車指引元件（RWD + 文字 X/Y 位移）
function TrafficGuideBlock({
  variant,
  heading,
  headingOffset,
  transitInfo,
  transitInfoOffset,
  parkingInfo,
  parkingInfoOffset,
  shuttleInfo,
  shuttleInfoOffset,
}: TrafficGuideProps) {
  const { tokens } = useWeddingStyle();

  const items = [
    {
      label: "大眾運輸",
      text: transitInfo,
      offset: transitInfoOffset,
    },
    {
      label: "開車與停車",
      text: parkingInfo,
      offset: parkingInfoOffset,
    },
    {
      label: "接駁與提醒",
      text: shuttleInfo,
      offset: shuttleInfoOffset,
    },
  ].filter((item) => item.text.trim().length > 0);

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl border"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2
          className="text-lg sm:text-xl font-bold break-words transition-transform duration-150"
          style={getOffsetStyle(headingOffset)}
        >
          {heading}
        </h2>
        <span
          className="text-[11px] sm:text-xs tracking-widest uppercase shrink-0"
          style={{ color: tokens.primary }}
        >
          ACCESS
        </span>
      </div>

      {variant === "compact_banner" && (
        <div
          className="rounded-lg p-4 sm:p-5 space-y-3 border"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
        >
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-xs sm:text-sm"
            >
              <span
                className="font-semibold shrink-0"
                style={{ color: tokens.primary }}
              >
                {item.label}：
              </span>
              <span
                className="break-words transition-transform duration-150"
                style={getOffsetStyle(item.offset)}
              >
                {item.text}
              </span>
            </div>
          ))}
        </div>
      )}

      {variant === "timeline_list" && (
        <div
          className="space-y-4 border-l-2 pl-4 sm:pl-6 ml-1"
          style={{ borderColor: tokens.secondary }}
        >
          {items.map((item, idx) => (
            <div key={idx}>
              <div
                className="text-xs sm:text-sm font-bold"
                style={{ color: tokens.primary }}
              >
                {item.label}
              </div>
              <p
                className="mt-1 text-xs sm:text-sm leading-relaxed break-words transition-transform duration-150"
                style={getOffsetStyle(item.offset)}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {variant === "cards" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="rounded-lg border p-3.5 sm:p-4 min-w-0"
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              }}
            >
              <div
                className="text-xs sm:text-sm font-bold"
                style={{ color: tokens.primary }}
              >
                {item.label}
              </div>
              <p
                className="mt-1.5 text-xs sm:text-sm leading-relaxed break-words transition-transform duration-150"
                style={getOffsetStyle(item.offset)}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// 8. 禮金與祝福資訊元件（RWD + 一鍵複製 + 文字 X/Y 位移）
function GiftInfoBlock({
  variant,
  heading,
  headingOffset,
  description,
  descriptionOffset,
  bankInfo,
  bankInfoOffset,
  qrImageUrl,
}: GiftInfoProps) {
  const { tokens } = useWeddingStyle();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bankInfo);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl border"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      <div className="text-center sm:text-left">
        <h2
          className="text-lg sm:text-xl font-bold break-words transition-transform duration-150"
          style={getOffsetStyle(headingOffset)}
        >
          {heading}
        </h2>
        <p
          className="mt-1.5 text-xs sm:text-sm leading-relaxed break-words transition-transform duration-150"
          style={{
            color: tokens.mutedText,
            ...getOffsetStyle(descriptionOffset),
          }}
        >
          {description}
        </p>
      </div>

      {variant === "minimal_note" ? (
        <div
          className="mt-4 rounded-lg border p-4 text-center text-xs sm:text-sm leading-relaxed break-words transition-transform duration-150"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
            ...getOffsetStyle(bankInfoOffset),
          }}
        >
          {bankInfo}
        </div>
      ) : (
        <div
          className={`mt-5 ${
            variant === "split_box" && qrImageUrl.trim()
              ? "grid grid-cols-1 sm:grid-cols-3 gap-4 items-center"
              : "space-y-4"
          }`}
        >
          <div
            className={`rounded-lg border p-4 ${
              variant === "split_box" && qrImageUrl.trim()
                ? "sm:col-span-2"
                : ""
            }`}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
            }}
          >
            <div
              className="text-xs sm:text-sm font-medium whitespace-pre-line break-words transition-transform duration-150"
              style={getOffsetStyle(bankInfoOffset)}
            >
              {bankInfo}
            </div>

            {bankInfo.trim() && (
              <button
                type="button"
                onClick={handleCopy}
                className="mt-3 rounded-lg px-3.5 py-1.5 text-xs font-medium transition hover:opacity-90"
                style={{
                  backgroundColor: tokens.primary,
                  color: tokens.accentText,
                }}
              >
                {copied ? "已複製帳號資訊" : "複製匯款資訊"}
              </button>
            )}
          </div>

          {qrImageUrl.trim() && (
            <div
              className="flex flex-col items-center justify-center rounded-lg border p-3"
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              }}
            >
              <img
                src={qrImageUrl.trim()}
                alt="禮金收款 QR Code"
                className="w-28 h-28 sm:w-32 sm:h-32 object-contain rounded"
              />
              <span
                className="mt-1.5 text-[11px]"
                style={{ color: tokens.mutedText }}
              >
                掃描行動支付 / 轉帳
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// 9. 相識相戀故事元件（RWD + 文字 X/Y 位移）
function LoveStoryBlock({
  variant,
  heading,
  headingOffset,
  quoteText,
  quoteTextOffset,
  milestonesText,
  milestonesTextOffset,
}: LoveStoryProps) {
  const { tokens } = useWeddingStyle();

  const milestones = milestonesText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, meta, ...rest] = line.split("|");
      return {
        title: (title || "").trim(),
        meta: (meta || "").trim(),
        story: rest.join("|").trim(),
      };
    });

  return (
    <section
      className="mx-3 sm:mx-4 md:mx-6 my-4 sm:my-6 p-5 sm:p-7 md:p-8 rounded-xl border"
      style={{
        backgroundColor: tokens.cardBg,
        borderColor: tokens.border,
      }}
    >
      <div className="text-center space-y-2">
        <div
          className="text-[11px] sm:text-xs tracking-[0.25em] uppercase"
          style={{ color: tokens.primary }}
        >
          OUR STORY
        </div>
        <h2
          className="text-xl sm:text-2xl font-bold break-words transition-transform duration-150"
          style={getOffsetStyle(headingOffset)}
        >
          {heading}
        </h2>
        {quoteText.trim() && (
          <p
            className="mx-auto max-w-md text-xs sm:text-sm italic leading-relaxed break-words transition-transform duration-150"
            style={{
              color: tokens.mutedText,
              ...getOffsetStyle(quoteTextOffset),
            }}
          >
            「{quoteText}」
          </p>
        )}
      </div>

      <div
        className="mt-6 transition-transform duration-150"
        style={getOffsetStyle(milestonesTextOffset)}
      >
        {variant === "highlight_quote" && (
          <div className="space-y-3">
            {milestones.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border p-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2"
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
              >
                <div className="min-w-0">
                  <div
                    className="text-sm sm:text-base font-bold"
                    style={{
                      color: tokens.primary,
                      ...getFontSizeStyle(milestonesTextOffset),
                    }}
                  >
                    {item.title}
                  </div>
                  <p
                    className="mt-1 text-xs sm:text-sm leading-relaxed break-words"
                    style={getFontSizeStyle(milestonesTextOffset)}
                  >
                    {item.story}
                  </p>
                </div>
                {item.meta && (
                  <span
                    className="text-xs shrink-0"
                    style={{
                      color: tokens.mutedText,
                      ...getFontSizeStyle(milestonesTextOffset),
                    }}
                  >
                    {item.meta}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {variant === "editorial_cards" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {milestones.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border p-4 min-w-0"
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
              >
                {item.meta && (
                  <div
                    className="text-[11px] sm:text-xs font-medium"
                    style={{
                      color: tokens.mutedText,
                      ...getFontSizeStyle(milestonesTextOffset),
                    }}
                  >
                    {item.meta}
                  </div>
                )}
                <div
                  className="mt-0.5 text-sm sm:text-base font-bold"
                  style={{
                    color: tokens.primary,
                    ...getFontSizeStyle(milestonesTextOffset),
                  }}
                >
                  {item.title}
                </div>
                <p
                  className="mt-1.5 text-xs sm:text-sm leading-relaxed break-words"
                  style={getFontSizeStyle(milestonesTextOffset)}
                >
                  {item.story}
                </p>
              </div>
            ))}
          </div>
        )}

        {variant === "timeline" && (
          <div
            className="space-y-4 border-l-2 pl-4 sm:pl-6 ml-1"
            style={{ borderColor: tokens.secondary }}
          >
            {milestones.map((item, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span
                    className="text-sm sm:text-base font-bold"
                    style={{
                      color: tokens.primary,
                      ...getFontSizeStyle(milestonesTextOffset),
                    }}
                  >
                    {item.title}
                  </span>
                  {item.meta && (
                    <span
                      className="text-xs"
                      style={{
                        color: tokens.mutedText,
                        ...getFontSizeStyle(milestonesTextOffset),
                      }}
                    >
                      {item.meta}
                    </span>
                  )}
                </div>
                <p
                  className="mt-1 text-xs sm:text-sm leading-relaxed break-words"
                  style={getFontSizeStyle(milestonesTextOffset)}
                >
                  {item.story}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export const weddingPuckConfig: Config<WeddingBlocks, RootProps> = {
  root: {
    defaultProps: {
      themeId: "latte",
      fontId: "serif_tc",
      introEnabled: true,
      introVariant: "envelope",
      introTriggerMode: "tap_or_auto",
      introMonogram: "J & E",
      introMonogramOffset: { x: 0, y: 0, fontSize: 30 },
      introSubtitle: "2026.11.21 • 誠摯邀請",
      introSubtitleOffset: { x: 0, y: 0, fontSize: 12 },
      introAutoDelaySec: 2.5,
    },
    fields: {
      themeId: {
        type: "select",
        label: "全域主題色票",
        options: [
          { label: "西式奶茶暖棕", value: "latte" },
          { label: "中式朱紅鎏金", value: "crimson_gold" },
          { label: "日系森綠極簡", value: "matcha_zen" },
        ],
      },
      fontId: {
        type: "select",
        label: "全域字體風格",
        options: [
          { label: "典雅襯線（明體感）", value: "serif_tc" },
          { label: "現代無襯線（俐落）", value: "sans_modern" },
          { label: "雜誌英文襯線", value: "editorial_en" },
        ],
      },
      introEnabled: {
        type: "radio",
        label: "開場動畫開關",
        options: [
          { label: "開啟", value: true },
          { label: "關閉", value: false },
        ],
      },
      introVariant: {
        type: "select",
        label: "開場動畫樣式",
        options: [
          { label: "信封拆封 (envelope)", value: "envelope" },
          { label: "雙開幕布 (curtain)", value: "curtain" },
          { label: "極簡字體漸顯 (typography_fade)", value: "typography_fade" },
          { label: "無動畫 (none)", value: "none" },
        ],
      },
      introTriggerMode: {
        type: "select",
        label: "開場觸發方式",
        options: [
          { label: "點擊或逾時自動開啟", value: "tap_or_auto" },
          { label: "僅點擊開啟", value: "tap" },
        ],
      },
      introMonogram: { type: "text", label: "開場新人縮寫 / 姓名" },
      introMonogramOffset: createOffsetField("開場縮寫 / 姓名 位置 / 字級", 30),
      introSubtitle: { type: "text", label: "開場副標題 / 婚期" },
      introSubtitleOffset: createOffsetField("開場副標題 / 婚期 位置 / 字級", 12),
      introAutoDelaySec: {
        type: "number",
        label: "自動開啟秒數",
        min: 1,
        max: 10,
      },
    },
    render: (props) => <WeddingRoot {...props} />,
  },

  components: {
    Hero: {
      defaultProps: {
        variant: "full_bleed",
        coverImage:
          "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
        coupleNames: "Jason & Emily",
        coupleNamesOffset: { x: 0, y: 0, fontSize: 36 },
        weddingDate: "2026.11.21 SAT",
        weddingDateOffset: { x: 0, y: 0, fontSize: 14 },
      },
      fields: {
        variant: {
          type: "select",
          label: "主視覺排版變體",
          options: [
            { label: "滿版背景 (full_bleed)", value: "full_bleed" },
            { label: "拍立得相框 (polaroid)", value: "polaroid" },
            { label: "雜誌排版 (magazine)", value: "magazine" },
            { label: "極簡留白 (minimal)", value: "minimal" },
          ],
        },
        coverImage: { type: "text", label: "婚紗封面圖片網址" },
        coupleNames: { type: "text", label: "新人姓名" },
        coupleNamesOffset: createOffsetField("新人姓名 位置 / 字級", 36),
        weddingDate: { type: "text", label: "婚期" },
        weddingDateOffset: createOffsetField("婚期 位置 / 字級", 14),
      },
      render: (props) => <HeroBlock {...props} />,
    },

    Invitation: {
      defaultProps: {
        variant: "western_center",
        groomParents: "林志明 先生・陳美玲 女士",
        groomParentsOffset: { x: 0, y: 0, fontSize: 14 },
        brideParents: "張國華 先生・王淑芬 女士",
        brideParentsOffset: { x: 0, y: 0, fontSize: 14 },
        message:
          "攜手走過四季，我們決定在親友的見證下展開人生新篇章，誠摯邀請您蒞臨分享喜悅。",
        messageOffset: { x: 0, y: 0, fontSize: 16 },
        signOff: "Jason & Emily 敬邀",
        signOffOffset: { x: 0, y: 0, fontSize: 16 },
      },
      fields: {
        variant: {
          type: "select",
          label: "引言排版變體",
          options: [
            { label: "西式置中對齊 (western_center)", value: "western_center" },
            {
              label: "中式傳統直排 (chinese_vertical)",
              value: "chinese_vertical",
            },
            { label: "手寫簽名檔 (signature)", value: "signature" },
          ],
        },
        groomParents: { type: "text", label: "男方家長" },
        groomParentsOffset: createOffsetField("男方家長 位置 / 字級", 14),
        brideParents: { type: "text", label: "女方家長" },
        brideParentsOffset: createOffsetField("女方家長 位置 / 字級", 14),
        message: { type: "textarea", label: "邀請文案" },
        messageOffset: createOffsetField("邀請文案 位置 / 字級", 16),
        signOff: { type: "text", label: "落款" },
        signOffOffset: createOffsetField("落款 位置 / 字級", 16),
      },
      render: (props) => <InvitationBlock {...props} />,
    },

    VenueMap: {
      defaultProps: {
        variant: "classic_card",
        dateTimeText: "2026 年 11 月 21 日（六）18:00 迎賓・18:30 開席",
        dateTimeOffset: { x: 0, y: 0, fontSize: 16 },
        venueName: "台北晶華酒店 3F 宴會廳",
        venueNameOffset: { x: 0, y: 0, fontSize: 20 },
        address: "台北市中山區中山北路二段39巷3號",
        addressOffset: { x: 0, y: 0, fontSize: 14 },
        mapUrl: "https://maps.google.com/?q=Regent+Taipei",
      },
      fields: {
        variant: {
          type: "select",
          label: "資訊卡外觀變體",
          options: [
            { label: "典雅卡片 (classic_card)", value: "classic_card" },
            { label: "極簡線框 (minimal_line)", value: "minimal_line" },
            { label: "深色宴會廳 (dark_banquet)", value: "dark_banquet" },
          ],
        },
        dateTimeText: { type: "text", label: "婚宴時間" },
        dateTimeOffset: createOffsetField("婚宴時間 位置 / 字級", 16),
        venueName: { type: "text", label: "場地名稱" },
        venueNameOffset: createOffsetField("場地名稱 位置 / 字級", 20),
        address: { type: "text", label: "地址" },
        addressOffset: createOffsetField("地址 位置 / 字級", 14),
        mapUrl: { type: "text", label: "Google Maps 連結" },
      },
      render: (props) => <VenueMapBlock {...props} />,
    },

    Gallery: {
      defaultProps: {
        variant: "grid_3x3",
        photosCsv: [
          "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1507504029980-698124c4eb62?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=80",
        ].join(", "),
      },
      fields: {
        variant: {
          type: "select",
          label: "藝廊排版變體",
          options: [
            { label: "九宮格 / 網格 (grid_3x3)", value: "grid_3x3" },
            { label: "橫向滑動輪播 (carousel)", value: "carousel" },
            { label: "錯落瀑布流 (masonry)", value: "masonry" },
          ],
        },
        photosCsv: { type: "textarea", label: "照片網址（以逗號分隔）" },
      },
      render: (props) => <GalleryBlock {...props} />,
    },

    Timeline: {
      defaultProps: {
        variant: "vertical_line",
        countdownTarget: "2026-11-21",
        stepsText:
          "17:30 | 賓客報到與迎賓茶點\n18:30 | 證婚儀式 / 進場\n19:15 | 晚宴開席與敬酒",
        stepsTextOffset: { x: 0, y: 0, fontSize: 14 },
      },
      fields: {
        variant: {
          type: "select",
          label: "時間軸變體",
          options: [
            { label: "垂直線條式 (vertical_line)", value: "vertical_line" },
            {
              label: "橫向卡片式 (horizontal_cards)",
              value: "horizontal_cards",
            },
          ],
        },
        countdownTarget: { type: "text", label: "婚禮日期 (YYYY-MM-DD)" },
        stepsText: {
          type: "textarea",
          label: "流程（每行：時間 | 項目）",
        },
        stepsTextOffset: createOffsetField("流程文字 位置 / 字級", 14),
      },
      render: (props) => <TimelineBlock {...props} />,
    },

    LoveStory: {
      defaultProps: {
        variant: "timeline",
        heading: "我們的故事",
        headingOffset: { x: 0, y: 0, fontSize: 24 },
        quoteText: "從陌生點頭到並肩同行，每一個平凡日常都值得珍藏。",
        quoteTextOffset: { x: 0, y: 0, fontSize: 14 },
        milestonesText:
          "初次相遇 | 2021 秋 • 台北咖啡館 | 一場雨天躲雨的巧遇，聊到深夜才發現彼此有這麼多共同話題。\n第一次旅行 | 2022 冬 • 花蓮海岸 | 看見太平洋第一道曙光時，決定把未來的旅程都算上彼此。\n攜手定終身 | 2025 秋 • 求婚 | 在親友見證下戴上戒指，準備開啟人生的新篇章。",
        milestonesTextOffset: { x: 0, y: 0, fontSize: 14 },
      },
      fields: {
        variant: {
          type: "select",
          label: "故事排版變體",
          options: [
            { label: "時間軸線條式 (timeline)", value: "timeline" },
            {
              label: "雜誌雙欄卡片 (editorial_cards)",
              value: "editorial_cards",
            },
            { label: "重點橫條式 (highlight_quote)", value: "highlight_quote" },
          ],
        },
        heading: { type: "text", label: "區塊標題" },
        headingOffset: createOffsetField("區塊標題 位置 / 字級", 24),
        quoteText: { type: "text", label: "引言佳句" },
        quoteTextOffset: createOffsetField("引言佳句 位置 / 字級", 14),
        milestonesText: {
          type: "textarea",
          label: "故事里程碑（每行：標題 | 時間地點 | 內容）",
        },
        milestonesTextOffset: createOffsetField("故事里程碑 位置 / 字級", 14),
      },
      render: (props) => <LoveStoryBlock {...props} />,
    },

    TrafficGuide: {
      defaultProps: {
        variant: "cards",
        heading: "交通與停車指引",
        headingOffset: { x: 0, y: 0, fontSize: 20 },
        transitInfo: "捷運中山站 3 號出口步行約 6 分鐘。",
        transitInfoOffset: { x: 0, y: 0, fontSize: 14 },
        parkingInfo: "飯店地下停車場提供賓客免費停車，請於迎賓處消磁。",
        parkingInfoOffset: { x: 0, y: 0, fontSize: 14 },
        shuttleInfo: "17:40 每 15 分鐘一班接駁車往返捷運站。",
        shuttleInfoOffset: { x: 0, y: 0, fontSize: 14 },
      },
      fields: {
        variant: {
          type: "select",
          label: "交通排版變體",
          options: [
            { label: "三欄卡片式 (cards)", value: "cards" },
            { label: "垂直清單式 (timeline_list)", value: "timeline_list" },
            { label: "精簡橫幅式 (compact_banner)", value: "compact_banner" },
          ],
        },
        heading: { type: "text", label: "區塊標題" },
        headingOffset: createOffsetField("區塊標題 位置 / 字級", 20),
        transitInfo: { type: "textarea", label: "大眾運輸說明" },
        transitInfoOffset: createOffsetField("大眾運輸說明 位置 / 字級", 14),
        parkingInfo: { type: "textarea", label: "停車資訊說明" },
        parkingInfoOffset: createOffsetField("停車資訊說明 位置 / 字級", 14),
        shuttleInfo: { type: "textarea", label: "接駁與提醒說明" },
        shuttleInfoOffset: createOffsetField("接駁與提醒說明 位置 / 字級", 14),
      },
      render: (props) => <TrafficGuideBlock {...props} />,
    },

    GiftInfo: {
      defaultProps: {
        variant: "bank_card",
        heading: "禮金與心意",
        headingOffset: { x: 0, y: 0, fontSize: 20 },
        description:
          "您的蒞臨就是最好的禮物；若不克前往或偏好線上致意，可參考以下資訊。",
        descriptionOffset: { x: 0, y: 0, fontSize: 14 },
        bankInfo:
          "銀行代碼：822 中國信託\n帳號：123-456-789012\n戶名：林志明 / 張雅婷",
        bankInfoOffset: { x: 0, y: 0, fontSize: 14 },
        qrImageUrl: "",
      },
      fields: {
        variant: {
          type: "select",
          label: "禮金區塊變體",
          options: [
            { label: "匯款卡片＋複製 (bank_card)", value: "bank_card" },
            { label: "左右雙欄＋QR Code (split_box)", value: "split_box" },
            { label: "純文字心意說明 (minimal_note)", value: "minimal_note" },
          ],
        },
        heading: { type: "text", label: "區塊標題" },
        headingOffset: createOffsetField("區塊標題 位置 / 字級", 20),
        description: { type: "textarea", label: "說明文案" },
        descriptionOffset: createOffsetField("說明文案 位置 / 字級", 14),
        bankInfo: { type: "textarea", label: "匯款或心意資訊" },
        bankInfoOffset: createOffsetField("匯款或心意資訊 位置 / 字級", 14),
        qrImageUrl: { type: "text", label: "QR Code 圖片網址（選填）" },
      },
      render: (props) => <GiftInfoBlock {...props} />,
    },

    RsvpForm: {
      defaultProps: {
        variant: "rounded_box",
        heading: "出席回覆 RSVP",
        headingOffset: { x: 0, y: 0, fontSize: 20 },
        subtext: "請於婚期前兩週填寫，方便我們為您安排座位與餐點。",
        subtextOffset: { x: 0, y: 0, fontSize: 14 },
        defaultTableGroup: "親友桌",
      },
      fields: {
        variant: {
          type: "select",
          label: "輸入框樣式變體",
          options: [
            { label: "圓角框 (rounded_box)", value: "rounded_box" },
            { label: "底線式 (underline)", value: "underline" },
          ],
        },
        heading: { type: "text", label: "表單標題" },
        headingOffset: createOffsetField("表單標題 位置 / 字級", 20),
        subtext: { type: "text", label: "說明文字" },
        subtextOffset: createOffsetField("說明文字 位置 / 字級", 14),
        defaultTableGroup: { type: "text", label: "預設分桌標籤" },
      },
      render: (props) => <RsvpFormBlock {...props} />,
    },
  },
};

export const initialSampleData: Data<WeddingBlocks, RootProps> = {
  root: {
    props: weddingPuckConfig.root!.defaultProps!,
  },
  content: [
    {
      type: "Hero",
      props: {
        id: "hero-1",
        ...weddingPuckConfig.components.Hero.defaultProps!,
      },
    },
    {
      type: "Invitation",
      props: {
        id: "inv-1",
        ...weddingPuckConfig.components.Invitation.defaultProps!,
      },
    },
    {
      type: "VenueMap",
      props: {
        id: "map-1",
        ...weddingPuckConfig.components.VenueMap.defaultProps!,
      },
    },
    {
      type: "Gallery",
      props: {
        id: "gal-1",
        ...weddingPuckConfig.components.Gallery.defaultProps!,
      },
    },
    {
      type: "Timeline",
      props: {
        id: "time-1",
        ...weddingPuckConfig.components.Timeline.defaultProps!,
      },
    },
    {
      type: "LoveStory",
      props: {
        id: "story-1",
        ...weddingPuckConfig.components.LoveStory.defaultProps!,
      },
    },
    {
      type: "TrafficGuide",
      props: {
        id: "traffic-1",
        ...weddingPuckConfig.components.TrafficGuide.defaultProps!,
      },
    },
    {
      type: "GiftInfo",
      props: {
        id: "gift-1",
        ...weddingPuckConfig.components.GiftInfo.defaultProps!,
      },
    },
    {
      type: "RsvpForm",
      props: {
        id: "rsvp-1",
        ...weddingPuckConfig.components.RsvpForm.defaultProps!,
      },
    },
  ],
};
