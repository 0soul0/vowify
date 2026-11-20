'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';

interface VintageWeddingFrameProps {
  groomName?: string;
  brideName?: string;
  photoUrl?: string;
  altText?: string;
  invitationLabel?: string;
  invitationMessage?: string;
  weddingDate?: string;
  venue?: string;
  targetDate?: string;
}

// 四元數型別 [x, y, z, w]
type Quaternion = [number, number, number, number];

function eulerToQuaternion(degX: number, degY: number, degZ: number): Quaternion {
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
  angleRad: number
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
    m00, m01, m02, m03,
    m10, m11, m12, m13,
    m20, m21, m22, m23,
    m30, m31, m32, m33,
  ]
    .map((n) => Number(n.toFixed(6)))
    .join(', ')})`;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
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
  return String(n).padStart(2, '0');
}

export default function VintageWeddingFrame({
  groomName = '陳子軒 · Liam',
  brideName = '林語嫣 · Chloe',
  photoUrl = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',
  altText = 'Vintage Framed Memory',
  invitationLabel = 'TOGETHER WITH THEIR FAMILIES',
  invitationMessage = '時光流轉，愛意如初。謹訂於良辰吉時敬備薄酌，誠摯邀請您蒞臨見證，共譜一段跨越歲月的溫柔誓約。',
  weddingDate = '2026 . 11 . 28  |  SAT 17:30',
  venue = '台北文華東方酒店 · 大宴會廳',
  targetDate = '2026-11-28T17:30:00+08:00',
}: VintageWeddingFrameProps) {
  // 初始角度：後仰 10 度 (X = 10)，順時針傾斜 10 度 (Z = 10)
  const INITIAL_QUATERNION = useMemo(() => eulerToQuaternion(10, 0, 10), []);

  const [orientation, setOrientation] = useState<Quaternion>(INITIAL_QUATERNION);
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentQuatRef = useRef<Quaternion>(INITIAL_QUATERNION);

  // 復古歲月倒數計時器狀態
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetDate));

  useEffect(() => {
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
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    currentQuatRef.current = orientation;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    const sensitivity = 0.008;
    const deltaAngle = Math.hypot(dx, dy) * sensitivity;
    if (deltaAngle === 0) return;

    const rotX = axisAngleToQuaternion(1, 0, 0, -dy * sensitivity);
    const rotY = axisAngleToQuaternion(0, 1, 0, dx * sensitivity);
    const deltaQuat = multiplyQuaternion(rotY, rotX);

    const nextQuat = multiplyQuaternion(deltaQuat, currentQuatRef.current);
    currentQuatRef.current = nextQuat;
    setOrientation(nextQuat);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleDoubleClick = () => {
    currentQuatRef.current = INITIAL_QUATERNION;
    setOrientation(INITIAL_QUATERNION);
  };

  const matrix3dTransform = useMemo(() => quaternionToMatrix3d(orientation), [orientation]);

  const countdownUnits = [
    { label: 'DAYS', value: padTwo(timeLeft.days) },
    { label: 'HRS', value: padTwo(timeLeft.hours) },
    { label: 'MIN', value: padTwo(timeLeft.minutes) },
    { label: 'SEC', value: padTwo(timeLeft.seconds) },
  ];

  return (
    <section
      className="relative min-h-screen w-full overflow-x-hidden bg-[#EAE2D6] flex items-center justify-center px-4 py-8 sm:px-10 sm:py-14 lg:px-20 lg:py-20"
      style={{
        backgroundImage: `
          radial-gradient(circle at 65% 45%, rgba(252, 248, 242, 0.92) 0%, rgba(218, 206, 190, 0.95) 68%, rgba(186, 171, 152, 1) 100%)
        `,
      }}
    >
      {/* 牆面柔和光暈 */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[55vh] w-[65vw] rounded-full bg-[#FFF9EE]/60 blur-3xl" />

      {/* 主容器：手機版間距緊湊、垂直堆疊（文字在上、相框在下），電腦版左右並排（文字在左、相框在右） */}
      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-7 sm:gap-10 lg:gap-10">
        {/* =========================================================
            左側 / 上方：復古婚禮邀請信箋 + 歲月倒數器
           ========================================================= */}
        <div className="w-full lg:w-[46%] text-center lg:text-left select-text">
          <div
            className="relative rounded-xl bg-[#FBF7F0]/90 backdrop-blur-md border border-[#C6B090]/85 px-5 py-5 sm:px-9 sm:py-9 shadow-[0_14px_38px_rgba(46,31,18,0.09)]"
            style={{
              fontFamily:
                '"Courier Prime", "Courier New", var(--font-serif-tc), Georgia, serif',
              backgroundImage: `
                radial-gradient(circle at 10% 10%, rgba(168, 130, 70, 0.08) 0%, transparent 35%),
                radial-gradient(circle at 90% 90%, rgba(120, 88, 50, 0.08) 0%, transparent 40%)
              `,
            }}
          >
            {/* 古董信箋雙層細框線 */}
            <div className="pointer-events-none absolute inset-2 sm:inset-2.5 rounded-lg border border-[#B89456]/35" />

            {/* 四角復古小花押字角飾 */}
            <span className="pointer-events-none absolute top-3.5 left-3.5 text-[10px] text-[#9A743B]/70">
              ✦
            </span>
            <span className="pointer-events-none absolute top-3.5 right-3.5 text-[10px] text-[#9A743B]/70">
              ✦
            </span>
            <span className="pointer-events-none absolute bottom-3.5 left-3.5 text-[10px] text-[#9A743B]/70">
              ✦
            </span>
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 text-[10px] text-[#9A743B]/70">
              ✦
            </span>

            {/* 頂部古典標頭 */}
            <p className="text-[10px] sm:text-xs tracking-[0.24em] sm:tracking-[0.3em] uppercase text-[#7E5B34] mb-2 sm:mb-3.5 font-bold">
              {invitationLabel}
            </p>

            {/* 新郎與新娘名字 */}
            <div className="flex flex-col items-center lg:items-start gap-0.5 text-[#261A14]">
              <h1 className="text-[23px] sm:text-[40px] font-bold tracking-[0.05em] leading-snug sm:leading-tight">
                {groomName}
              </h1>

              <div className="flex items-center justify-center lg:justify-start gap-2.5 my-0.5">
                <span className="h-[1px] w-7 sm:w-8 bg-[#A88246]/55 hidden lg:inline-block" />
                <span className="text-base sm:text-2xl italic text-[#9A743B]">&</span>
                <span className="h-[1px] w-7 sm:w-8 bg-[#A88246]/55" />
              </div>

              <h1 className="text-[23px] sm:text-[40px] font-bold tracking-[0.05em] leading-snug sm:leading-tight">
                {brideName}
              </h1>
            </div>

            {/* 復古花押字分隔線 */}
            <div className="flex items-center justify-center lg:justify-start gap-2.5 my-3 sm:my-5">
              <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#9A743B]/70 lg:hidden" />
              <span className="text-[11px] text-[#9A743B]">❖</span>
              <span className="h-[1px] w-10 sm:w-20 bg-gradient-to-r from-[#9A743B]/80 to-transparent" />
            </div>

            {/* 誠摯邀請內文 */}
            <p className="text-[12.5px] sm:text-[14.5px] leading-[1.7] sm:leading-relaxed text-[#4A3A30] tracking-[0.06em] mb-3.5 sm:mb-6 max-w-md mx-auto lg:mx-0">
              {invitationMessage}
            </p>

            {/* 婚禮日期與場地 */}
            <div className="space-y-1 border-t border-[#C9B496]/80 pt-3 sm:pt-4 text-[#33251D]">
              <p className="text-[12.5px] sm:text-[15px] tracking-[0.14em] sm:tracking-[0.2em] font-bold text-[#6E4E2B]">
                {weddingDate}
              </p>
              <p className="text-[11.5px] sm:text-sm tracking-[0.12em] text-[#6B5749]">
                {venue}
              </p>
            </div>

            {/* =======================================================
                復古歲月感婚禮倒數器 (Aged Vintage Countdown)
               ======================================================= */}
            <div className="mt-3.5 sm:mt-5 pt-3 sm:pt-4 border-t border-dashed border-[#B89E7A]/75">
              <div className="flex items-center justify-center lg:justify-start gap-2 mb-2 sm:mb-2.5">
                <span className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#7E5B34] font-bold">
                  TIME UNTIL THE VOWS
                </span>
                <span className="h-[1px] flex-1 max-w-[80px] bg-[#C4AC8B]/60" />
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {countdownUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className="relative rounded-[4px] border border-[#A8895E]/70 px-1.5 py-1.5 sm:py-2 text-center shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_2px_5px_rgba(52,34,18,0.08)]"
                    style={{
                      background:
                        'linear-gradient(180deg, #EFE5D5 0%, #E3D4BC 52%, #D4C1A3 100%)',
                    }}
                  >
                    {/* 歲月做舊中線刻痕 */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#8C6D46]/25"
                    />
                    {/* 復古鉚釘小點 */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1 left-1 h-1 w-1 rounded-full bg-[#7A5B36]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1 right-1 h-1 w-1 rounded-full bg-[#7A5B36]/45"
                    />

                    <div className="relative text-[15px] sm:text-xl font-bold tracking-[0.08em] text-[#2B1D14] tabular-nums leading-tight">
                      {unit.value}
                    </div>
                    <div className="relative mt-0.5 text-[9px] sm:text-[10px] tracking-[0.18em] text-[#6E5132] font-semibold">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            右側 / 下方：3D 復古歲月感相框舞台
           ========================================================= */}
        <div
          className="w-full lg:w-[54%] flex flex-col items-center justify-center py-1 sm:py-4 select-none touch-none"
          style={{ perspective: '1400px' }}
        >
          {/* 可任意 360 度 3D 旋轉的實心相框主體 */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            className={`relative w-[72vw] max-w-[340px] sm:w-[360px] md:w-[410px] aspect-[3/4] ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${!isDragging ? 'transition-transform duration-300 ease-out' : ''}`}
            style={{
              transform: matrix3dTransform,
              transformStyle: 'preserve-3d',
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
                transform: 'rotateY(90deg)',
                background:
                  'linear-gradient(180deg, #523920 0%, #382513 45%, #24160A 100%)',
                boxShadow: 'inset 0 0 8px rgba(0,0,0,0.65)',
                borderTop: '1px solid #6E5032',
                borderBottom: '1px solid #1C1006',
              }}
            >
              <div
                className="w-full h-full opacity-30"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(0,0,0,0.35) 3px, rgba(0,0,0,0.35) 5px)',
                }}
              />
            </div>

            {/* 2. 右側木條 */}
            <div
              className="pointer-events-none absolute top-0 right-0 h-full origin-right"
              style={{
                width: `${FRAME_DEPTH}px`,
                transform: 'rotateY(-90deg)',
                background:
                  'linear-gradient(180deg, #47311B 0%, #2E1E0F 50%, #1D1107 100%)',
                boxShadow: 'inset 0 0 8px rgba(0,0,0,0.75)',
                borderTop: '1px solid #63472B',
                borderBottom: '1px solid #140B04',
              }}
            >
              <div
                className="w-full h-full opacity-30"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(0,0,0,0.35) 3px, rgba(0,0,0,0.35) 5px)',
                }}
              />
            </div>

            {/* 3. 頂部木條 */}
            <div
              className="pointer-events-none absolute top-0 left-0 w-full origin-top"
              style={{
                height: `${FRAME_DEPTH}px`,
                transform: 'rotateX(-90deg)',
                background:
                  'linear-gradient(90deg, #5C4126 0%, #755535 50%, #4A331C 100%)',
                boxShadow: 'inset 0 2px 6px rgba(255,225,180,0.2)',
              }}
            />

            {/* 4. 底部木條 */}
            <div
              className="pointer-events-none absolute bottom-0 left-0 w-full origin-bottom"
              style={{
                height: `${FRAME_DEPTH}px`,
                transform: 'rotateX(90deg)',
                background:
                  'linear-gradient(90deg, #24160A 0%, #362211 50%, #1A0F06 100%)',
                boxShadow: 'inset 0 -2px 8px rgba(0,0,0,0.8)',
              }}
            />

            {/* 5. 相框背面背板 */}
            <div
              className="absolute inset-0 bg-[#291B0F] border border-[#47321F]"
              style={{
                transform: `translateZ(-${FRAME_DEPTH}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 8px)',
              }}
            >
              <div className="absolute inset-6 sm:inset-8 border border-[#5A422E]/45 flex items-center justify-center">
                <div className="w-1/3 h-3/5 bg-[#1F130A] border border-[#4A3523]/70 rounded-b-md shadow-inner" />
              </div>
            </div>

            {/* 6. 相框正面 */}
            <div
              className="relative w-full h-full p-4 sm:p-6 md:p-7"
              style={{
                transform: 'translateZ(0px)',
                backfaceVisibility: 'hidden',
                background:
                  'linear-gradient(135deg, #6E5233 0%, #4A341E 35%, #332212 75%, #4F3822 100%)',
                boxShadow: `
                  inset 0 2px 3px rgba(235, 205, 155, 0.35),
                  inset 0 -3px 6px rgba(15, 9, 4, 0.85),
                  inset 3px 0 5px rgba(215, 180, 130, 0.2),
                  inset -3px 0 6px rgba(15, 9, 4, 0.75)
                `,
                border: '1px solid #7C5E3C',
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
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#B89456]/80 rounded-tl-[2px]" />
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-[#9E7B42]/80 rounded-tr-[2px]" />
              <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-[#9E7B42]/80 rounded-bl-[2px]" />
              <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#7D5E2E]/80 rounded-br-[2px]" />

              {/* 內框金箔線條與泛黃卡紙 */}
              <div
                className="relative w-full h-full border border-[#C49E59]/55 p-3 sm:p-5"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, #F4ECE0 0%, #E6D8C3 78%, #D4C2A6 100%)',
                  boxShadow:
                    'inset 0 0 18px rgba(92, 68, 42, 0.28), 0 1px 2px rgba(255, 240, 210, 0.25)',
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
                      'inset 3px 3px 9px rgba(45, 30, 15, 0.42), inset -1px -1px 3px rgba(255, 250, 240, 0.85)',
                  }}
                >
                  {/* 老照片本體 */}
                  <img
                    src={photoUrl}
                    alt={altText}
                    draggable={false}
                    className="w-full h-full object-cover sepia-[0.34] contrast-[0.92] brightness-[0.92] saturate-[0.82]"
                  />

                  {/* 暗角 */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, transparent 52%, rgba(56, 39, 22, 0.38) 100%)',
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

          {/* 輕量操作提示 */}
          <p className="mt-5 sm:mt-8 text-[11px] sm:text-xs tracking-[0.2em] text-[#7A6556]">
            任意拖曳 360° 旋轉 · 雙擊恢復角度
          </p>
        </div>
      </div>
    </section>
  );
}