"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { TimeLeft, HeroProps } from "../hero.type";
import { motion } from "framer-motion";
import { useMobile } from "@/shared/context/MobileContext";
import localFont from "next/font/local";
import "../globals.css";
import { caoshuFont, titleFont } from "@/app/invite/[type]/page";
type Quaternion = [number, number, number, number];

interface FlipUnitProps {
  value: string | number;
  label: string;
}

const EMPTY_TIME_LEFT: TimeLeft = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

function eulerToQuaternion(
  degX: number,
  degY: number,
  degZ: number,
): Quaternion {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const cx = Math.cos(toRad(degX) / 2);
  const sx = Math.sin(toRad(degX) / 2);
  const cy = Math.cos(toRad(degY) / 2);
  const sy = Math.sin(toRad(degY) / 2);
  const cz = Math.cos(toRad(degZ) / 2);
  const sz = Math.sin(toRad(degZ) / 2);

  const w = cz * cy * cx + sz * sy * sx;
  const x = cz * cy * sx - sz * sy * cx;
  const y = cz * sy * cx + sz * cy * sx;
  const z = sz * cy * cx - cz * sy * sx;

  return normalizeQuaternion([x, y, z, w]);
}

function axisAngleToQuaternion(
  ax: number,
  ay: number,
  az: number,
  angleRad: number,
): Quaternion {
  const len = Math.hypot(ax, ay, az) || 1;
  const nx = ax / len;
  const ny = ay / len;
  const nz = az / len;
  const half = angleRad / 2;
  const s = Math.sin(half);
  return normalizeQuaternion([nx * s, ny * s, nz * s, Math.cos(half)]);
}

function multiplyQuaternion(q1: Quaternion, q2: Quaternion): Quaternion {
  const [x1, y1, z1, w1] = q1;
  const [x2, y2, z2, w2] = q2;

  return normalizeQuaternion([
    w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
    w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
    w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
    w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
  ]);
}

function normalizeQuaternion([x, y, z, w]: Quaternion): Quaternion {
  const mag = Math.hypot(x, y, z, w) || 1;
  return [x / mag, y / mag, z / mag, w / mag];
}

function quaternionToMatrix3d([x, y, z, w]: Quaternion): string {
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;

  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  const m00 = 1 - (yy + zz);
  const m01 = xy + wz;
  const m02 = xz - wy;
  const m03 = 0;

  const m10 = xy - wz;
  const m11 = 1 - (xx + zz);
  const m12 = yz + wx;
  const m13 = 0;

  const m20 = xz + wy;
  const m21 = yz - wx;
  const m22 = 1 - (xx + yy);
  const m23 = 0;

  const m30 = 0;
  const m31 = 0;
  const m32 = 0;
  const m33 = 1;

  return `matrix3d(${[
    m00,
    m01,
    m02,
    m03,
    m10,
    m11,
    m12,
    m13,
    m20,
    m21,
    m22,
    m23,
    m30,
    m31,
    m32,
    m33,
  ]
    .map((n) => Number(n.toFixed(6)))
    .join(", ")})`;
}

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

