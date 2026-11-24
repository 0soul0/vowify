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

const TYPEBAR_ANGLES = [-42, -35, -28, -21, -14, -7, 0, 7, 14, 21, 28, 35, 42];

type windowSize = {
  width: number;
  height: number;
};

export default function TypewriterInvitation({
  invitationConfig,
  heroConfig,
  children,
}: InvitationPros & { children?: React.ReactNode }) {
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

  const messageTextSize = heroConfig.invitationMessageTextSize || 18;
  // 精確對齊手機版文字排版寬度（18px 字級時每行剛好 16 字，維持 3 行對稱排版）
  const charsPerLine = Math.max(8, Math.floor(290 / messageTextSize));

  const segments = useMemo(() => {
    if (!heroConfig.invitationMessage) return [];
    const regex = new RegExp(`.{1,${charsPerLine}}`, "g");
    return heroConfig.invitationMessage.match(regex) ?? [];
  }, [heroConfig.invitationMessage, charsPerLine]);

  const INVITATION_TYPING_LINES: [string, string | number][] = [
    [
      `${heroConfig.displayCouple} `,
      heroConfig.displayCoupleTextSize.toString(),
    ],
    ...segments.map(
      (seg) =>
        [seg, heroConfig.invitationMessageTextSize.toString()] as [
          string,
          string | number,
        ],
    ),
  ];

  const handleStart = () => {
    if (stage !== INVITATION_STATUS.IDLE) return;
    if (!muted) {
      soundEngine.init();
      soundEngine.playKeystroke();
    }
    setTypedLines([["", String(INVITATION_TYPING_LINES[0]?.[1] ?? 14)]]);
    setStage(INVITATION_STATUS.START);
  };

  const handleResize = () => {
    if (window.innerHeight > 0) {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
  };

  useEffect(() => {
    // 元件掛載時立即執行一次，取得初始寬高
    handleResize();

    // 監聽視窗尺寸變化
    window.addEventListener("resize", handleResize);

    // 元件卸載時移除監聽，避免記憶體洩漏
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 打字時序控制
  useEffect(() => {
    if (stage !== INVITATION_STATUS.START) return;

    let lineIdx = 0;
    let charIdx = 0;

    const typeNextChar = () => {
      if (lineIdx >= INVITATION_TYPING_LINES.length) {
        setActiveKey(null);
        setTimeout(() => {
          if (!muted) soundEngine.playCarriageReturn();
          setStage(INVITATION_STATUS.TRANSITIONING);
        }, 250);
        return;
      }

      const currentLine = INVITATION_TYPING_LINES[lineIdx];

      if (charIdx < currentLine[0].length) {
        const char = currentLine[0][charIdx];
        const upperChar = char.toUpperCase();

        setActiveKey(/[A-Z]/.test(upperChar) ? upperChar : "SPACE");
        setCarriageOffset((prev) => Math.max(prev - 2.4, -34));

        if (!muted && char !== " ") {
          soundEngine.playKeystroke();
        }

        setTypedLines((prev) => {
          const updated = prev.map((item) => [...item]);
          if (!updated[lineIdx]) {
            updated[lineIdx] = ["", String(currentLine[1])];
          }
          updated[lineIdx][0] = currentLine[0].slice(0, charIdx + 1);
          updated[lineIdx][1] = String(currentLine[1]);
          return updated;
        });

        charIdx++;
        const delay = 45 + seededRandom() * 35;
        timerRef.current = setTimeout(typeNextChar, delay);
      } else {
        setActiveKey(null);
        if (!muted) soundEngine.playCarriageReturn();
        setCarriageOffset(0);

        lineIdx++;
        charIdx = 0;

        if (lineIdx < INVITATION_TYPING_LINES.length) {
          setTypedLines((prev) => {
            const updated = prev.map((item) => [...item]);
            if (!updated[lineIdx]) {
              updated[lineIdx] = [
                "",
                String(INVITATION_TYPING_LINES[lineIdx][1]),
              ];
            }
            return updated;
          });
          timerRef.current = setTimeout(typeNextChar, 260);
        } else {
          timerRef.current = setTimeout(typeNextChar, 120);
        }
      }
    };

    timerRef.current = setTimeout(typeNextChar, 200);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [stage, muted]);

  const typedHeroConfig = useMemo<HeroConfig | undefined>(() => {
    if (stage === INVITATION_STATUS.IDLE) return undefined;

    const [displayCoupleLine, ...messageLines] = typedLines;
    const displayCouple = displayCoupleLine?.[0] ?? "";
    const invitationMessage = messageLines
      .map((line) => line?.[0] ?? "")
      .join("\n");

    return {
      ...heroConfig,
      displayCouple,
      invitationMessage,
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
        isPreview: boolean;
      }>(child)
    ) {
      return React.cloneElement(child, {
        heroConfig: typedHeroConfig,
        isPreview: true,
      });
    }
    return child;
  });

  const totalLineVh = typedLines.reduce((sum, line) => {
    const rawFontSize = Number(line?.[1]);
    const fontSize =
      Number.isFinite(rawFontSize) && rawFontSize > 0 ? rawFontSize : 14;
    const perLineVh = fontSize * (3 / 14);
    return sum + perLineVh;
  }, 0);

  const activeY = `calc(22vh - ${totalLineVh.toFixed(2)}vh)`;

  return (
    <div className="relative w-full min-h-screen overflow-x-hidden overflow-y-auto bg-[#120D09] text-[#2C221A] select-none font-serif flex items-center justify-center">
      {/* 細膩手工棉紙纖維濾鏡 */}
      <svg className="hidden" width="0" height="0">
        <defs>
          <filter
            id="luxury-cotton-paper"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.45 0.55"
              numOctaves="5"
              seed="12"
              result="cotton"
            />
            <feDiffuseLighting
              in="cotton"
              lightingColor="#FFFDF7"
              surfaceScale="1.05"
              result="paperLight"
            >
              <feDistantLight azimuth="50" elevation="65" />
            </feDiffuseLighting>
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 0.96 0 0 0
                      0 0 0.89 0 0
                      0 0 0 0.34 0"
            />
          </filter>
        </defs>
      </svg>

      {/* 靜音控制按鈕 */}
      <button
        onClick={() => setMuted(!muted)}
        aria-label="Toggle Sound"
        className="fixed top-5 right-5 z-50 p-2.5 rounded-full bg-black/40 backdrop-blur-md text-[#E8DCC8] border border-[#8C7254]/40 hover:bg-black/60 transition"
      >
        {muted ? (
          <VolumeX className="w-5 h-5" />
        ) : (
          <Volume2 className="w-5 h-5" />
        )}
      </button>

      {/* 暖調書房背景 */}
      {stage !== INVITATION_STATUS.COMPLETED && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #3D2B1D 0%, #1F150E 55%, #0B0705 100%)",
          }}
        />
      )}

      {/* 3D 透視景深舞台容器 */}
      <div
        // style={{ perspective: "0px" }}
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
          style={{ transformOrigin: "50% 40%" }}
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
              width: `${windowSize.height * 0.7}px`,
              y: "calc(20vh)",
            }}
            animate={
              stage === INVITATION_STATUS.COMPLETED ||
              stage === INVITATION_STATUS.TRANSITIONING
                ? {
                    height: "100vh",
                    width: "100vw",
                    y: 0,
                  }
                : {
                    height: `${windowSize.height * 0.8}px`,
                    width: `${windowSize.height * 0.7}px`,
                    //  y: "15vh",
                    y: activeY,
                  }
            }
            transition={{
              duration: 1.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformOrigin: "50% 40%",
              // backgroundColor: "var(--paper-bg)",
              // backgroundImage: `
              //   radial-gradient(circle at 50% 35%, rgba(254, 250, 240, 0.85) 0%, rgba(217, 201, 168, 0.85) 60%, rgba(190, 168, 130, 0.95) 100%),
              //   url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65 0.75' numOctaves='4' seed='8' stitchTiles='stitch'/%3E%3CfeDiffuseLighting lighting-color='%23FDF8EE' surfaceScale='0.8'%3E%3CfeDistantLight azimuth='45' elevation='70'/%3E%3C/feDiffuseLighting%3E%3CfeColorMatrix type='matrix' values='1 0 0 0 0 0 0.95 0 0 0 0 0 0.85 0 0 0 0 0 0.22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23p)' opacity='1'/%3E%3C/svg%3E")
              // `,
              backgroundSize: "auto, 300px 300px",
              backgroundBlendMode: "normal, multiply",
            }}
            className="relative flex flex-col items-center overflow-hidden transform-gpu shadow-2xl justify-center text-center rounded-sm"
          >
            {/* 棉紙纖維微粒層 */}
            {stage !== INVITATION_STATUS.TRANSITIONING && (
              <div
                style={{ filter: "url(#luxury-cotton-paper)" }}
                className="absolute inset-0 w-full h-full opacity-80 mix-blend-multiply pointer-events-none"
              />
            )}
            {/* 信紙文字（排版與字體完全對齊 VintageWeddingFrame 古典信箋） */}
            <div className="relative z-10 w-full h-dvh overflow-hidden flex flex-col justify-start items-center">
              <div className="w-full flex flex-col items-center text-center origin-top ">
                {enhancedChildren}
              </div>
            </div>
          </motion.div>

          {/* ================= 2. 打字機本體 (滑架與機身無縫貼合且各佔一半高度) ================= */}
          {stage !== INVITATION_STATUS.COMPLETED && (
            <motion.div
              initial={{
                height: `${windowSize.height * 0.7 * 1.2 * 0.75}px`,
                width: `${windowSize.height * 0.7 * 1.2}px`,
                bottom: 0,
                y: "calc(20vh)",
              }}
              onClick={handleStart}
              animate={
                stage === INVITATION_STATUS.TRANSITIONING
                  ? {
                      height: `${windowSize.height * 0.7 * 1.2 * 0.75 * 1.25}px`,
                      width: `${windowSize.height * 0.7 * 1.2 * 1.25}px`,
                      bottom: 0,
                      y: "calc(100vh)",
                      opacity: 0,
                    }
                  : {
                      height: `${windowSize.height * 0.7 * 1.2 * 0.75}px`,
                      width: `${windowSize.height * 0.7 * 1.2}px`,
                      bottom: 0,
                      y: "calc(20vh)",
                      opacity: 1,
                    }
              }
              transition={{ duration: 3, ease: [0.22, 1, 0.36, 1] }}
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
                <div className="w-[4%] h-[75%] rounded-l-md bg-gradient-to-b from-[#4A433D] via-[#1C1815] to-[#0D0B09] border border-[#7D6B58] shadow-lg flex flex-col justify-evenly py-0.5 shrink-0">
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                </div>
                <div className="w-[1.5%] h-[55%] bg-gradient-to-b from-[#D9C7A3] to-[#8C7355] shrink-0" />

                {/* 中央金屬滾筒主體 */}
                <div className="relative w-[90%] h-[80%] rounded-sm bg-gradient-to-b from-[#3B3632] via-[#181513] to-[#080706] border-y border-[#5C5044] shadow-[0_8px_16px_rgba(0,0,0,0.85)] flex items-center justify-center">
                  <div className="absolute top-1 inset-x-1 h-[1px] bg-white/20" />
                  <div className="relative w-[94%] h-[40%] rounded-full bg-gradient-to-b from-[#F5E6C4] via-[#C5A059] to-[#7A5C29] shadow-[0_3px_5px_rgba(0,0,0,0.8)] flex items-center justify-between px-4">
                    <div className="w-[8%] h-[75%] rounded-sm bg-[#1A1715] border border-[#D4AF37] shadow" />
                    <div className="flex-1 mx-2 h-[2px] opacity-60 bg-[repeating-linear-gradient(90deg,#2C221A_0px,#2C221A_1px,transparent_1px,transparent_6px)]" />
                    <div className="w-[8%] h-[75%] rounded-sm bg-[#1A1715] border border-[#D4AF37] shadow" />
                  </div>
                </div>

                <div className="w-[1.5%] h-[55%] bg-gradient-to-b from-[#D9C7A3] to-[#8C7355] shrink-0" />

                {/* 右側轉軸與把手 */}
                <div className="relative w-[4%] h-[75%] rounded-r-md bg-gradient-to-b from-[#4A433D] via-[#1C1815] to-[#0D0B09] border border-[#7D6B58] shadow-lg flex flex-col justify-evenly py-0.5 shrink-0">
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                  <div className="w-full h-[1px] bg-[#8C7A66]/60" />
                  <div className="absolute -top-3 -right-2 w-8 h-2.5 rounded-full bg-gradient-to-r from-[#C5A059] via-[#F7E7CE] to-[#B08942] border border-[#FFF5D6]/50 shadow-md -rotate-12" />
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
                    <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-[#EBD08A]">
                      Underwood • 1926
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
                            <div className="w-[18%] aspect-[1/1.4] bg-gradient-to-r from-[#5C5044] via-[#B8A894] to-[#4A4036] -mb-[12%]" />
                            <motion.div
                              animate={{
                                y: isPressed ? 3 : 0,
                                scale: isPressed ? 0.93 : 1,
                              }}
                              transition={{ duration: 0.05 }}
                              className={`relative w-full aspect-square rounded-full flex items-center justify-center text-[2.6cqw] font-bold transition-all ${
                                isPressed
                                  ? "bg-[#F5E6C4] text-[#1A130D] ring-2 ring-[#FFF3C4] shadow-[0_0_12px_#E6C567]"
                                  : "bg-gradient-to-b from-[#26201B] to-[#120E0B] text-[#F2E6D0] ring-[1.5px] ring-[#C5A059] shadow-[0_2px_0_#050403,inset_0_1px_2px_rgba(255,255,255,0.35)]"
                              }`}
                            >
                              <span className="absolute top-[8%] inset-x-[15%] h-[28%] rounded-full bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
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
                      animate={{ y: activeKey === "SPACE" ? 3 : 0 }}
                      className="w-[48%] aspect-[9/1] rounded-full bg-gradient-to-b from-[#29221C] via-[#17130F] to-[#0D0A08] border border-[#B89352] shadow-[0_3px_0_#050403]"
                    />
                  </div>
                </div>

                {/* 單次點擊啟動遮罩 */}
                {stage === INVITATION_STATUS.IDLE && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-40 rounded-t-[52px] rounded-b-[32px] bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2.5 -translate-y-3 sm:-translate-y-5 group-hover:bg-black/35 transition"
                  >
                    <span className="relative flex h-11 w-11 items-center justify-center">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-65" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-[#F6EFEA] shadow" />
                    </span>
                    <span className="px-5 py-2 rounded-full bg-[#140F0B]/95 text-[#F2E6D0] text-sm sm:text-base font-medium tracking-widest border border-[#C5A059] shadow-2xl">
                      點擊打字機開啟情書
                    </span>
                  </motion.div>
                )}
              </div>

              {/* 機身底部遮罩：完美遮蔽打字機下方露出的信紙底邊 */}
              <div
                className="absolute top-[85%] -left-[100vw] -right-[100vw] h-[120vh] pointer-events-none -z-10"
                style={{
                  background:
                    "linear-gradient(to bottom, #130D09 0%, #0B0705 25%, #0B0705 100%)",
                }}
              />
            </motion.div>

          )}
        </motion.div>
      </div>
    </div>
  );
}
