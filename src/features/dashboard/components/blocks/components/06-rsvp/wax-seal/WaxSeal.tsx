"use client";

import { titleFont } from "@/app/invite/[type]/page";
import { useMobile } from "@/shared/context/MobileContext";
import React, { useMemo } from "react";

interface WaxSealProps {
  letter: string;
  className?: string;
}

export function WaxSeal({ letter, className = "" }: WaxSealProps) {
  const displayText = (letter || "").trim().toUpperCase() || "A";
  const charCount = Array.from(displayText).length;
  const { isMobile } = useMobile();

  const metrics = useMemo(() => {
    // 1 字=1x (84x86)，2 字=1.22x (102x105)，3 字以上逐步放大，上限 1.75x
    const time = isMobile ? 1 : 1.5;
    const multiplier =
      charCount <= 1 ? 1 : Math.min(1.75, 1.22 + (charCount - 2) * 0.18) * time;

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
  }, [charCount, isMobile]);

  return (
    <div
      style={{ width: metrics.width, height: metrics.height }}
      className={`relative inline-flex select-none items-center justify-center drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] transition-all duration-200 ${className}`}
    >
      <img
        src="/images/wax-seal.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none h-full w-full object-contain"
      />
      <span
        aria-hidden="true"
        style={{
          // fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
          fontFamily: titleFont.style.fontFamily,
          fontWeight: 600,
          fontSize: `${metrics.svgFontSize}px`,
          color: "#7D373E",
          textShadow:
            "0px 1px 1px rgba(255,220,220,0.25), 0px -1px 1px rgba(20,5,7,0.8)",
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {displayText}
      </span>
    </div>
  );
}
