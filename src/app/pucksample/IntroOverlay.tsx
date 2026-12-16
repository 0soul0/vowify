"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  getOffsetStyle,
  type IntroTriggerMode,
  type IntroVariant,
  type TextOffset,
  type ThemeTokens,
} from "./wedding-types";

export interface IntroOverlayProps {
  enabled: boolean;
  variant: IntroVariant;
  triggerMode: IntroTriggerMode;
  monogram: string;
  monogramOffset?: TextOffset;
  subtitle: string;
  subtitleOffset?: TextOffset;
  autoDelaySec: number;
  tokens: ThemeTokens;
  replayKey?: number;
  freeze?: boolean;
  onFinish?: () => void;
}

export function IntroOverlay({
  enabled,
  variant,
  triggerMode,
  monogram,
  monogramOffset,
  subtitle,
  subtitleOffset,
  autoDelaySec,
  tokens,
  replayKey = 0,
  freeze = false,
  onFinish,
}: IntroOverlayProps) {
  const [opening, setOpening] = useState(false);
  const [closed, setClosed] = useState(false);

  const isAnimatingRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const clearTimers = useCallback(() => {
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const startExitAnimation = useCallback(() => {
    if (freeze || isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    setOpening(true);

    finishTimerRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      setClosed(true);
      onFinishRef.current?.();
    }, 700);
  }, [freeze]);

  const handleSkip = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (freeze) return;
      clearTimers();
      isAnimatingRef.current = false;
      setOpening(false);
      setClosed(true);
      onFinishRef.current?.();
    },
    [freeze, clearTimers],
  );

  // 每次 replayKey、variant、enabled 或 freeze 改變時，先還原初始畫面，再決定是否啟動自動開啟
  useEffect(() => {
    clearTimers();
    isAnimatingRef.current = false;
    setOpening(false);
    setClosed(false);

    if (freeze || !enabled || variant === "none") {
      return;
    }

    const shouldAutoOpen =
      variant === "typography_fade" || triggerMode === "tap_or_auto";

    if (shouldAutoOpen) {
      const delayMs =
        variant === "typography_fade"
          ? 1200
          : Math.max(1, Number(autoDelaySec) || 2.5) * 1000;

      autoTimerRef.current = window.setTimeout(() => {
        startExitAnimation();
      }, delayMs);
    }

    return () => {
      clearTimers();
    };
  }, [
    replayKey,
    variant,
    enabled,
    freeze,
    triggerMode,
    autoDelaySec,
    clearTimers,
    startExitAnimation,
  ]);

  if (!enabled || variant === "none" || closed) return null;

  const displayMonogram = monogram.trim() || "J & E";
  const displaySubtitle = subtitle.trim() || "2026.11.21 • 誠摯邀請";

  return (
    <div
      key={`${variant}-${replayKey}-${freeze ? "freeze" : "play"}`}
      onClick={() => {
        if (!freeze) {
          startExitAnimation();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="婚禮開場動畫"
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden select-none ${
        freeze ? "cursor-default" : "cursor-pointer"
      }`}
      style={{
        backgroundColor: variant === "curtain" ? "transparent" : tokens.surface,
        color: tokens.text,
      }}
    >
      {!freeze && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed top-14 right-4 z-[60] rounded-full px-3.5 py-1.5 text-xs tracking-wider backdrop-blur-sm transition hover:opacity-90"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.55)",
            color: "#FFFFFF",
          }}
        >
          略過 Skip
        </button>
      )}

      {freeze && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] rounded-full px-3.5 py-1 text-[11px] shadow-md backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.65)",
            color: "#FFFFFF",
          }}
        >
          開場畫面定格編輯中（調整右側參數可即時預覽）
        </div>
      )}

      {/* 1. 信封拆封 (envelope) */}
      {variant === "envelope" && (
        <div
          className="relative flex flex-col items-center justify-center px-6"
          style={{ perspective: "900px" }}
        >
          <div
            className="relative w-72 h-48 rounded-2xl shadow-2xl flex flex-col items-center justify-center p-6 transition-all duration-700 ease-out"
            style={{
              backgroundColor: tokens.cardBg,
              border: `1.5px solid ${tokens.primary}`,
              transform: opening
                ? "translateY(-140px) scale(0.94)"
                : "translateY(0px) scale(1)",
              opacity: opening ? 0 : 1,
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-24 origin-top transition-transform duration-500 ease-out"
              style={{
                backgroundColor: tokens.secondary,
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                transform: opening ? "rotateX(165deg)" : "rotateX(0deg)",
                opacity: 0.92,
              }}
            />
            <div className="relative z-10 mt-6 text-center">
              <div
                className="text-2xl font-semibold tracking-[0.22em] transition-transform duration-150"
                style={{
                  color: tokens.primary,
                  ...getOffsetStyle(monogramOffset),
                }}
              >
                {displayMonogram}
              </div>
              <div
                className="mt-1.5 text-xs tracking-wider transition-transform duration-150"
                style={{
                  color: tokens.mutedText,
                  ...getOffsetStyle(subtitleOffset),
                }}
              >
                {displaySubtitle}
              </div>
            </div>
            <div
              className="relative z-10 mt-4 flex h-11 w-11 items-center justify-center rounded-full text-[11px] font-semibold tracking-widest shadow-md transition-transform duration-300"
              style={{
                backgroundColor: tokens.primary,
                color: tokens.accentText,
                transform: opening ? "scale(0.75)" : "scale(1)",
              }}
            >
              OPEN
            </div>
          </div>

          <div
            className="mt-4 text-xs tracking-widest transition-opacity duration-300"
            style={{
              color: tokens.mutedText,
              opacity: opening ? 0 : 0.85,
            }}
          >
            {freeze
              ? "定格預覽模式"
              : triggerMode === "tap"
                ? "點擊信封開啟喜帖"
                : "點擊信封或稍候自動開啟"}
          </div>
        </div>
      )}

      {/* 2. 雙開幕布 (curtain) */}
      {variant === "curtain" && (
        <div className="relative w-full h-full flex">
          <div
            className="w-1/2 h-full transition-transform duration-700 ease-in-out shadow-2xl"
            style={{
              backgroundColor: tokens.primary,
              transform: opening ? "translateX(-100%)" : "translateX(0%)",
            }}
          />
          <div
            className="w-1/2 h-full transition-transform duration-700 ease-in-out shadow-2xl"
            style={{
              backgroundColor: tokens.primary,
              transform: opening ? "translateX(100%)" : "translateX(0%)",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300"
            style={{
              color: tokens.accentText,
              opacity: opening ? 0 : 1,
            }}
          >
            <div
              className="mb-3 h-[1px] w-12 opacity-60"
              style={{ backgroundColor: tokens.accentText }}
            />
            <div
              className="text-3xl font-semibold tracking-[0.28em] transition-transform duration-150"
              style={getOffsetStyle(monogramOffset)}
            >
              {displayMonogram}
            </div>
            <div
              className="mt-2 text-xs tracking-[0.2em] opacity-85 transition-transform duration-150"
              style={getOffsetStyle(subtitleOffset)}
            >
              {displaySubtitle}
            </div>
            <div
              className="mt-3 h-[1px] w-12 opacity-60"
              style={{ backgroundColor: tokens.accentText }}
            />
            <div className="mt-5 text-[11px] tracking-widest opacity-75">
              {freeze
                ? "定格預覽模式"
                : triggerMode === "tap"
                  ? "點擊拉開帷幕"
                  : "點擊或稍候自動拉開"}
            </div>
          </div>
        </div>
      )}

      {/* 3. 極簡字體漸顯 (typography_fade) */}
      {variant === "typography_fade" && (
        <div
          className="px-8 text-center transition-all duration-700 ease-out"
          style={{
            opacity: opening ? 0 : 1,
            transform: opening ? "translateY(-16px)" : "translateY(0px)",
          }}
        >
          <div
            className="text-3xl font-medium tracking-[0.26em] transition-transform duration-150"
            style={{
              color: tokens.primary,
              ...getOffsetStyle(monogramOffset),
            }}
          >
            {displayMonogram}
          </div>
          <div
            className="mt-2.5 text-xs tracking-[0.2em] transition-transform duration-150"
            style={{
              color: tokens.mutedText,
              ...getOffsetStyle(subtitleOffset),
            }}
          >
            {displaySubtitle}
          </div>
        </div>
      )}
    </div>
  );
}
