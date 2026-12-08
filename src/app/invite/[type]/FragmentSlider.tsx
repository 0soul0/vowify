"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { titleFont } from "./page";

export interface SlideFragmentItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface FragmentSliderProps {
  children: SlideFragmentItem[];
}

export default function FragmentSlider({ children }: FragmentSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = children.length;

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    const clampedIndex = Math.max(0, Math.min(total - 1, index));
    setActiveIndex(clampedIndex);
  };

  const scrollToSlide = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const targetIndex = Math.max(0, Math.min(total - 1, index));
    el.scrollTo({
      left: targetIndex * el.clientWidth,
      behavior: "smooth",
    });
    setActiveIndex(targetIndex);
  };

  if (total === 0) return null;

  return (
    <div className="relative w-full">
      {/* 頂部 Fragment 切換列 */}
      <div className="mb-4 flex items-center justify-center gap-6">
        {children.map((item, idx) => {
          const isActive = activeIndex === idx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              style={{
                fontSize: "23px",
                fontWeight: 500,
                fontFamily: titleFont.style.fontFamily,
              }}
              className={`group relative overflow-hidden rounded-full px-5 py-1.5 tracking-wider transition-all duration-300 ease-out cursor-pointer select-none ${
                isActive
                  ? "-translate-y-0.5 scale-[1.02] border border-[#4a4337]/90 bg-gradient-to-b from-[#2c2925] via-[#211f1c] to-[#171614] text-[#efe7d3] shadow-[0_5px_14px_rgba(24,20,15,0.42),inset_0_1px_0_rgba(245,235,210,0.22),inset_0_-2px_4px_rgba(0,0,0,0.65)] active:translate-y-0 active:scale-[0.97]"
                  : "border border-[#b9ad8e]/75 bg-gradient-to-b from-[#ede6d4]/95 via-[#e3dac4]/90 to-[#d5caa9]/90 text-[#3b3429] shadow-[0_2px_6px_rgba(78,66,46,0.18),inset_0_1px_0_rgba(255,250,238,0.75),inset_0_-1px_3px_rgba(125,108,78,0.28)] hover:-translate-y-0.5 hover:border-[#9e8f6e] hover:from-[#f2ecdc] hover:to-[#dcd0b2] hover:shadow-[0_4px_10px_rgba(78,66,46,0.24),inset_0_1px_0_rgba(255,252,244,0.85)] active:translate-y-0 active:scale-[0.97]"
              }`}
            >
              {/* 歲月做舊紙紋／斑駁雜點層 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-35 mix-blend-overlay"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 18% 28%, rgba(130, 105, 65, 0.35) 0%, transparent 45%), radial-gradient(circle at 82% 72%, rgba(92, 72, 42, 0.3) 0%, transparent 50%), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 4px)",
                }}
              />

              {/* 復古油墨／燙金微光掃過特效 */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-[#f6ebd0]/25 to-transparent transition-transform duration-700 ease-out ${
                  isActive
                    ? "translate-x-[320%] opacity-80"
                    : "group-hover:translate-x-[320%] opacity-60"
                }`}
              />

              {/* 內圈細微做舊縫線感（僅在未選中時輕透顯示，增加紙卡感） */}
              {!isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[2px] rounded-full border border-dashed border-[#8f7f5e]/30"
                />
              )}

              {/* 按鈕文字 */}
              <span
                className={`relative z-10 block transition-all duration-200 ${
                  isActive
                    ? "drop-shadow-[0_1px_1px_rgba(0,0,0,0.75)]"
                    : "group-hover:text-[#262018]"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 左右滑動容器 */}
      <div className="relative w-full">
        <button
          type="button"
          aria-label="上一頁"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow backdrop-blur-sm transition hover:bg-white disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label="下一頁"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === total - 1}
          className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow backdrop-blur-sm transition hover:bg-white disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children.map((item) => (
            <div key={item.id} className="w-full shrink-0 snap-center">
              {item.content}
            </div>
          ))}
        </div>
      </div>

      {/* 底部圓點指示器 */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {children.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`切換至${item.label}`}
            onClick={() => scrollToSlide(idx)}
            className={`h-2 rounded-full transition-all ${
              activeIndex === idx
                ? "w-6 bg-stone-800"
                : "w-2 bg-stone-300 hover:bg-stone-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