function FlipUnitCard({ value, label }: FlipUnitProps) {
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
      }, 500); // 需與 CSS 總動畫時間 (0.22s + 0.28s) 一致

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
      className="relative flex flex-col items-center rounded-sm border border-[#A8895E]/70 px-2 py-2 sm:py-2.5 text-center shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_4px_12px_rgba(0,0,0,0.35)]"
      style={cardBgStyle}
    >
      {/* 底部單位標籤 (DAYS / HRS / MIN / SEC) */}
      <div className="order-2 relative z-30 mt-1.5 text-[16px] sm:text-[18px] tracking-[0.18em] text-[#6E5132] font-semibold">
        {label}
      </div>

      {/* 3D 翻頁數字容器 */}
      <div
        className="order-1 relative w-full h-11 sm:h-12 font-bold tracking-[0.08em] text-[#2B1D14] tabular-nums select-none text-3xl rounded-xs shadow-[inset_0_1px_3px_rgba(43,29,20,0.2)]"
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
              {/* 舊數字上半部向下折疊 */}
              <div
                className="flip-card-top absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden rounded-t-xs border-b border-[#5C4428]/30"
                style={topLeafStyle}
              >
                <span className="flex h-[200%] w-full items-center justify-center leading-none">
                  {previousValue}
                </span>
              </div>

              {/* 新數字下半部向下展開覆蓋 */}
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
}: HeroProps & { isPreview?: boolean }) {
  // 初始角度：後仰 10 度 (X = 10)，順時針傾斜 10 度 (Z = 10)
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

  useEffect(() => {
    // 1. 相框動畫淡出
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
  const invitationMessageTextSizebasePx =
    invitationMessageStyles?.fontSize ?? 28;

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

  return (
    <section className="relative bg-transparent w-full min-h-screen mx-auto flex flex-col-reverse md:block items-stretch justify-end md:justify-start overflow-x-clip md:overflow-hidden select-none">
      <img
        src="../images/all-background-torn.png"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 -z-10 h-full w-full drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
      ></img>

      {/* =========================================================
        1. 滿版背景層：3D 復古歲月感相框（motion.div 控制淡出）
       ========================================================= */}
      {photoUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFrameFadingIn ? 1 : 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="relative md:absolute md:inset-0 z-0 w-full md:h-full flex items-center justify-center touch-pan-y px-6 pointer-events-none"
          // style={{ perspective: "1600px" }}
        >
          {/* 可任意 360 度 3D 旋轉的實心相框主體 */}
          <div
            className="relative w-full h-full mx-auto select-none"
            style={{
              perspective: "900px",
            }}
          >
            <div
              className="relative w-full h-full"
              style={{
                // 固定微側角，讓相框厚度直接看得到；若想看另一側可改成 rotateY(12deg) rotateX(6deg)
                transform: "rotateY(-3deg) rotateX(2deg)",
                transformStyle: "preserve-3d",
                transformOrigin: "center center",
              }}
            >
              {/* 側邊厚度層：往後方堆疊出木框側壁 */}
              {[-12, -9, -6, -3].map((z) => (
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
                className="relative w-full h-full rounded-[28px] shadow-[0_18px_28px_rgba(0,0,0,0.25)]"
                style={{
                  transform: "translateZ(0px)",
                }}
              >
                {/* 背景：木頭相框 */}
                <img
                  src="/images/photo-frame.png"
                  alt="photo frame"
                  draggable={false}
                  className="w-full h-full rounded-[28px]"
                />

                {/* 前景：照片 + 凹槽內陰影 */}
                <div className="absolute inset-0 z-10 px-7 py-7">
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

      {/* =========================================================
        2. 前景資訊層
       ========================================================= */}
      <div className="relative md:absolute md:inset-0 z-10 pointer-events-none w-full md:h-full flex flex-col justify-start">
        {/* 頂部區塊：新人姓名 + invitationMessage */}
        <div
          className="pointer-events-auto mx-auto flex flex-col items-center text-center select-text"
          style={{
            fontFamily:
              '"Courier Prime", "Courier New", var(--font-serif-tc), Georgia, serif',
          }}
        >
          <div className="w-full max-w-90 sm:max-w-110 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 pt-12">
            <h1
              style={{
                fontSize: `${displayCoupleTextbasePx}px`,
                fontWeight: 700,
                fontFamily: titleFont.style.fontFamily,
              }}
              className={`${titleFont.variable} text-black leading-tight`}
            >
              {displayCoupleStyles?.text}
            </h1>
            <p
              style={{
                fontSize: `22px`,
                fontWeight: 700,
                fontFamily: titleFont.style.fontFamily,
              }}
              className={`${titleFont.variable} text-black leading-tight`}
            >
              {heroCoupleEngText}
            </p>
          </div>

          <p
            style={{
              fontSize: `${invitationMessageTextSizebasePx}px`,
              fontWeight: 500,
            }}
            className=" text-white/95 max-w-md text-center mx-auto px-2"
          >
            {formattedMessageLines.map((line, idx) => (
              <span
                key={idx}
                className={`${caoshuFont.variable} text-black`}
                style={{ fontFamily: caoshuFont.style.fontFamily }}
              >
                {line}
              </span>
            ))}
          </p>
        </div>
        {/* 底部倒數器 */}
        <div className="w-full flex flex-col items-center mb-10">
          <div className="pointer-events-auto w-full max-w-90 sm:max-w-100 flex flex-col items-center text-center select-text">
            {targetDate && (
              <div className="w-full mt-2">
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {countdownUnits.map((unit) => (
                    <FlipUnitCard
                      key={unit.label}
                      value={unit.value}
                      label={unit.label}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
