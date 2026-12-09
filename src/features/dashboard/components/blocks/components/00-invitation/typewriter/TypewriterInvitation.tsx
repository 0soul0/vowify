// components/TypewriterInvitation.tsx
"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, ChevronDown, Calendar, MapPin } from "lucide-react";
import { soundEngine } from "./typewriterAudio";
import { seededRandom } from "three/src/math/MathUtils.js";
import {
  InvaitationStage,
  INVITATION_STATUS,
  InvitationPros,
} from "../invitation.type";
import React from "react";
import { HeroConfig } from "../../01-hero-section/hero.type";
import { defaultTextStyles } from "../../../block.type";
import { useMobile } from "@/shared/context/MobileContext";
import { playfairItalic } from "@/app/invite/[type]/page";

// const INVITATION_TYPING_LINES = [
//   "TOGETHER WITH THEIR FAMILIES",
//   "陳子軒 · Liam",
//   "&",
//   "林語嫣 · Chloe",
//   "2026 . 11 . 28  |  SAT 17:30",
//   "台北文華東方酒店 · 大宴會廳",
// ];

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

const ALL_KEYS = KEYBOARD_ROWS.flat();

function resolveKeyForChar(char: string): string {
  if (char === " ") return "SPACE";
  const upperChar = char.toUpperCase();
  if (/[A-Z]/.test(upperChar)) return upperChar;
  return ALL_KEYS[char.charCodeAt(0) % ALL_KEYS.length];
}

const TYPEBAR_ANGLES = [-42, -35, -28, -21, -14, -7, 0, 7, 14, 21, 28, 35, 42];

type windowSize = {
  width: number;
  height: number;
};

