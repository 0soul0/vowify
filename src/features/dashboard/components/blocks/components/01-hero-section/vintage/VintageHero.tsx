"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { TimeLeft, HeroProps } from "../hero.type";
import { motion } from "framer-motion";
import { useMobile } from "@/shared/context/MobileContext";
import localFont from "next/font/local";
type Quaternion = [number, number, number, number];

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

export default function VintageHero({
  heroConfig,
  isPreview = false,
}: HeroProps & { isPreview?: boolean }) {
  // 初始角度：後仰 10 度 (X = 10)，順時針傾斜 10 度 (Z = 10)
  const INITIAL_QUATERNION = useMemo(() => eulerToQuaternion(5, 5, 0), []);
  const [isFrameFadingIn, setIsFrameFadingIn] = useState(false);
  const [isDesktopSettled, setIsDesktopSettled] = useState(false);
  const { isMobile } = useMobile();
  const [orientation, setOrientation] =
    useState<Quaternion>(INITIAL_QUATERNION);
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const startPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const gestureAxisRef = useRef<"horizontal" | "vertical" | null>(null);
  const currentQuatRef = useRef<Quaternion>(INITIAL_QUATERNION);
  const { targetDate, invitationMessageStyles, photoUrl, displayCoupleStyles } =
    heroConfig || {};

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    targetDate != null ? calculateTimeLeft(targetDate) : EMPTY_TIME_LEFT,
  );
  const isMobileLayout = isMobile || isPreview;
  useEffect(() => {
    // 1. 相框動畫淡出
    const frameTimer = setTimeout(() => {
      setIsFrameFadingIn(true);
    }, 600);

    // 2. 電腦版文字從「中間靠上」移動到「右下角」
    const moveTimer = setTimeout(() => {
      setIsDesktopSettled(true);
    }, 900);

    return () => {
      clearTimeout(frameTimer);
      clearTimeout(moveTimer);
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

  // 實體相框厚度 (px)
  const FRAME_DEPTH = 26;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    gestureAxisRef.current = null;
    startPointerRef.current = { x: e.clientX, y: e.clientY };
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    currentQuatRef.current = orientation;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    const totalDx = e.clientX - startPointerRef.current.x;
    const totalDy = e.clientY - startPointerRef.current.y;

    // 滑動超過 6px 後判定手勢意圖：垂直滑動交還頁面捲動，水平滑動才鎖定轉向
    if (!gestureAxisRef.current) {
      if (Math.abs(totalDx) < 6 && Math.abs(totalDy) < 6) return;

      if (Math.abs(totalDy) > Math.abs(totalDx)) {
        gestureAxisRef.current = "vertical";
        setIsDragging(false);
        return;
      } else {
        gestureAxisRef.current = "horizontal";
        if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    }

    if (gestureAxisRef.current !== "horizontal") return;

    const dx = e.clientX - lastPointerRef.current.x;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    if (dx === 0) return;

    const sensitivity = 0.008;
    const deltaQuat = axisAngleToQuaternion(0, 1, 0, dx * sensitivity);

    const nextQuat = multiplyQuaternion(deltaQuat, currentQuatRef.current);
    currentQuatRef.current = nextQuat;
    setOrientation(nextQuat);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    gestureAxisRef.current = null;
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleDoubleClick = () => {
    currentQuatRef.current = INITIAL_QUATERNION;
    setOrientation(INITIAL_QUATERNION);
  };

  const matrix3dTransform = useMemo(
    () => quaternionToMatrix3d(orientation),
    [orientation],
  );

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
    <section
      className={`relative bg-transparent w-full min-h-screen mx-auto flex items-center justify-center overflow-hidden select-none`}
    >
      {/* =========================================================
        1. 滿版背景層：3D 復古歲月感相框（motion.div 控制淡出）
       ========================================================= */}

      <img
        src="../images/all_background.png"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 -z-10 h-full w-full drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
      ></img>

      {photoUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFrameFadingIn ? 1 : 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={`absolute inset-0 z-0 flex items-center justify-center touch-pan-y pt-1 px-1 pb-15 pointer-events-none`}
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
                <div className="absolute inset-0 z-10 px-8 py-10.5">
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
      <motion.div
        initial={{
          x: 0,
          y: 0,
        }}
        animate={
          isMobileLayout
            ? {
                x: 0,
                y: 0,
              }
            : {
                // 隨螢幕寬高縮放，小螢幕自動縮小位移量，不會硬推 480px 出界
                x: "clamp(120px, 28vw, 480px)",
                y: "clamp(120px, 28vh, 480px)",
              }
        }
        transition={{ duration: 2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className={`relative z-10 pointer-events-none min-h-screen w-full flex flex-col ${
          isMobileLayout ? "justify-between" : "justify-start"
        }`}
      >
        {/* 頂部區塊：新人姓名 + invitationMessage */}
        <div
          className="pointer-events-auto mx-auto flex flex-col items-center text-center select-text"
          style={{
            fontFamily:
              '"Courier Prime", "Courier New", var(--font-serif-tc), Georgia, serif',
          }}
        >
          <div className="w-full max-w-90 sm:max-w-110 flex items-center justify-center gap-2.5 sm:gap-3.5 pt-12">
            <h1
              style={{
                fontSize: `${displayCoupleTextbasePx}px`,
              }}
              className={`${isPreview ? "text-black" : "text-white"}`}
            >
              {displayCoupleStyles?.text}
            </h1>
            
          </div>

          <p
            style={{
              fontSize: `${invitationMessageTextSizebasePx}px`,
            }}
            className="leading-[1.7] text-white/95 tracking-[0.06em] max-w-md text-center mx-auto px-9"
          >
            {formattedMessageLines.map((line, idx) => (
              <span
                key={idx}
                className={`${isPreview ? "text-black" : "text-white"}`}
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
                    <div
                      key={unit.label}
                      className="relative rounded-sm border border-[#A8895E]/70 px-1.5 py-2 sm:py-2.5 text-center shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_4px_12px_rgba(0,0,0,0.35)]"
                      style={{
                        background:
                          "linear-gradient(180deg, #EFE5D5 0%, #E3D4BC 52%, #D4C1A3 100%)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#8C6D46]/25"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1 left-1 h-1 w-1 rounded-full bg-[#7A5B36]/45"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1 right-1 h-1 w-1 rounded-full bg-[#7A5B36]/45"
                      />

                      <div className="relative text-base sm:text-xl font-bold tracking-[0.08em] text-[#2B1D14] tabular-nums leading-tight">
                        {unit.value}
                      </div>
                      <div className="relative mt-0.5 text-[9px] sm:text-[10px] tracking-[0.18em] text-[#6E5132] font-semibold">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
