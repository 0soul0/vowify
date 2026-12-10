"use client";

import React, { useState, useMemo, useEffect } from "react";
import { TimeLeft, HeroProps } from "../hero.type";
import { motion } from "framer-motion";
import "../globals.css";
import {
  chenYuluoyan,
  playfairItalic,
  titleFont,
} from "@/app/invite/[type]/page";
import { useMobile } from "@/shared/context/MobileContext";

interface FlipUnitProps {
  value: string | number;
  label: string;
  isPreview?: boolean;
}

const EMPTY_TIME_LEFT: TimeLeft = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

function calculateTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

function FlipUnitCard({ value, label, isPreview }: FlipUnitProps) {
  const formattedValue = String(value).padStart(2, "0");
  const [currentValue, setCurrentValue] = useState(formattedValue);
  const [previousValue, setPreviousValue] = useState(formattedValue);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (formattedValue !== currentValue) {
      setPreviousValue(currentValue);
      setCurrentValue(formattedValue);
      setIsFlipping(true);

      const timer = setTimeout(() => {
        setIsFlipping(false);
        setPreviousValue(formattedValue);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [formattedValue, currentValue]);

  const cardBgStyle = {
    background:
      "linear-gradient(180deg, #EFE5D5 0%, #E3D4BC 52%, #D4C1A3 100%)",
  };

  const topLeafStyle = {
    background: "linear-gradient(180deg, #F6EEE1 0%, #E6D7C0 100%)",
  };

  const bottomLeafStyle = {
    background: "linear-gradient(180deg, #DFCEB4 0%, #CEBA9B 100%)",
  };

  return (
    <div
      className={`relative flex flex-col items-center rounded-sm border border-[#A8895E]/70 px-2 py-2 sm:py-2.5 text-center shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_4px_12px_rgba(0,0,0,0.35)] ${!isPreview ? "lg:px-3 lg:py-3" : ""
        }`}
      style={cardBgStyle}
    >
      {/* 底部單位標籤 (DAYS / HRS / MIN / SEC) */}
      <div
        className={`order-2 relative z-30 mt-1.5 text-[16px] sm:text-[18px] tracking-[0.18em] text-[#6E5132] font-semibold ${!isPreview ? "lg:text-[15px]" : ""
          } ${playfairItalic.className}`}
      >
        {label}
      </div>

      {/* 3D 翻頁數字容器 */}
      <div
        className={`order-1 relative w-full h-11 sm:h-12 font-bold tracking-[0.08em] text-[#2B1D14] tabular-nums select-none text-3xl rounded-xs shadow-[inset_0_1px_3px_rgba(43,29,20,0.2)] ${!isPreview ? "lg:h-14 lg:text-4xl" : ""
          }`}
        style={{ perspective: "750px", transformStyle: "preserve-3d" }}
      >
        {/* 1. 靜態上半部（顯示新數字） */}
        <div
          className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-xs border-b border-[#5C4428]/25"
          style={topLeafStyle}
        >
          <span className="flex h-[200%] w-full items-center justify-center leading-none">
            {currentValue}
          </span>
        </div>

        {/* 2. 靜態下半部（翻頁中顯示舊數字，靜止時顯示新數字） */}
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-xs shadow-[inset_0_2px_4px_rgba(43,29,20,0.12)]"
          style={bottomLeafStyle}
        >
          <span className="flex h-[200%] -translate-y-1/2 w-full items-center justify-center leading-none">
            {isFlipping ? previousValue : currentValue}
          </span>
        </div>

        {/* 3. 動態翻頁層（僅在數字變化時掛載） */}
        {isFlipping && (
          <div>
            <React.Fragment key={currentValue}>
              <div
                className="flip-card-top absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden rounded-t-xs border-b border-[#5C4428]/30"
                style={topLeafStyle}
              >
                <span className="flex h-[200%] w-full items-center justify-center leading-none">
                  {previousValue}
                </span>
              </div>

              <div
                className="flip-card-bottom absolute inset-x-0 bottom-0 z-20 h-1/2 overflow-hidden rounded-b-xs shadow-[0_3px_6px_rgba(43,29,20,0.25)]"
                style={bottomLeafStyle}
              >
                <span className="flex h-[200%] -translate-y-1/2 w-full items-center justify-center leading-none">
                  {currentValue}
                </span>
              </div>
            </React.Fragment>
          </div>
        )}

        {/* 4. 中央分割線與左右小軸承 */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-30 -translate-y-1/2 flex items-center justify-between">
          <span className="h-1.5 w-0.75 rounded-r-xs bg-[#6E5132]/80" />
          <div className="h-px flex-1 bg-[#3D291A]/30 shadow-[0_1px_0_rgba(255,248,232,0.45)]" />
          <span className="h-1.5 w-0.75 rounded-l-xs bg-[#6E5132]/80" />
        </div>
      </div>
    </div>
  );
}

export default function VintageHero({
  heroConfig,
  isPreview,
}: HeroProps & { isPreview?: boolean }) {
  const [isFrameFadingIn, setIsFrameFadingIn] = useState(false);
  const {
    targetDate,
    invitationMessageStyles,
    photoUrl,
    displayCoupleStyles,
    heroCoupleEngText,
  } = heroConfig || {};

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    targetDate != null ? calculateTimeLeft(targetDate) : EMPTY_TIME_LEFT,
  );
  const { isMobile } = useMobile();

  useEffect(() => {
    const frameTimer = setTimeout(() => {
      setIsFrameFadingIn(true);
    }, 600);

    return () => {
      clearTimeout(frameTimer);
    };
  }, []);

  useEffect(() => {
    if (targetDate == null) {
      setTimeLeft(EMPTY_TIME_LEFT);
      return;
    }

    setTimeLeft(calculateTimeLeft(targetDate));
    const interval = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [targetDate]);

  const countdownUnits = [
    { label: "DAYS", value: padTwo(timeLeft.days) },
    { label: "HRS", value: padTwo(timeLeft.hours) },
    { label: "MIN", value: padTwo(timeLeft.minutes) },
    { label: "SEC", value: padTwo(timeLeft.seconds) },
  ];

  const displayCoupleTextbasePx = displayCoupleStyles?.fontSize ?? 28;

  const formattedMessageLines = useMemo<string[]>(() => {
    const rawText = invitationMessageStyles?.text;
    if (!rawText) return [];

    if (rawText.includes("\n")) {
      return rawText.split("\n").filter(Boolean);
    }

    const fontSizeNum =
      typeof invitationMessageStyles.fontSize === "number"
        ? invitationMessageStyles.fontSize
        : parseFloat(String(invitationMessageStyles.fontSize ?? "")) || 18;

    const charsPerLine = Math.max(8, Math.floor(290 / fontSizeNum));
    const regex = new RegExp(`.{1,${charsPerLine}}`, "g");
    return rawText.match(regex) ?? [rawText];
  }, [invitationMessageStyles]);

  // 預覽模式時字體大小也比照手機版（不放大 1.5 倍）
  const nameTextSize =
    isMobile || isPreview
      ? displayCoupleTextbasePx
      : displayCoupleTextbasePx * 1.5;
  const engNameTextSize = nameTextSize * 0.78;
  const contentTextSize = nameTextSize * 0.85;

  return (
    <section
      className={`relative bg-transparent w-full max-w-[1440px] min-h-screen mx-auto flex flex-col overflow-x-clip select-none px-4 sm:px-8 pt-6 pb-10 ${!isPreview
          ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-12 lg:px-10 lg:py-8"
          : ""
        }`}
    >
      <img
        src="../images/all-background-torn.png"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 -z-10 h-full w-full object-cover drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
      />

      {/* =========================================================
2. 前景資訊層（桌機左側 5 欄）
       ========================================================= */}
      <div
        className={`relative z-10 pointer-events-none w-full mx-auto flex flex-col justify-between gap-6 ${!isPreview ? "lg:col-span-5 lg:gap-8" : ""
          }`}
      >
        {/* 頂部區塊：新人姓名 + invitationMessage */}
        <div
          className={`pointer-events-auto relative w-full mx-auto flex flex-col items-center text-center select-text ${!isPreview ? "lg:items-start lg:text-left" : ""
            }`}
          style={{
            fontFamily:
              '"Courier Prime", "Courier New", var(--font-serif-tc), Georgia, serif',
          }}
        >
          <div
            className={`relative w-full flex flex-col items-center justify-center ${!isPreview ? "lg:items-start lg:gap-3" : ""
              }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-x-3 -inset-y-1.5 -z-10 rounded-xl blur-[6px] ${!isPreview ? "lg:bg-[#EFE0BE]/25" : ""
                }`}
            />
            <h1
              style={{
                fontSize: `${nameTextSize}px`,
                fontWeight: 700,
                fontFamily: titleFont.style.fontFamily,
              }}
              className="text-black leading-tight"
            >
              {displayCoupleStyles?.text}
            </h1>
            <p
              style={{
                fontSize: `${engNameTextSize}px`,
              }}
              className={`text-black leading-tight ${playfairItalic.className}`}
            >
              {heroCoupleEngText}
            </p>
          </div>

          <p
            style={{
              fontSize: `${contentTextSize}px`,
              fontWeight: 500,
            }}
            className={`text-white/95 w-full mx-auto mt-2 max-w-xl ${!isPreview ? "lg:mt-4" : ""
              }`}
          >
            {formattedMessageLines.map((line, idx) => (
              <span
                key={idx}
                className="block whitespace-pre-line text-black leading-relaxed"
                style={{ fontFamily: chenYuluoyan.style.fontFamily }}
              >
                {line}
              </span>
            ))}
          </p>
        </div>

        {/* 底部倒數器 */}
        <div
          className={`w-full flex flex-col items-center mb-6 sm:mb-10 ${!isPreview ? "lg:items-start lg:mb-0" : ""
            }`}
        >
          <div
            className={`pointer-events-auto w-full max-w-md flex flex-col items-center text-center select-text ${!isPreview ? "lg:items-start" : ""
              }`}
          >
            {targetDate && (
              <div className="w-full mt-2">
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {countdownUnits.map((unit) => (
                    <FlipUnitCard
                      key={unit.label}
                      value={unit.value}
                      label={unit.label}
                      isPreview={isPreview}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================
1. 背景層：3D 復古歲月感相框（桌機右側 7 欄放大呈現）
       ========================================================= */}
      {photoUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFrameFadingIn ? 1 : 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={`relative z-0 w-full h-full flex items-center justify-center touch-pan-y pointer-events-none mt-2 ${!isPreview ? "lg:col-span-7 lg:mt-0" : ""
            }`}
        >
          <div
            className={`relative w-full max-w-2xl sm:max-w-3xl aspect-[2/3] mx-auto select-none ${!isPreview
                ? "lg:max-w-none lg:aspect-auto lg:h-[78vh] lg:min-h-[580px] lg:max-h-[820px]"
                : ""
              }`}
            style={{
              perspective: "1100px",
            }}
          >
            <div
              className="relative w-full h-full"
              style={{
                transform: "rotateY(-3deg) rotateX(2deg)",
                transformStyle: "preserve-3d",
                transformOrigin: "center center",
              }}
            >
              {/* 側邊厚度層：往後方堆疊出木框側壁 */}
              {[-14, -10, -7, -3].map((z) => (
                <div
                  key={z}
                  className="pointer-events-none absolute inset-0 rounded-[28px] border-2 border-[#4d2d18]/90 bg-[#3f2412]/40"
                  style={{
                    transform: `translateZ(${z}px)`,
                  }}
                />
              ))}

              {/* 正面主體：木頭相框 + 照片 + 凹槽內陰影 */}
              <div
                className="relative w-full h-full rounded-[28px] shadow-[0_22px_36px_rgba(0,0,0,0.3)]"
                style={{
                  transform: "translateZ(0px)",
                }}
              >
                {/* 背景：木頭相框 */}
                <img
                  src="/images/photo-frame.png"
                  alt="photo frame"
                  draggable={false}
                  className="w-full h-full rounded-[28px] object-cover"
                />

                {/* 前景：照片 + 凹槽內陰影 */}
                <div
                  className={`absolute inset-0 z-10 px-4 py-9 ${!isPreview ? "lg:px-11 lg:py-11" : ""
                    }`}
                >
                  <div className="relative w-full h-full rounded-[20px] translate-y-0.5 overflow-hidden">
                    <img
                      src={photoUrl}
                      alt="altText"
                      draggable={false}
                      className="w-full h-full object-cover object-center"
                    />
                    {/* 凹槽內陰影 */}
                    <div className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_5px_12px_rgba(0,0,0,0.24),inset_0_0_6px_rgba(0,0,0,0.17)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}