export default function TypewriterInvitation({
  onTriggerPlay,
  invitationConfig,
  heroConfig,
  children,
}: InvitationPros & { children?: React.ReactNode } & {
  onTriggerPlay: () => void;
}) {
  const { onComplete } = invitationConfig;
  const [stage, setStage] = useState<InvaitationStage>(INVITATION_STATUS.IDLE);
  const [muted, setMuted] = useState(false);
  const [typedLines, setTypedLines] = useState<string[][]>([]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [carriageOffset, setCarriageOffset] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [windowSize, setWindowSize] = useState<windowSize>({
    width: 1200,
    height: 800,
  });
  const { isMobile } = useMobile();
  const messageTextSize = heroConfig.invitationMessageStyles?.fontSize || 25;
  console.log(isMobile);
  const charsPerLine = useMemo(() => {
    return 12;
    // return Math.max(6, Math.floor(windowSize.width / (messageTextSize * 1.05)));
  }, [messageTextSize, windowSize.width]);

  const segments = useMemo(() => {
    if (!heroConfig.invitationMessageStyles) return [];
    const regex = new RegExp(`.{1,${charsPerLine}}`, "g");
    return heroConfig.invitationMessageStyles.text.match(regex) ?? [];
  }, [heroConfig.invitationMessageStyles, charsPerLine]);

  const INVITATION_TYPING_LINES: [string, string, string | number][] = [
    [
      `${heroConfig.displayCoupleStyles.text} `,
      `${heroConfig.heroCoupleEngText} `,
      heroConfig.displayCoupleStyles.fontSize.toString(),
    ],
    ...segments.map((seg): [string, string, string | number] => [
      seg,
      "",
      heroConfig.invitationMessageStyles?.fontSize?.toString() ?? "",
    ]),
  ];

  const handleStart = () => {
    if (stage !== INVITATION_STATUS.IDLE) return;
    if (!muted) {
      soundEngine.init();
      soundEngine.playKeystroke();
    }
    // 第 3 個元素（index 2）才是 fontSize
    setTypedLines([
      ["", "", String(INVITATION_TYPING_LINES[0]?.[2] ?? messageTextSize)],
    ]);
    setStage(INVITATION_STATUS.START);
    onTriggerPlay();
  };

  const MAX_WIDTH = 730;
  const MAX_HEIGHT = 920;
  const handleResize = () => {
    if (window.innerHeight > 0) {
      setWindowSize({
        width: Math.min(window.innerWidth, MAX_WIDTH),
        height: Math.min(window.innerHeight, MAX_HEIGHT),
      });
    }
  };
  console.log(windowSize);
  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 打字時序控制：依序打完 currentLine[0] 再打同一行的 currentLine[1]
  useEffect(() => {
    if (stage !== INVITATION_STATUS.START) return;

    let lineIdx = 0;
    let partIdx: 0 | 1 = 0; // 0: 打第 1 個元素, 1: 打第 2 個元素
    let charIdx = 0;
    let releaseTimer: NodeJS.Timeout | null = null;
    let finishTimer: NodeJS.Timeout | null = null;

    const typeNextChar = () => {
      if (lineIdx >= INVITATION_TYPING_LINES.length) {
        setActiveKey(null);
        finishTimer = setTimeout(() => {
          if (!muted) soundEngine.playCarriageReturn();
          setStage(INVITATION_STATUS.TRANSITIONING);
        }, 500);
        return;
      }

      const [text0, text1, rawFontSize] = INVITATION_TYPING_LINES[lineIdx];
      const fontSizeStr = String(rawFontSize);
      const activeText = partIdx === 0 ? text0 : text1;

      if (charIdx < activeText.length) {
        const char = activeText[charIdx];
        // const delay = 70;
        const delay = 0;

        setActiveKey(resolveKeyForChar(char));
        if (releaseTimer) clearTimeout(releaseTimer);
        releaseTimer = setTimeout(
          () => {
            setActiveKey(null);
          },
          Math.min(85, delay * 0.65),
        );

        setCarriageOffset((prev) => Math.max(prev - 2.4, -34));

        if (!muted && char !== " ") {
          soundEngine.playKeystroke();
        }

        const nextPart0 = partIdx === 0 ? text0.slice(0, charIdx + 1) : text0;
        const nextPart1 = partIdx === 1 ? text1.slice(0, charIdx + 1) : "";

        setTypedLines((prev) => {
          const updated = prev.map((item): [string, string, string] => [
            item?.[0] ?? "",
            item?.[1] ?? "",
            item?.[2] ?? fontSizeStr,
          ]);
          updated[lineIdx] = [nextPart0, nextPart1, fontSizeStr];
          return updated;
        });

        charIdx++;
        timerRef.current = setTimeout(typeNextChar, delay);
        return;
      }

      // 若同一行還有第 2 段文字（text1），接著逐字打完
      if (partIdx === 0 && text1.length > 0) {
        partIdx = 1;
        charIdx = 0;
        timerRef.current = setTimeout(typeNextChar, 80);
        return;
      }

      // 整行完成，換下一行
      setActiveKey(null);
      if (!muted) soundEngine.playCarriageReturn();
      setCarriageOffset(0);

      lineIdx++;
      partIdx = 0;
      charIdx = 0;

      if (lineIdx < INVITATION_TYPING_LINES.length) {
        const nextFontSizeStr = String(INVITATION_TYPING_LINES[lineIdx][2]);
        setTypedLines((prev) => {
          const updated = prev.map((item): [string, string, string] => [
            item?.[0] ?? "",
            item?.[1] ?? "",
            item?.[2] ?? nextFontSizeStr,
          ]);
          if (!updated[lineIdx]) {
            updated[lineIdx] = ["", "", nextFontSizeStr];
          }
          return updated;
        });
        timerRef.current = setTimeout(typeNextChar, 520);
      } else {
        timerRef.current = setTimeout(typeNextChar, 240);
      }
    };

    timerRef.current = setTimeout(typeNextChar, 400);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (releaseTimer) clearTimeout(releaseTimer);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [stage, muted]);

  const typedHeroConfig = useMemo<HeroConfig | undefined>(() => {
    if (stage === INVITATION_STATUS.IDLE || !heroConfig) return undefined;

    const [displayCoupleLine, ...messageLines] = typedLines;
    const displayCouple = displayCoupleLine?.[0] ?? "";
    const heroCoupleEngText = displayCoupleLine?.[1] ?? "";
    const invitationMessage = messageLines
      .map((line) => line?.[0] ?? "")
      .join("\n");

    return {
      ...heroConfig,
      displayCoupleStyles: {
        ...defaultTextStyles,
        ...heroConfig.displayCoupleStyles,
        text: displayCouple,
      },
      invitationMessageStyles: {
        ...defaultTextStyles,
        ...heroConfig.invitationMessageStyles,
        text: invitationMessage,
      },
      heroCoupleEngText,
    };
  }, [stage, typedLines, heroConfig]);

  // 展開動畫結束後切換為 COMPLETED 並通知外層順暢切換到落地頁
  useEffect(() => {
    if (stage === INVITATION_STATUS.TRANSITIONING) {
      const timer = setTimeout(() => {
        setStage(INVITATION_STATUS.COMPLETED);
        onComplete?.();
      }, 1250);
      return () => clearTimeout(timer);
    }
  }, [stage, onComplete]);

  const enhancedChildren = React.Children.map(children, (child) => {
    if (
      React.isValidElement<{
        heroConfig?: HeroConfig;
      }>(child)
    ) {
      return React.cloneElement(child, {
        heroConfig: typedHeroConfig,
      });
    }
    return child;
  });

  const paperWidthPx =
    windowSize.height > 0 ? Math.round(windowSize.height * 0.7) : undefined;

  // 第 3 個元素（index 2）才是 fontSize
  const totalLineVh = typedLines.reduce((sum, line) => {
    const rawFontSize = Number(line?.[2]);
    const fontSize =
      Number.isFinite(rawFontSize) && rawFontSize > 0 ? rawFontSize : 15;
    const perLineVh = fontSize * (3 / 15);
    return sum + perLineVh;
  }, 0);

  const activeY = `calc(35vh - ${totalLineVh.toFixed(2)}vh)`;

  return (
    <div className="relative w-full min-h-screen overflow-x-hidden overflow-y-auto text-[#2C221A] select-none font-serif flex items-center justify-center">
      {/* 暖調書房背景 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, #3D2B1D 0%, #1F150E 55%, #0B0705 100%)",
        }}
      />

      {/* 3D 透視景深舞台容器 */}
      <div
        style={{
          perspective: "1400px",
          perspectiveOrigin: "50% 45%",
        }}
        className="relative w-full h-screen flex items-center justify-center p-6 overflow-hidden"
      >
        <motion.div
          initial={{ scale: 0.7 }}
          animate={
            stage === INVITATION_STATUS.COMPLETED ||
            stage === INVITATION_STATUS.TRANSITIONING
              ? {
                  scale: 1,
                }
              : {
                  scale: 0.7,
                }
          }
          transition={{
            duration: 1.2,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: "50% 40%",
            transformStyle: "preserve-3d",
          }}
          className={`flex flex-col items-center transform-gpu ${
            stage === INVITATION_STATUS.COMPLETED
              ? "fixed inset-0 z-40 overflow-y-auto"
              : "relative z-20 w-full max-w-4xl"
          }`}
        >
          {/* ================= 1. 手工棉紙本體（響應式：手機佔8成、桌機佔6成） ================= */}
          <motion.div
            initial={{
              height: `${windowSize.height * 0.8}px`,
              width: `${windowSize.width * 0.8}px`,
              y: "calc(20vh)",
            }}
            animate={
              stage === INVITATION_STATUS.COMPLETED ||
              stage === INVITATION_STATUS.TRANSITIONING
                ? {
                    height: "100dvh",
                    width: "100vw",
                    y: 0,
                  }
                : {
                    height: `${windowSize.height * 1}px`,
                    width: `${windowSize.width * 1}px`,
                    y: activeY,
                  }
            }
            transition={{
              duration: 1.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformOrigin: "50% 40%",
              transformStyle: "preserve-3d",
              backgroundSize: "auto, 300px 300px",
              backgroundBlendMode: "normal, multiply",
            }}
            className="relative flex flex-col items-center overflow-hidden transform-gpu shadow-2xl justify-center text-center rounded-sm"
          >
            {/* 信紙文字（鎖定基準寬度，放大時維持原本排版與斷行） */}
            <div className="relative z-10 w-full h-full overflow-hidden flex flex-col justify-start items-center">
              <div
              // style={{
              //   maxWidth: paperWidthPx ? `${paperWidthPx}px` : undefined,
              // }}
              // className="w-full flex flex-col items-center text-center origin-top"
              >
                {enhancedChildren}
              </div>
            </div>
          </motion.div>

          {/* ================= 2. 打字機本體 (滑架與機身無縫貼合且各佔一半高度) ================= */}
          {stage !== INVITATION_STATUS.COMPLETED && (
            <motion.div
              initial={{
                height: `${windowSize.height * 0.4 * 1.3}px`,
                width: `${windowSize.width * 1.3}px`,
                bottom: 0,
                y: "calc(20vh)",
              }}
              onClick={handleStart}
              animate={
                stage === INVITATION_STATUS.TRANSITIONING
                  ? {
                      height: `${windowSize.height}px`,
                      width: `${windowSize.width}px`,
                      bottom: 0,
                      y: "calc(100vh)",
                      opacity: 0,
                    }
                  : {
                      height: `${windowSize.height * 0.4 * 1.3}px`,
                      width: `${windowSize.width * 1.3}px`,
                      bottom: 0,
                      y: "calc(10vh)",
                      opacity: 1,
                    }
              }
              transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformStyle: "preserve-3d",
                transform: "translateZ(40px)", // 讓打字機略微往前凸出於信紙
              }}
              className={`absolute z-35 flex flex-col items-center justify-center origin-top  ${
                stage === INVITATION_STATUS.IDLE
                  ? "cursor-pointer group"
                  : "pointer-events-none"
              }`}
            >
              {/* ================= 1. 滑架總成 (佔 50% 空間，無下邊距) ================= */}
              <motion.div
                animate={{ x: carriageOffset }}
                transition={{ type: "spring", stiffness: 480, damping: 32 }}
                className="relative z-10 w-full flex-1 flex items-end justify-center mb-2"
              >
                {/* 左側轉軸滾輪 */}
                <div className="w-[4%] h-[75%] rounded-l-md bg-linear-to-b from-[#4A433D] via-[#1C1815] to-[#0D0B09] border border-[#7D6B58] shadow-lg flex flex-col justify-evenly py-0.5 shrink-0">
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                </div>
                <div className="w-[1.5%] h-[55%] bg-linear-to-b from-[#D9C7A3] to-[#8C7355] shrink-0" />

                {/* 中央金屬滾筒主體 */}
                <div className="relative w-[90%] h-[80%] rounded-sm bg-linear-to-b from-[#3B3632] via-[#181513] to-[#080706] border-y border-[#5C5044] shadow-[0_8px_16px_rgba(0,0,0,0.85)] flex items-center justify-center">
                  <div className="absolute top-1 inset-x-1 h-px bg-white/20" />
                  <div className="relative w-[94%] h-[40%] rounded-full bg-linear-to-b from-[#F5E6C4] via-[#C5A059] to-[#7A5C29] shadow-[0_3px_5px_rgba(0,0,0,0.8)] flex items-center justify-between px-4">
                    <div className="w-[8%] h-[75%] rounded-sm bg-[#1A1715] border border-[#D4AF37] shadow" />
                    <div className="flex-1 mx-2 h-0.5 opacity-60 bg-[repeating-linear-gradient(90deg,#2C221A_0px,#2C221A_1px,transparent_1px,transparent_6px)]" />
                    <div className="w-[8%] h-[75%] rounded-sm bg-[#1A1715] border border-[#D4AF37] shadow" />
                  </div>
                </div>

                <div className="w-[1.5%] h-[55%] bg-linear-to-b from-[#D9C7A3] to-[#8C7355] shrink-0" />

                {/* 右側轉軸與把手 */}
                <div className="relative w-[4%] h-[75%] rounded-r-md bg-linear-to-b from-[#4A433D] via-[#1C1815] to-[#0D0B09] border border-[#7D6B58] shadow-lg flex flex-col justify-evenly py-0.5 shrink-0">
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                  <div className="w-full h-px bg-[#8C7A66]/60" />
                  <div className="absolute -top-3 -right-2 w-8 h-2.5 rounded-full bg-linear-to-r from-[#C5A059] via-[#F7E7CE] to-[#B08942] border border-[#FFF5D6]/50 shadow-md -rotate-12" />
                </div>
              </motion.div>

              {/* ================= 2. 鑄鐵烤漆機身外殼 (內部元素完美置中) ================= */}
              <div
                className="relative w-full flex-9 -mt-1 flex flex-col items-center justify-center pt-2 pb-4 px-6 rounded-t-[52px] rounded-b-[32px] border-t-2 border-[#A38763] shadow-[0_35px_70px_rgba(0,0,0,0.95)]"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 0%, #362E28 0%, #1C1714 45%, #0D0A08 100%)",
                }}
              >
                <div className="absolute inset-x-3.5 top-3 bottom-3 rounded-t-[46px] rounded-b-[24px] border border-[#C5A059]/25 pointer-events-none" />

                {/* 扇形字錘槽與雙色色帶機構 */}
                <div className="relative w-full flex-1 flex items-center justify-center px-4">
                  <div className="w-[12%] aspect-square rounded-full bg-gradient-to-br from-[#2B241E] to-[#0F0C0A] border-2 border-[#B89352] shadow-inner flex items-center justify-center">
                    <div className="w-[60%] aspect-square rounded-full border border-[#D4AF37]/60 bg-[#1A1410] flex items-center justify-center">
                      <div className="w-[30%] aspect-square rounded-full bg-[#E6C567]" />
                    </div>
                  </div>

                  <div className="relative w-[50%] h-[90%] overflow-hidden flex justify-center items-center mx-2">
                    <div className="w-full h-full rounded-full bg-gradient-to-b from-[#090706] to-[#1F1915] border-2 border-[#7A6244] shadow-[inset_0_8px_16px_rgba(0,0,0,0.95)] flex justify-center pt-2 relative">
                      {TYPEBAR_ANGLES.map((angle) => (
                        <div
                          key={angle}
                          style={{ transform: `rotate(${angle}deg)` }}
                          className="absolute bottom-2 w-[2px] h-[65%] origin-bottom bg-gradient-to-t from-[#4A423B] via-[#9E9284] to-[#E6DCCB] opacity-75"
                        />
                      ))}

                      <AnimatePresence>
                        {activeKey && (
                          <motion.div
                            key={activeKey + seededRandom()}
                            initial={{ y: 24, scaleY: 0.5, opacity: 0.4 }}
                            animate={{ y: -2, scaleY: 1.25, opacity: 1 }}
                            exit={{ y: 24, opacity: 0 }}
                            transition={{ duration: 0.055 }}
                            className="absolute bottom-2 z-20 w-2 h-[65%] bg-gradient-to-t from-[#8C7B68] via-[#E8DEC8] to-[#FFFFFF] rounded-t-sm shadow-[0_0_10px_rgba(255,245,220,0.8)]"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="w-[12%] aspect-square rounded-full bg-gradient-to-br from-[#2B241E] to-[#0F0C0A] border-2 border-[#B89352] shadow-inner flex items-center justify-center">
                    <div className="w-[60%] aspect-square rounded-full border border-[#D4AF37]/60 bg-[#1A1410] flex items-center justify-center">
                      <div className="w-[30%] aspect-square rounded-full bg-[#E6C567]" />
                    </div>
                  </div>
                </div>

                {/* 黃銅品牌銘牌 */}
                <div className="flex justify-center my-1">
                  <div className="px-4 py-0.5 rounded-sm bg-gradient-to-b from-[#2A2118] to-[#140F0B] border border-[#C5A059] shadow-[0_2px_6px_rgba(0,0,0,0.8)] flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-[#D4AF37]" />
                    <span
                      className={`text-[17px] md:text-[25px] font-semibold tracking-[0.3em] uppercase text-[#EBD08A] ${playfairItalic.className}`}
                    >
                      Lord • 2025
                    </span>
                    <span className="w-1 h-1 rounded-full bg-[#D4AF37]" />
                  </div>
                </div>

                {/* 古董玻璃鑲銅環圓形機械鍵盤（@container 驅動等比縮放，完美置中） */}
                <div className="@container relative w-full  flex-2  p-[3%] rounded-xl bg-[#0D0A08]/80 border border-[#4A3B2C] shadow-[inset_0_4px_12px_rgba(0,0,0,0.95)] space-y-[1.8%] shrink-0 flex flex-col items-center">
                  {KEYBOARD_ROWS.map((row, rowIndex) => (
                    <div
                      key={rowIndex}
                      className="flex justify-center items-center gap-[1.8%] w-full"
                    >
                      {row.map((keyChar) => {
                        const isPressed = activeKey === keyChar;
                        return (
                          <div
                            key={keyChar}
                            className="relative w-[7.6%] flex flex-col items-center"
                          >
                            <div className="w-[18%] aspect-[1/1.4] bg-linear-to-r from-[#5C5044] via-[#B8A894] to-[#4A4036] -mb-[12%]" />
                            <motion.div
                              animate={{
                                y: isPressed ? 5 : 0,
                                scale: isPressed ? 0.88 : 1,
                              }}
                              transition={{ duration: 0.06 }}
                              className={`relative w-full aspect-square rounded-full flex items-center justify-center text-[2.6cqw] font-bold transition-colors ${
                                isPressed
                                  ? "bg-[#F5E6C4] text-[#1A130D] ring-2 ring-[#FFF3C4] shadow-[0_0_12px_#E6C567]"
                                  : "bg-linear-to-b from-[#26201B] to-[#120E0B] text-[#F2E6D0] ring-[1.5px] ring-[#C5A059] shadow-[0_2px_0_#050403,inset_0_1px_2px_rgba(255,255,255,0.35)]"
                              }`}
                            >
                              <span className="absolute top-[8%] inset-x-[15%] h-[28%] rounded-full bg-linear-to-b from-white/25 to-transparent pointer-events-none" />
                              <span className="relative z-10 leading-none">
                                {keyChar}
                              </span>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  ))}

                  <div className="flex justify-center pt-[1.5%] w-full">
                    <motion.div
                      animate={{
                        y: activeKey === "SPACE" ? 5 : 0,
                        scaleY: activeKey === "SPACE" ? 0.88 : 1,
                      }}
                      transition={{ duration: 0.06 }}
                      className={`w-[48%] aspect-9/1 rounded-full border transition-colors ${
                        activeKey === "SPACE"
                          ? "bg-[#F5E6C4] border-[#FFF3C4] shadow-[0_0_12px_#E6C567]"
                          : "bg-linear-to-b from-[#29221C] via-[#17130F] to-[#0D0A08] border-[#B89352] shadow-[0_3px_0_#050403]"
                      }`}
                    />
                  </div>
                </div>

                {/* 單次點擊啟動遮罩 */}
                {stage === INVITATION_STATUS.IDLE && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-40 rounded-t-[52px] rounded-b-4xl bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2.5 -translate-y-3 sm:-translate-y-5 group-hover:bg-black/35 transition"
                  >
                    <span className="relative flex h-11 w-11 items-center justify-center">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-65" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-[#F6EFEA] shadow" />
                    </span>
                    <span className="px-5 py-2 rounded-full bg-[#140F0B]/95 text-[#F2E6D0] text-[20px] md:text-[30px] font-medium tracking-widest border border-[#C5A059] shadow-2xl">
                      點擊打字機開啟情書
                    </span>
                  </motion.div>
                )}
              </div>

              {/* 機身底部遮罩：完美遮蔽打字機下方露出的信紙底邊 */}
              {/* 1. 整個畫面的上方暖褐聚光背景（對應紅框區域） */}
              <div
                className="fixed inset-0 pointer-events-none -z-20"
                style={{
                  background:
                    "radial-gradient(ellipse 75% 65% at 50% 42%, #2B1E14 0%, #1C130C 45%, #0E0906 80%, #090604 100%)",
                }}
              />

              {/* 2. 你原本的 top-[85%] 下方桌面過渡層（與上方無縫融合並壓暗底部） */}
              <div
                className="absolute top-[85%] left-[-100vw] right-[-100vw] h-[120vh] pointer-events-none -z-10"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(19, 13, 9, 0.4) 0%, #0B0705 18%, #070403 100%)",
                }}
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
