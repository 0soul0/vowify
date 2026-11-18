// components/TypewriterInvitation.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  ChevronDown,
  Calendar,
  MapPin,
} from "lucide-react";
import { soundEngine } from "./typewriterAudio";
import { seededRandom } from "three/src/math/MathUtils.js";

const INVITATION_TYPING_LINES = ["OFFI", "AL", "&", "CH"];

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

export default function TypewriterInvitation() {
  const [stage, setStage] = useState<AnimationStage>("IDLE");
  const [muted, setMuted] = useState(false);
  const [typedLines, setTypedLines] = useState<string[]>([""]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [carriageOffset, setCarriageOffset] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [windowSize, setWindowSize] = useState<windowSize>({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const handleStart = () => {
    if (stage !== "IDLE") return;
    if (!muted) {
      soundEngine.init();
      soundEngine.playKeystroke();
    }
    setStage("START");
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
    if (stage !== "START") return;

    let lineIdx = 0;
    let charIdx = 0;

    const typeNextChar = () => {
      if (lineIdx >= INVITATION_TYPING_LINES.length) {
        setActiveKey(null);
        setTimeout(() => {
          if (!muted) soundEngine.playCarriageReturn();
          setStage("TRANSITIONING");
        }, 250);
        return;
      }

      const currentLine = INVITATION_TYPING_LINES[lineIdx];

      if (charIdx < currentLine.length) {
        const char = currentLine[charIdx];
        const upperChar = char.toUpperCase();

        setActiveKey(/[A-Z]/.test(upperChar) ? upperChar : "SPACE");
        setCarriageOffset((prev) => Math.max(prev - 2.4, -34));

        if (!muted && char !== " ") {
          soundEngine.playKeystroke();
        }

        setTypedLines((prev) => {
          const updated = [...prev];
          updated[lineIdx] = currentLine.slice(0, charIdx + 1);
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
          setTypedLines((prev) => [...prev, ""]);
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

  // 展開動畫結束後切換為 LANDING
  useEffect(() => {
    if (stage === "TRANSITIONING") {
      const timer = setTimeout(() => {
        setStage("COMPLETED");
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  const getLineStyle = (index: number) => {
    switch (index) {
      case 0:
        return "text-[8px] sm:text-[10px] tracking-[0.25em] sm:tracking-[0.28em] uppercase text-[#6B5641] mb-2 sm:mb-3";
      case 1:
      case 3:
        return "text-base sm:text-3xl font-light tracking-[0.16em] sm:tracking-[0.22em] text-[#292018]";
      case 2:
        return "text-[11px] sm:text-sm italic text-[#7A5B3E] my-0.5 sm:my-1";
      default:
        return "";
    }
  };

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
      {stage !== "COMPLETED" && (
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
            stage === "COMPLETED" || stage === "TRANSITIONING"
              ? {
                  scale: 1,
                }
              : {
                  scale: 0.7,
                }
          }
          transition={{
            duration: 3,
            // times: [0, 0.5, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: "50% 40%" }}
          className={`flex flex-col items-center transform-gpu ${
            stage === "COMPLETED"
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
              stage === "COMPLETED" || stage === "TRANSITIONING"
                ? {
                    height: "100vh",
                    width: "100vw",
                    y: 0,
                  }
                : {
                    height: `${windowSize.height * 0.8}px`,
                    width: `${windowSize.height * 0.7}px`,
                    //  y: "15vh",
                    y: `calc(22vh - ${typedLines.length * 3}vh)`,
                  }
            }
            transition={{
              duration: 3,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformOrigin: "50% 40%",
              backgroundColor: "#E8DEC8",
              backgroundImage: `
                radial-gradient(circle at 50% 30%, rgba(254, 250, 240, 0.65) 0%, rgba(214, 198, 170, 0.35) 100%),
                linear-gradient(90deg, rgba(96, 70, 44, 0.18) 0%, transparent 10%, transparent 90%, rgba(96, 70, 44, 0.18) 100%),
                linear-gradient(180deg, #F1E9D7 0%, #E5D9C1 60%, #D5C3A3 100%)
              `,
            }}
            //   stage === "COMPLETED"
            // ? "fixed inset-0 w-screen h-screen justify-start rounded-none"
            // : "sm:w-[60vw] justify-center px-6 sm:px-12 text-center rounded-sm"
            className={`relative flex flex-col items-center overflow-hidden transform-gpu shadow-2xl 
              ${"justify-center text-center rounded-sm"}`}
          >
            {/* 棉紙纖維微粒層 */}
            {stage !== "TRANSITIONING" && (
              <div
                style={{ filter: "url(#luxury-cotton-paper)" }}
                className="absolute inset-0 w-full h-full opacity-80 mix-blend-multiply pointer-events-none"
              />
            )}

            {/* 信紙文字 / 落地頁內容 */}
            <div className="relative z-10 w-full h-full flex flex-col ">
              {true ? (
                <div className="w-full flex flex-col items-center justify-center text-center font-serif">
                  {typedLines.map((line, i) => (
                    <p
                      key={i}
                      className={`min-h-[18px] sm:min-h-[26px] ${getLineStyle(i)}`}
                    >
                      {line}
                      {stage === "START" && i === typedLines.length - 1 && (
                        <span className="inline-block w-[2px] h-4 sm:h-6 ml-1 bg-[#523F2E] animate-pulse align-middle" />
                      )}
                    </p>
                  ))}
                </div>
              ) : (
                /* 最終正式喜帖落地頁 */
                <main className="w-full max-w-lg min-h-screen px-6 py-16 flex flex-col items-center justify-between text-center font-serif">
                  <div className="space-y-3 mt-4">
                    <p className="text-xs tracking-[0.4em] uppercase text-[#6B5641]">
                      Official Wedding Invitation
                    </p>
                    <div className="w-12 h-[1px] bg-[#A69076] mx-auto" />
                  </div>

                  <div className="my-10 space-y-5">
                    <h1 className="text-4xl sm:text-5xl font-light tracking-[0.22em] text-[#292018]">
                      ALEXANDER
                    </h1>
                    <div className="flex items-center justify-center gap-3 text-[#7A5B3E]">
                      <span className="w-10 h-[1px] bg-[#B5A189]" />
                      <span className="text-lg italic">&</span>
                      <span className="w-10 h-[1px] bg-[#B5A189]" />
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-light tracking-[0.22em] text-[#292018]">
                      CHARLOTTE
                    </h1>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="w-full p-6 rounded-2xl bg-[#DFD2BA]/75 backdrop-blur-[2px] border border-[#C2B093] space-y-4 shadow-[inset_0_1px_0_rgba(255,252,245,0.6),0_8px_24px_rgba(74,52,32,0.08)]"
                  >
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-[0.25em] text-[#6B5641]">
                        Save The Date
                      </p>
                      <p className="text-2xl font-medium tracking-widest text-[#292018]">
                        2026 . 11 . 28
                      </p>
                      <p className="text-sm text-[#544436]">
                        Saturday at 17:30 PM
                      </p>
                    </div>

                    <div className="w-full h-[1px] bg-[#C2B093]" />

                    <div className="flex flex-col items-center gap-1.5 text-sm text-[#382D24]">
                      <div className="flex items-center gap-1.5 font-medium">
                        <MapPin className="w-4 h-4 text-[#7A5B3E]" />
                        <span>The Grand Rosewood Pavilion</span>
                      </div>
                      <p className="text-xs text-[#614F3F]">
                        No. 88, Songshan Cultural Blvd, Taipei
                      </p>
                    </div>

                    <div className="pt-2 flex justify-center">
                      <button className="px-6 py-2.5 rounded-full bg-[#2C221A] text-[#EFE7D6] text-xs tracking-widest uppercase hover:bg-[#46372B] transition flex items-center gap-2 shadow-md">
                        <Calendar className="w-3.5 h-3.5" />
                        RSVP 出席回覆
                      </button>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, y: [0, 6, 0] }}
                    transition={{
                      opacity: { duration: 0.6, delay: 0.2 },
                      y: { repeat: Infinity, duration: 2 },
                    }}
                    className="mt-10 flex flex-col items-center gap-1 text-[#6B5641]"
                  >
                    <span className="text-[11px] tracking-[0.2em] uppercase">
                      Scroll for Details
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </main>
              )}
            </div>
          </motion.div>

          {/* ================= 2. 打字機本體 (滑架與機身無縫貼合且各佔一半高度) ================= */}
          {stage !== "COMPLETED" && (
            <motion.div
              initial={{
                height: `${windowSize.height * 0.7 * 1.2 * 0.75}px`,
                width: `${windowSize.height * 0.7 * 1.2}px`,
                bottom: 0,
                y: "calc(20vh)",
              }}
              onClick={handleStart}
              animate={
                stage === "TRANSITIONING"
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
                stage === "IDLE"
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
                {stage === "IDLE" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 rounded-t-[52px] rounded-b-[32px] bg-black/45 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2 group-hover:bg-black/25 transition"
                  >
                    <span className="relative flex h-11 w-11 items-center justify-center">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-65" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-[#F6EFEA] shadow" />
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-[#140F0B]/90 text-[#F2E6D0] text-xs tracking-widest border border-[#C5A059] shadow-xl">
                      點擊打字機開啟情書
                    </span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
