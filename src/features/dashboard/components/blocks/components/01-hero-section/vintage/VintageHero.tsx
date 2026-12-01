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
      // style={{ fontFamily: "caoshuFont" }}
      className={` relative bg-transparent w-full min-h-screen mx-auto flex items-center justify-center overflow-hidden select-none`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0 overflow-hidden"
        style={{
          backgroundColor: "#E8DEC8",
          backgroundImage: `
      radial-gradient(circle at 50% 45%, rgba(250, 244, 230, 0.55) 0%, rgba(218, 202, 174, 0.45) 60%, rgba(162, 138, 102, 0.65) 100%),
      radial-gradient(circle at 12% 18%, rgba(145, 115, 76, 0.22) 0%, transparent 38%),
      radial-gradient(circle at 88% 82%, rgba(130, 100, 62, 0.26) 0%, transparent 42%),
      radial-gradient(circle at 82% 15%, rgba(155, 125, 84, 0.16) 0%, transparent 30%)
    `,
        }}
      >
        {/* 粗糙紙張顆粒紋理 */}
        <svg
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-[0.38] mix-blend-multiply"
        >
          <filter id="xuan-paper-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="4"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#xuan-paper-grain)" />
        </svg>

        {/* 宣紙長纖維紋理 */}
        <svg
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-[0.22] mix-blend-overlay"
        >
          <filter id="xuan-paper-fibers">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.03 0.18"
              numOctaves="3"
              seed="12"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#xuan-paper-fibers)" />
        </svg>

        {/* 舊物感折痕與歲月暗角 */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundImage: `
        repeating-linear-gradient(
          -12deg,
          transparent 0px,
          transparent 48px,
          rgba(120, 92, 58, 0.04) 49px,
          transparent 50px
        ),
        repeating-linear-gradient(
          78deg,
          transparent 0px,
          transparent 95px,
          rgba(95, 70, 42, 0.035) 96px,
          transparent 97px
        )
      `,
            boxShadow:
              "inset 0 0 90px rgba(72, 52, 28, 0.45), inset 0 0 24px rgba(58, 40, 20, 0.3)",
          }}
        />
      </div>
      {/* =========================================================
        1. 滿版背景層：3D 復古歲月感相框（motion.div 控制淡出）
       ========================================================= */}

      {photoUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFrameFadingIn ? 1 : 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={`absolute inset-0 z-0 flex items-center justify-center touch-pan-y pt-1 px-1 pb-5 ${
            isFrameFadingIn ? "" : "pointer-events-none"
          }`}
          style={{ perspective: "1600px" }}
        >
          {/* 可任意 360 度 3D 旋轉的實心相框主體 */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            className={`relative w-full h-full mx-auto select-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            } ${!isDragging ? "transition-transform duration-300 ease-out" : ""}`}
            style={{
              touchAction: "pan-y",
              transform: matrix3dTransform,
              transformStyle: "preserve-3d",
              transformOrigin: "center center",
            }}
          >
            {/* 底部投射環境陰影 */}
            <div
              className="pointer-events-none absolute inset-2 bg-black/35 blur-2xl"
              style={{
                transform: `translateZ(-${FRAME_DEPTH + 18}px) translateY(22px)`,
              }}
            />

            {/* 1. 左側木條 */}
            <div
              className="pointer-events-none absolute top-0 left-0 h-full origin-left"
              style={{
                width: `${FRAME_DEPTH}px`,
                transform: "rotateY(90deg)",
                background:
                  "linear-gradient(180deg, #523920 0%, #382513 45%, #24160A 100%)",
                boxShadow: "inset 0 0 8px rgba(0,0,0,0.65)",
                borderTop: "1px solid #6E5032",
                borderBottom: "1px solid #1C1006",
              }}
            >
              <div
                className="w-full h-full opacity-30"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(0,0,0,0.35) 3px, rgba(0,0,0,0.35) 5px)",
                }}
              />
            </div>

            {/* 2. 右側木條 */}
            <div
              className="pointer-events-none absolute top-0 right-0 h-full origin-right"
              style={{
                width: `${FRAME_DEPTH}px`,
                transform: "rotateY(-90deg)",
                background:
                  "linear-gradient(180deg, #47311B 0%, #2E1E0F 50%, #1D1107 100%)",
                boxShadow: "inset 0 0 8px rgba(0,0,0,0.75)",
                borderTop: "1px solid #63472B",
                borderBottom: "1px solid #140B04",
              }}
            >
              <div
                className="w-full h-full opacity-30"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(0,0,0,0.35) 3px, rgba(0,0,0,0.35) 5px)",
                }}
              />
            </div>

            {/* 3. 頂部木條 */}
            <div
              className="pointer-events-none absolute top-0 left-0 w-full origin-top"
              style={{
                height: `${FRAME_DEPTH}px`,
                transform: "rotateX(-90deg)",
                background:
                  "linear-gradient(90deg, #5C4126 0%, #755535 50%, #4A331C 100%)",
                boxShadow: "inset 0 2px 6px rgba(255,225,180,0.2)",
              }}
            />

            {/* 4. 底部木條 */}
            <div
              className="pointer-events-none absolute bottom-0 left-0 w-full origin-bottom"
              style={{
                height: `${FRAME_DEPTH}px`,
                transform: "rotateX(90deg)",
                background:
                  "linear-gradient(90deg, #24160A 0%, #362211 50%, #1A0F06 100%)",
                boxShadow: "inset 0 -2px 8px rgba(0,0,0,0.8)",
              }}
            />

            {/* 5. 相框背面背板 */}
            <div
              className="absolute inset-0 bg-[#291B0F] border border-[#47321F]"
              style={{
                transform: `translateZ(-${FRAME_DEPTH}px) rotateY(180deg)`,
                backfaceVisibility: "hidden",
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 8px)",
              }}
            >
              <div className="absolute inset-6 sm:inset-10 border border-[#5A422E]/45 flex items-center justify-center">
                <div className="w-1/3 h-3/5 bg-[#1F130A] border border-[#4A3523]/70 rounded-b-md shadow-inner" />
              </div>
            </div>

            {/* 6. 相框正面 */}
            <div
              className="relative w-full h-full p-3 sm:p-5 lg:p-7"
              style={{
                transform: "translateZ(0px)",
                backfaceVisibility: "hidden",
                background:
                  "linear-gradient(135deg, #6E5233 0%, #4A341E 35%, #332212 75%, #4F3822 100%)",
                boxShadow: `
                inset 0 2px 3px rgba(235, 205, 155, 0.35),
                inset 0 -3px 6px rgba(15, 9, 4, 0.85),
                inset 3px 0 5px rgba(215, 180, 130, 0.2),
                inset -3px 0 6px rgba(15, 9, 4, 0.75)
              `,
                border: "1px solid #7C5E3C",
              }}
            >
              {/* 歲月木紋與氧化斑駁紋理 */}
              <div
                className="pointer-events-none absolute inset-0 opacity-35 mix-blend-overlay"
                style={{
                  backgroundImage: `
                  repeating-linear-gradient(
                    45deg,
                    rgba(0, 0, 0, 0.15) 0px,
                    rgba(0, 0, 0, 0.15) 1px,
                    transparent 1px,
                    transparent 4px
                  ),
                  radial-gradient(circle at 15% 20%, rgba(255, 225, 170, 0.4) 0%, transparent 45%),
                  radial-gradient(circle at 85% 80%, rgba(20, 12, 5, 0.6) 0%, transparent 50%)
                `,
                }}
              />

              {/* 四角復古黃銅護角 */}
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-5 h-5 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#B89456]/80 rounded-tl-[2px]" />
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-5 h-5 sm:w-8 sm:h-8 border-t-2 border-r-2 border-[#9E7B42]/80 rounded-tr-[2px]" />
              <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-5 h-5 sm:w-8 sm:h-8 border-b-2 border-l-2 border-[#9E7B42]/80 rounded-bl-[2px]" />
              <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-5 h-5 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#7D5E2E]/80 rounded-br-[2px]" />

              {/* 內框金箔線條與泛黃卡紙 */}
              <div
                className="relative w-full h-full border border-[#C49E59]/55 p-2 sm:p-3.5 lg:p-4"
                style={{
                  background:
                    "radial-gradient(circle at 50% 50%, #F4ECE0 0%, #E6D8C3 78%, #D4C2A6 100%)",
                  boxShadow:
                    "inset 0 0 18px rgba(92, 68, 42, 0.28), 0 1px 2px rgba(255, 240, 210, 0.25)",
                }}
              >
                {/* 卡紙歲月水漬與泛黃邊緣 */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    backgroundImage: `
                    radial-gradient(circle at 12% 10%, rgba(139, 105, 65, 0.28) 0%, transparent 25%),
                    radial-gradient(circle at 90% 88%, rgba(120, 88, 50, 0.32) 0%, transparent 30%)
                  `,
                  }}
                />

                {/* 卡紙內凹框口 */}
                <div
                  className="relative w-full h-full overflow-hidden bg-[#D8CBB8] border border-[#B8A488]"
                  style={{
                    boxShadow:
                      "inset 3px 3px 9px rgba(45, 30, 15, 0.42), inset -1px -1px 3px rgba(255, 250, 240, 0.85)",
                  }}
                >
                  {/* 老照片本體 */}
                  <img
                    src={photoUrl}
                    alt="altText"
                    draggable={false}
                    className="w-full h-full object-cover object-center sepia-[0.34] contrast-[0.92] brightness-[0.92] saturate-[0.82]"
                  />

                  {/* 暗角 */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 50%, transparent 52%, rgba(56, 39, 22, 0.38) 100%)",
                    }}
                  />

                  {/* 陳年玻璃反光 */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `
                      linear-gradient(125deg, rgba(255, 250, 240, 0.26) 0%, rgba(255, 250, 240, 0.06) 36%, transparent 58%),
                      linear-gradient(315deg, rgba(255, 245, 225, 0.1) 0%, transparent 40%)
                    `,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 底部操作提示 */}
          <p className="pointer-events-none absolute bottom-15 sm:bottom-5 lg:bottom-15 inset-x-0 z-20 text-[11px] sm:text-xs tracking-[0.2em] text-white/85 text-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
            任意拖曳 360° 旋轉 · 雙擊恢復角度
          </p>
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
          <div className="w-full max-w-90 sm:max-w-110 flex items-center justify-center gap-2.5 sm:gap-3.5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
            <h1
              style={{
                fontSize: `${displayCoupleTextbasePx}px`,
              }}
              className="font-bold tracking-[0.06em] truncate"
            >
              {displayCoupleStyles?.text}
            </h1>
          </div>

          <p
            style={{
              fontSize: `${invitationMessageTextSizebasePx}px`,
            }}
            className="leading-[1.7] text-white/95 tracking-[0.06em] max-w-md drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)] text-center mx-auto"
          >
            {formattedMessageLines.map((line, idx) => (
              <span key={idx} className="block whitespace-nowrap">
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
