"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { caoshuFont, titleFont } from "./page";

export interface SlideFragmentItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface FragmentSliderProps {
  children: SlideFragmentItem[];
}

interface DrumTransitionState {
  id: number;
  fromIndex: number;
  toIndex: number;
  direction: "next" | "prev";
}

const DRUM_DURATION_MS = 2000;

export default function FragmentSlider({ children }: FragmentSliderProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionSeqRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [transition, setTransition] = useState<DrumTransitionState | null>(
    null,
  );

  const total = children.length;

  useEffect(() => {
    setActiveIndex(total - 1);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const goToSlide = (targetIndex: number) => {
    const clampedIndex = Math.max(0, Math.min(total - 1, targetIndex));
    if (clampedIndex === activeIndex) return;

    const direction: "next" | "prev" =
      clampedIndex > activeIndex ? "next" : "prev";

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    transitionSeqRef.current += 1;
    const nextTransition: DrumTransitionState = {
      id: transitionSeqRef.current,
      fromIndex: activeIndex,
      toIndex: clampedIndex,
      direction,
    };

    setActiveIndex(clampedIndex);
    setTransition(nextTransition);

    timerRef.current = setTimeout(() => {
      setTransition((current) =>
        current?.id === nextTransition.id ? null : current,
      );
    }, DRUM_DURATION_MS);
  };

  if (total === 0) return null;

  const isTransitioning = transition !== null;
  const leavingIndex = transition?.fromIndex ?? null;
  const direction = transition?.direction ?? "next";
  const transitionKey = transition?.id ?? 0;

  return (
    <div className="relative w-full">
      {/* 機械滾筒切頁 Keyframes */}
      <style jsx>{`
        .drum-viewport {
          perspective: 1400px;
          perspective-origin: 50% 50%;
          overflow: hidden;
        }

        .drum-stage {
          position: relative;
          width: 100%;
          transform-style: preserve-3d;
        }

        .drum-face {
          width: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-origin: 50% 50% -140px;
          will-change: transform, opacity;
        }

        .drum-face-outgoing {
          position: absolute;
          inset: 0 auto auto 0;
          z-index: 1;
          pointer-events: none;
        }

        .drum-face-incoming {
          position: relative;
          z-index: 2;
        }

        /* 往後切（順向滾動）：舊頁往上／向後滾出，新頁從下方／前方滾入 */
        @keyframes drumOutNext {
          0% {
            opacity: 1;
            transform: rotateX(0deg) translateZ(0px);
          }
          100% {
            opacity: 0.15;
            transform: rotateX(76deg) translateZ(-60px);
          }
        }

        @keyframes drumInNext {
          0% {
            opacity: 0.2;
            transform: rotateX(-76deg) translateZ(-60px);
          }
          100% {
            opacity: 1;
            transform: rotateX(0deg) translateZ(0px);
          }
        }

        /* 往前切（反向滾動）：舊頁往下／向後滾出，新頁從上方／前方滾入 */
        @keyframes drumOutPrev {
          0% {
            opacity: 1;
            transform: rotateX(0deg) translateZ(0px);
          }
          100% {
            opacity: 0.15;
            transform: rotateX(-76deg) translateZ(-60px);
          }
        }

        @keyframes drumInPrev {
          0% {
            opacity: 0.2;
            transform: rotateX(76deg) translateZ(-60px);
          }
          100% {
            opacity: 1;
            transform: rotateX(0deg) translateZ(0px);
          }
        }

        @keyframes drumRollerShade {
          0% {
            opacity: 0.45;
          }
          50% {
            opacity: 0.22;
          }
          100% {
            opacity: 0;
          }
        }

        .drum-out-next {
          animation: drumOutNext 2000ms cubic-bezier(0.2, 0.85, 0.25, 1) both;
        }

        .drum-in-next {
          animation: drumInNext 2000ms cubic-bezier(0.2, 0.85, 0.25, 1) both;
        }

        .drum-out-prev {
          animation: drumOutPrev 2000ms cubic-bezier(0.2, 0.85, 0.25, 1) both;
        }

        .drum-in-prev {
          animation: drumInPrev 2000ms cubic-bezier(0.2, 0.85, 0.25, 1) both;
        }

        .drum-shade-overlay {
          animation: drumRollerShade 2000ms cubic-bezier(0.2, 0.85, 0.25, 1)
            both;
        }

        @media (prefers-reduced-motion: reduce) {
          .drum-face {
            transform-origin: center center;
            will-change: opacity;
          }
          .drum-out-next,
          .drum-in-next,
          .drum-out-prev,
          .drum-in-prev,
          .drum-shade-overlay {
            animation-duration: 120ms;
            animation-timing-function: ease-out;
            animation-name: reducedFade;
          }
        }

        @keyframes reducedFade {
          0% {
            opacity: 0.35;
            transform: none;
          }
          100% {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* 頂部 Fragment 切換列（保留既有復古紙卡與按鈕樣式） */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-6">
        {children.map((item, idx) => {
          const isActive = activeIndex === idx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(idx)}
              style={{
                // fontSize: "23px",
                fontWeight: 500,
                fontFamily: caoshuFont.style.fontFamily,
              }}
              className={`text-[20px] md:text-[30px] group relative overflow-hidden rounded-full px-5 py-1.5 tracking-wider transition-all duration-300 ease-out cursor-pointer select-none ${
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

              {/* 內圈細微做舊縫線感 */}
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

      {/* 滾筒切頁主容器 */}
      <div className="relative w-full">
        <button
          type="button"
          aria-label="上一頁"
          onClick={() => goToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          className="absolute left-2 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow backdrop-blur-sm transition hover:bg-white disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label="下一頁"
          onClick={() => goToSlide(activeIndex + 1)}
          disabled={activeIndex === total - 1}
          className="absolute right-2 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow backdrop-blur-sm transition hover:bg-white disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="drum-viewport relative w-full">
          <div className="drum-stage">
            {/* 退場舊分頁 */}
            {isTransitioning &&
              leavingIndex !== null &&
              children[leavingIndex] && (
                <div
                  key={`out-${children[leavingIndex].id}-${transitionKey}`}
                  aria-hidden="true"
                  className={`drum-face drum-face-outgoing ${
                    direction === "next" ? "drum-out-next" : "drum-out-prev"
                  }`}
                >
                  {children[leavingIndex].content}
                </div>
              )}

            {/* 進場／目前分頁 */}
            <div
              key={`in-${children[activeIndex].id}-${
                isTransitioning ? transitionKey : "idle"
              }`}
              className={`drum-face drum-face-incoming ${
                isTransitioning
                  ? direction === "next"
                    ? "drum-in-next"
                    : "drum-in-prev"
                  : ""
              }`}
            >
              {children[activeIndex].content}
            </div>

            {/* 滾筒轉動時的上下邊緣曲面陰影 */}
            {isTransitioning && (
              <div
                key={`shade-${transitionKey}`}
                aria-hidden="true"
                className="drum-shade-overlay pointer-events-none absolute inset-0 z-20"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(28, 22, 14, 0.28) 0%, rgba(255, 248, 232, 0.08) 18%, transparent 45%, transparent 55%, rgba(255, 248, 232, 0.08) 82%, rgba(28, 22, 14, 0.32) 100%)",
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* 底部圓點指示器 */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {children.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`切換至${item.label}`}
            onClick={() => goToSlide(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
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
