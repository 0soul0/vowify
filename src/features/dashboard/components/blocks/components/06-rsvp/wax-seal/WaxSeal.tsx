"use client";

import React, { useId, useMemo } from "react";

interface WaxSealProps {
  letter: string;
  className?: string;
}

export function WaxSeal({ letter, className = "" }: WaxSealProps) {
  const uid = useId().replace(/:/g, "");
  const displayText = (letter || "").trim().toUpperCase() || "A";
  const charCount = Array.from(displayText).length;

  const metrics = useMemo(() => {
    // 1 字=1x (84x86)，2 字=1.22x (102x105)，3 字以上逐步放大，上限 1.75x
    const multiplier =
      charCount <= 1 ? 1 : Math.min(1.75, 1.22 + (charCount - 2) * 0.18);

    const width = Math.round(84 * multiplier);
    const height = Math.round(86 * multiplier);

    // 依字數調整 SVG 內部字級，避免超出內圈 r=30
    const svgFontSize =
      charCount <= 1
        ? 38
        : charCount === 2
          ? 30
          : Math.max(20, Math.round(38 / (1 + (charCount - 1) * 0.42)));

    return { width, height, svgFontSize };
  }, [charCount]);

  const waxBaseId = `waxBase-${uid}`;
  const waxInnerId = `waxInner-${uid}`;
  const rimHighlightId = `rimHighlight-${uid}`;

  return (
    <div
      className={`relative inline-flex select-none items-center justify-center drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] transition-all duration-200 ${className}`}
    >
      <svg
        width={metrics.width}
        height={metrics.height}
        viewBox="0 0 100 102"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* 火漆深酒紅漸層 */}
          <radialGradient id={waxBaseId} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#7A343B" />
            <stop offset="55%" stopColor="#562026" />
            <stop offset="100%" stopColor="#381216" />
          </radialGradient>

          {/* 內圈壓印陰影 */}
          <radialGradient id={waxInnerId} cx="65%" cy="70%" r="70%">
            <stop offset="0%" stopColor="#6D2C33" />
            <stop offset="75%" stopColor="#48191E" />
            <stop offset="100%" stopColor="#2F0E12" />
          </radialGradient>

          {/* 邊緣高光 */}
          <linearGradient id={rimHighlightId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="rgba(255,220,220,0.35)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(20,5,7,0.5)" />
          </linearGradient>
        </defs>

        {/* 有機不規則火漆外輪廓 */}
        <path
          d="M49.5 4C57.2 3.8 63.1 8.5 70.4 11.2C77.8 13.9 86.2 15.6 90.1 22.4C94.1 29.3 91.5 37.9 93.2 45.8C94.9 53.7 99.4 61.2 96.5 68.8C93.6 76.4 84.8 80.1 78.5 85.4C72.1 90.7 67.2 98.2 59.1 99.6C51.0 101.0 43.4 95.8 35.3 94.1C27.2 92.4 18.1 93.6 12.4 87.6C6.7 81.6 7.8 72.1 5.6 64.1C3.4 56.1 -0.8 48.3 1.4 40.3C3.6 32.3 11.2 27.1 16.5 20.6C21.8 14.1 25.1 6.2 33.1 4.3C38.6 3.0 44.1 4.2 49.5 4Z"
          fill={`url(#${waxBaseId})`}
        />
        <path
          d="M49.5 4C57.2 3.8 63.1 8.5 70.4 11.2C77.8 13.9 86.2 15.6 90.1 22.4C94.1 29.3 91.5 37.9 93.2 45.8C94.9 53.7 99.4 61.2 96.5 68.8C93.6 76.4 84.8 80.1 78.5 85.4C72.1 90.7 67.2 98.2 59.1 99.6C51.0 101.0 43.4 95.8 35.3 94.1C27.2 92.4 18.1 93.6 12.4 87.6C6.7 81.6 7.8 72.1 5.6 64.1C3.4 56.1 -0.8 48.3 1.4 40.3C3.6 32.3 11.2 27.1 16.5 20.6C21.8 14.1 25.1 6.2 33.1 4.3C38.6 3.0 44.1 4.2 49.5 4Z"
          stroke={`url(#${rimHighlightId})`}
          strokeWidth="1.5"
        />

        {/* 內凹圓形印章邊框 */}
        <circle
          cx="50"
          cy="51"
          r="30"
          fill={`url(#${waxInnerId})`}
          stroke="#330F13"
          strokeWidth="2.5"
        />
        <circle
          cx="50"
          cy="51"
          r="28.5"
          stroke="rgba(255,215,215,0.22)"
          strokeWidth="1"
        />

        {/* 浮雕草寫字母 */}
        <text
          x="50"
          y={51 + metrics.svgFontSize * 0.32}
          textAnchor="middle"
          fill="#7D373E"
          style={{
            fontFamily:
              "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: `${metrics.svgFontSize}px`,
            filter:
              "drop-shadow(0px 1px 1px rgba(255,220,220,0.25)) drop-shadow(0px -1px 1px rgba(20,5,7,0.8))",
          }}
        >
          {displayText}
        </text>
      </svg>
    </div>
  );
}