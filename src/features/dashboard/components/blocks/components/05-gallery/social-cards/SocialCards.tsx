"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import "../gallery.css";

export interface CardItem {
  imgUrl: string;
  alt?: string;
  linkUrl?: string;
}

interface SocialCardsProps {
  cards: CardItem[];
}

const MAX_VISIBLE = 7;
const HALF = 3;

const FAN_POSITIONS = [
  { rot: -21, scale: 0.7756, x: -30, y: 4.3, zIndex: 1 },
  { rot: -14, scale: 0.8498, x: -22, y: 1.0, zIndex: 2 },
  { rot: -7, scale: 0.9346, x: -11, y: -2.3, zIndex: 3 },
  { rot: 0, scale: 1.0, x: 0, y: -3.0, zIndex: 10 },
  { rot: 7, scale: 0.9346, x: 11, y: -2.3, zIndex: 3 },
  { rot: 14, scale: 0.8498, x: 22, y: 1.0, zIndex: 2 },
  { rot: 21, scale: 0.7756, x: 30, y: 4.3, zIndex: 1 },
];

function getResponsiveMultiplier(width: number) {
  if (width < 480) return 0.28;
  if (width < 640) return 0.38;
  if (width < 768) return 0.5;
  if (width < 1024) return 0.75;
  return 1.0;
}

/**
 * Returns a multiplier (0..1] that scales y-offsets and entry animation
 * distances when the viewport is too short for the ideal layout height.
 */
function getHeightMultiplier(width: number) {
  // Ideal layout heights (in px at 16px root) matching the CSS breakpoints
  let idealPx: number;
  if (width < 480)
    idealPx = 22 * 16; // 352px
  else if (width < 640)
    idealPx = 26 * 16; // 416px
  else if (width < 768)
    idealPx = 28 * 16; // 448px
  else if (width < 1024)
    idealPx = 34 * 16; // 544px
  else idealPx = 38 * 16; // 608px

  const available = window.innerHeight * 0.7; // 70vh budget
  if (available >= idealPx) return 1;
  return available / idealPx;
}

function getSlotConfig(totalCards: number, slot: number) {
  if (totalCards >= MAX_VISIBLE) return FAN_POSITIONS[slot];
  const center = totalCards >> 1;
  const distance = totalCards > 1 ? (slot - center) / center : 0;
  const absDistance = Math.abs(distance);
  return {
    rot: distance * 21,
    scale: 1.0 - 0.2244 * absDistance * absDistance,
    x: distance * 22,
    y: absDistance * absDistance * 4.3,
    zIndex: 10 - Math.abs(slot - center),
  };
}

const ARROW_CLASSES =
  "relative flex items-center justify-center rounded-full border-[1.5px] border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 backdrop-blur-[16px] text-black/40 dark:text-white/55 cursor-pointer shrink-0 z-30 outline-none shadow-[0_4px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:border-black/25 dark:hover:border-white/25 hover:text-black/70 dark:hover:text-white/80 active:opacity-70 transition-colors duration-300 before:content-[''] before:absolute before:inset-[3px] before:rounded-full before:border before:border-black/[0.04] dark:before:border-white/[0.04] before:pointer-events-none";

export default function SocialCards({ cards }: SocialCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerPinAnchorRef = useRef<HTMLDivElement>(null);
  const centerPinRef = useRef<HTMLSpanElement>(null);
  const centerPinShadowRef = useRef<HTMLSpanElement>(null);
  const isAnimating = useRef(false);
  const hasEntered = useRef(false);
  const directionRef = useRef<"left" | "right" | null>(null);
  const prevVisible = useRef<Set<number>>(new Set());

  const [selectedCard, setSelectedCard] = useState<{
    card: CardItem;
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!selectedCard) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCard(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCard]);

  const totalCards = cards.length;
  const needsPagination = totalCards > MAX_VISIBLE;
  const canSwitch = totalCards > 1;
  const [centerIndex, setCenterIndex] = useState(
    needsPagination ? HALF : totalCards >> 1,
  );

  const getVisibleMap = useCallback(
    (center: number) => {
      const map = new Map<number, number>();
      const visibleCount = needsPagination ? MAX_VISIBLE : totalCards;
      const centerSlot = needsPagination ? HALF : totalCards >> 1;

      for (let slot = 0; slot < visibleCount; slot++) {
        map.set(
          (((center + slot - centerSlot) % totalCards) + totalCards) %
            totalCards,
          slot,
        );
      }
      return map;
    },
    [totalCards, needsPagination],
  );

  const cycle = useCallback(
    (direction: "left" | "right") => {
      if (isAnimating.current || !canSwitch) return;
      isAnimating.current = true;
      directionRef.current = direction;
      setCenterIndex((prev) =>
        direction === "right"
          ? (prev + 1) % totalCards
          : (prev - 1 + totalCards) % totalCards,
      );
    },
    [totalCards, canSwitch],
  );

  const goTo = useCallback(
    (targetIndex: number) => {
      if (isAnimating.current || !canSwitch || targetIndex === centerIndex) {
        return;
      }
      isAnimating.current = true;
      const forwardDist = (targetIndex - centerIndex + totalCards) % totalCards;
      const backwardDist =
        (centerIndex - targetIndex + totalCards) % totalCards;
      directionRef.current = forwardDist <= backwardDist ? "right" : "left";
      setCenterIndex(targetIndex);
    },
    [canSwitch, centerIndex, totalCards],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !totalCards) return;

    const cardElements = Array.from(
      container.querySelectorAll<HTMLElement>(".fan-card"),
    );
    if (!cardElements.length) return;

    const visibleMap = getVisibleMap(centerIndex);
    const previouslyVisible = prevVisible.current;
    const direction = directionRef.current;
    const isFirstMount = !hasEntered.current;
    const multiplier = getResponsiveMultiplier(window.innerWidth);
    const hMult = getHeightMultiplier(window.innerWidth);
    const slotCount = needsPagination ? MAX_VISIBLE : totalCards;
    const config = (slot: number) => getSlotConfig(slotCount, slot);

    if (isFirstMount) isAnimating.current = true;

    const pinAnchor = centerPinAnchorRef.current;
    const pinEl = centerPinRef.current;
    const pinShadowEl = centerPinShadowRef.current;
    const centerSlotIndex = needsPagination ? HALF : totalCards >> 1;
    const centerBaseY = config(centerSlotIndex).y * hMult * 16;

    if (pinAnchor) {
      gsap.set(pinAnchor, { y: centerBaseY, force3D: true });
    }

    if (isFirstMount) {
      if (pinEl) {
        gsap.set(pinEl, {
          y: -22,
          scale: 1.12,
          opacity: 0,
          rotation: -6,
          force3D: true,
        });
      }
      if (pinShadowEl) {
        gsap.set(pinShadowEl, { scale: 0.45, opacity: 0, force3D: true });
      }
    } else {
      // 切換圖片時，正中間圖釘先向上拔起
      if (pinEl) {
        gsap.to(pinEl, {
          y: -18,
          scale: 1.14,
          rotation: -6,
          opacity: 1,
          duration: 0.16,
          ease: "power2.out",
          overwrite: "auto",
          force3D: true,
        });
      }
      if (pinShadowEl) {
        gsap.to(pinShadowEl, {
          scale: 0.5,
          x: 3,
          y: 3,
          opacity: 0.25,
          duration: 0.16,
          ease: "power2.out",
          overwrite: "auto",
          force3D: true,
        });
      }
    }

    let completedCount = 0;
    const visibleCount = visibleMap.size;
    const onCardDone = () => {
      if (++completedCount >= visibleCount) {
        isAnimating.current = false;
        if (isFirstMount) hasEntered.current = true;

        // 等圖片定位完成後，正中間圖釘再向下釘住並貼實紙面
        if (pinEl) {
          gsap.to(pinEl, {
            y: 0,
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.24,
            ease: "back.out(1.8)",
            overwrite: "auto",
            force3D: true,
          });
        }
        if (pinShadowEl) {
          gsap.to(pinShadowEl, {
            scale: 1,
            x: 0,
            y: 0,
            opacity: 0.75,
            duration: 0.24,
            ease: "back.out(1.8)",
            overwrite: "auto",
            force3D: true,
          });
        }
      }
    };

    cardElements.forEach((card, cardIndex) => {
      const slot = visibleMap.get(cardIndex);
      const wasVisible = previouslyVisible.has(cardIndex);

      if (slot !== undefined) {
        const { x, y, rot, scale, zIndex } = config(slot);
        const target = {
          x: x * multiplier * 16,
          y: y * hMult * 16,
          rotation: rot,
          scale,
          opacity: 1,
          zIndex,
          force3D: true,
          overwrite: "auto" as const,
        };

        if (isFirstMount) {
          gsap.set(card, {
            x: 0,
            y: 12 * hMult * 16,
            rotation: 0,
            scale: 0.5,
            opacity: 0,
            force3D: true,
          });
          gsap.to(card, {
            ...target,
            duration: 1.2,
            ease: "elastic.out(1.05,.78)",
            delay: 0.2 + slot * 0.06,
            onComplete: onCardDone,
          });
        } else if (!wasVisible) {
          const enterX = (direction === "right" ? 40 : -40) * 16;
          gsap.set(card, {
            x: enterX,
            y: y * hMult * 16,
            rotation: direction === "right" ? 30 : -30,
            scale: 0.5,
            opacity: 0,
            force3D: true,
          });
          gsap.to(card, {
            ...target,
            duration: 0.45,
            ease: "power2.out",
            onComplete: onCardDone,
          });
        } else {
          gsap.to(card, {
            ...target,
            duration: 0.42,
            ease: "power2.out",
            onComplete: onCardDone,
          });
        }
      } else if (wasVisible) {
        const exitX = (direction === "right" ? -40 : 40) * 16;
        gsap.to(card, {
          x: exitX,
          opacity: 0,
          scale: 0.5,
          rotation: direction === "right" ? -30 : 30,
          duration: 0.35,
          ease: "power2.in",
          zIndex: 0,
          force3D: true,
          overwrite: "auto",
        });
      } else if (isFirstMount) {
        gsap.set(card, {
          opacity: 0,
          scale: 0.3,
          x: 0,
          y: 0,
          zIndex: 0,
          force3D: true,
        });
      }
    });

    prevVisible.current = new Set(visibleMap.keys());

    // Hover interactions
    const visibleEntries: { el: HTMLElement; slot: number }[] = [];
    cardElements.forEach((el, i) => {
      const slot = visibleMap.get(i);
      if (slot !== undefined) visibleEntries.push({ el, slot });
    });
    visibleEntries.sort((a, b) => a.slot - b.slot);

    let activeSlot: number | null = null;
    let leaveTimer: NodeJS.Timeout | null = null;
    const centerSlot = visibleEntries.length >> 1;

    const updateHoverLayout = (hoveredSlot: number | null) => {
      const mult = getResponsiveMultiplier(window.innerWidth);
      const hM = getHeightMultiplier(window.innerWidth);

      visibleEntries.forEach(({ el, slot }) => {
        const base = config(slot);
        let targetX = base.x * mult;
        let targetY = base.y * hM;
        let targetRot = base.rot;
        let targetScale = base.scale;
        let delay = 0;

        if (hoveredSlot !== null) {
          const distance = Math.abs(slot - hoveredSlot);
          delay = distance * 0.02;

          if (slot === hoveredSlot) {
            targetY -= 2.5 * hM;
            targetScale *= 1.08;
          } else {
            const normalized =
              centerSlot > 0 ? (slot - centerSlot) / centerSlot : 0;
            const pushStrength =
              8 *
              (1 - Math.abs(normalized)) *
              (1 + 0.2 * Math.max(0, 3 - distance));

            if (slot < hoveredSlot) {
              targetX -= pushStrength * mult;
              targetRot -= 3 / (distance + 1);
            } else {
              targetX += pushStrength * mult;
              targetRot += 3 / (distance + 1);
            }

            if (slot === visibleEntries.length - 1 && hoveredSlot < centerSlot)
              targetY -= 1 * hM;
            if (slot === 0 && hoveredSlot > centerSlot) targetY -= 1 * hM;
          }
        } else {
          delay = Math.abs(slot - centerSlot) * 0.02;
        }

        gsap.to(el, {
          x: `${targetX}rem`,
          y: `${targetY}rem`,
          rotation: targetRot,
          scale: targetScale,
          duration: 0.5,
          delay,
          ease: "elastic.out(1,.75)",
          overwrite: "auto",
        });
        gsap.set(el, { zIndex: base.zIndex });
      });
    };

    const enterHandlers = visibleEntries.map(({ el, slot }) => {
      const handler = () => {
        if (isAnimating.current) return;
        if (leaveTimer) {
          clearTimeout(leaveTimer);
          leaveTimer = null;
        }
        if (activeSlot !== slot) {
          activeSlot = slot;
          updateHoverLayout(slot);
        }
      };
      el.addEventListener("mouseenter", handler);
      return { el, handler };
    });

    const onMouseLeave = () => {
      if (isAnimating.current) return;
      if (leaveTimer) clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        activeSlot = null;
        updateHoverLayout(null);
      }, 50);
    };
    container.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => {
      if (!isAnimating.current) updateHoverLayout(activeSlot);
    };
    window.addEventListener("resize", onResize);

    return () => {
      enterHandlers.forEach(({ el, handler }) =>
        el.removeEventListener("mouseenter", handler),
      );
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      if (leaveTimer) clearTimeout(leaveTimer);
    };
  }, [centerIndex, totalCards, getVisibleMap, needsPagination]);

  if (!totalCards) return null;

  const chevron = (direction: "left" | "right") => (
    <svg
      className="relative z-[2] w-4 h-4 md:w-5 md:h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline
        points={direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"}
      />
    </svg>
  );

  return (
    <section className="flex flex-col items-center w-full py-4 lg:py-8 pb-4 relative z-20">
      <div className="flex items-center justify-center w-full max-w-360">
        <div
          ref={containerRef}
          className="fan-layout flex relative justify-center items-center w-full max-w-7xl"
        >
          {cards.map((card, index) => {
            const image = (
              <div className="relative w-full h-full overflow-hidden rounded-[inherit]">
                {/* 貼合拍立得白紙內緣的輕量立體陰影（不使用 drop-shadow 避免切換卡頓） */}
                <div className="pointer-events-none absolute z-0 shadow-[0_10px_20px_rgba(0,0,0,0.22)]" />
                {/* 拍立得相框窗口內的婚紗照片 */}
                <div className="absolute top-[6%] left-[6%] right-[6%] bottom-[19%] overflow-hidden z-10 bg-[#1a1714]">
                  {/* <img
                    src={card.imgUrl}
                    loading="eager"
                    decoding="async"
                    alt={card.alt || `Card ${index}`}
                    className="w-full h-full"
                  /> */}

                  <img
                    src={card.imgUrl}
                    loading="eager"
                    decoding="async"
                    alt={card.alt || `Card ${index}`}
                    onError={() => console.warn("圖片載入失敗:", card.imgUrl)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCard({ card, index });
                    }}
                    className="w-full h-full object-cover cursor-zoom-in"
                  />
                </div>
                {/* 拍立得相紙外框 */}
                <img
                  src="/images/photo-polaroid.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-fill z-20"
                />
              </div>
            );
            return (
              <div key={index} className="fan-card">
                {image}
              </div>
            );
          })}

          {/* 唯一正中間卡片頂端圖釘 */}
          <div
            ref={centerPinAnchorRef}
            aria-hidden="true"
            style={{
              transform: "translateY(100px)",
            }}
            // h-62 sm:h-74 lg:h-196
            className="pointer-events-none absolute z-40 h-62 md:h-110 lg:h-150 flex justify-center"
          >
            {/* 釘孔陰影（緊貼圖釘針尖扎入點，不飄浮） */}
            <span
              ref={centerPinShadowRef}
              className="pointer-events-none absolute top-3.5 md:top-4 left-1/2 -translate-x-1/2 flex items-center justify-center"
            >
              <span className="w-5 h-2 rounded-full bg-black/55 blur-[1px]" />
              <span className="absolute w-1.5 h-1 rounded-full bg-[#241608]" />
            </span>
            {/* 精緻復古黃銅圖釘 SVG（壓低位置使針尖實實在在扎入釘孔） */}
            <span
              ref={centerPinRef}
              className="pointer-events-none absolute -top-5 md:-top-6 left-1/2 -translate-x-1/2 drop-shadow-[0_2px_3px_rgba(0,0,0,0.38)]"
            >
              <svg
                className="w-8 h-11 md:w-9 md:h-12 overflow-visible"
                viewBox="0 0 48 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* 釘頭古銅金放射漸層 */}
                  <radialGradient
                    id="vintage-pin-head"
                    cx="36%"
                    cy="28%"
                    r="72%"
                  >
                    <stop offset="0%" stopColor="#FFF5D6" />
                    <stop offset="28%" stopColor="#E6C37A" />
                    <stop offset="68%" stopColor="#A67C3D" />
                    <stop offset="100%" stopColor="#5C3E18" />
                  </radialGradient>
                  {/* 內盤雕刻凹槽漸層 */}
                  <radialGradient
                    id="vintage-pin-inlay"
                    cx="40%"
                    cy="35%"
                    r="65%"
                  >
                    <stop offset="0%" stopColor="#F5DC9C" />
                    <stop offset="55%" stopColor="#B88E4A" />
                    <stop offset="100%" stopColor="#6E4C1E" />
                  </radialGradient>
                  {/* 握柄立體金屬漸層 */}
                  <linearGradient
                    id="vintage-pin-neck"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#5A3D17" />
                    <stop offset="25%" stopColor="#D7B26A" />
                    <stop offset="45%" stopColor="#FFF0C2" />
                    <stop offset="72%" stopColor="#9E7333" />
                    <stop offset="100%" stopColor="#4A3010" />
                  </linearGradient>
                  {/* 底盤立體漸層 */}
                  <linearGradient
                    id="vintage-pin-base"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#4F3412" />
                    <stop offset="22%" stopColor="#CFA75C" />
                    <stop offset="44%" stopColor="#FCE9B5" />
                    <stop offset="78%" stopColor="#8F6529" />
                    <stop offset="100%" stopColor="#3E270C" />
                  </linearGradient>
                  {/* 鋼鐵針尖漸層 */}
                  <linearGradient
                    id="vintage-pin-needle"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#55524E" />
                    <stop offset="40%" stopColor="#EAE6DF" />
                    <stop offset="75%" stopColor="#8E8982" />
                    <stop offset="100%" stopColor="#3B3834" />
                  </linearGradient>
                </defs>

                {/* 鋼鐵針尖 */}
                <path
                  d="M22.2 42 L25.8 42 L24.4 58.5 C24.2 59.5 23.8 59.5 23.6 58.5 Z"
                  fill="url(#vintage-pin-needle)"
                />
                {/* 針尖與底盤交接暗部 */}
                <ellipse
                  cx="24"
                  cy="42"
                  rx="2.6"
                  ry="0.9"
                  fill="#2C1C09"
                  opacity="0.7"
                />

                {/* 下底盤（貼近紙面的寬邊緣） */}
                <ellipse
                  cx="24"
                  cy="40.5"
                  rx="11.5"
                  ry="4"
                  fill="#422B0F"
                  stroke="#321F09"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx="24"
                  cy="38.5"
                  rx="11.5"
                  ry="3.8"
                  fill="url(#vintage-pin-base)"
                  stroke="#6D4B1D"
                  strokeWidth="0.7"
                />
                {/* 底盤邊緣細高光 */}
                <path
                  d="M14.5 38.2 C18 39.8 30 39.8 33.5 38.2"
                  stroke="#FFF3CE"
                  strokeWidth="0.6"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />

                {/* 束腰握柄 */}
                <path
                  d="M17.8 23.5 C19.4 28.5 19.6 33.5 18 37.8 C20.8 39.2 27.2 39.2 30 37.8 C28.4 33.5 28.6 28.5 30.2 23.5 Z"
                  fill="url(#vintage-pin-neck)"
                  stroke="#5E3F16"
                  strokeWidth="0.75"
                />

                {/* 頂部寬圓帽底緣 */}
                <ellipse
                  cx="24"
                  cy="20.5"
                  rx="16.5"
                  ry="8.2"
                  fill="#4F3412"
                  stroke="#362209"
                  strokeWidth="0.9"
                />
                {/* 頂部寬圓帽主體 */}
                <ellipse
                  cx="24"
                  cy="17.8"
                  rx="16.5"
                  ry="8.2"
                  fill="url(#vintage-pin-head)"
                  stroke="#704D1E"
                  strokeWidth="0.9"
                />

                {/* 復古同心刻紋外圈 */}
                <ellipse
                  cx="24"
                  cy="17.5"
                  rx="13.2"
                  ry="6.1"
                  fill="none"
                  stroke="#6B481B"
                  strokeWidth="0.75"
                  strokeDasharray="1.8 1.5"
                  opacity="0.75"
                />
                {/* 內盤浮雕凹槽 */}
                <ellipse
                  cx="24"
                  cy="17.3"
                  rx="10.2"
                  ry="4.5"
                  fill="url(#vintage-pin-inlay)"
                  stroke="#FCE7B2"
                  strokeWidth="0.55"
                  strokeOpacity="0.6"
                />

                {/* 中央古典四芒星徽章刻紋 */}
                <path
                  d="M24 14.3 L25.1 16.5 L28.2 17.3 L25.1 18.1 L24 20.3 L22.9 18.1 L19.8 17.3 L22.9 16.5 Z"
                  fill="#5A3C15"
                  opacity="0.68"
                />
                <circle
                  cx="24"
                  cy="17.3"
                  r="0.9"
                  fill="#FFF3CF"
                  opacity="0.85"
                />

                {/* 頂蓋左上角柔和鏡面高光 */}
                <path
                  d="M12.5 14.2 C15.2 11.4 20.8 10.6 25.5 11.2"
                  stroke="#FFFDF4"
                  strokeWidth="1.2"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {canSwitch && (
        <div className="flex items-center justify-center gap-4 mt-4 md:mt-6 z-30">
          <button
            type="button"
            className={`${ARROW_CLASSES} w-10 h-10 md:w-12 md:h-12`}
            onClick={() => cycle("left")}
            aria-label="Previous"
          >
            {chevron("left")}
          </button>
          <div className="flex items-center gap-2">
            {cards.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`切換至第 ${i + 1} 張圖片`}
                className={`w-2 h-2 rounded-full cursor-pointer transition-all duration-300 ${
                  i === centerIndex
                    ? "bg-black/70 dark:bg-white/80 scale-[1.3]"
                    : "bg-black/15 dark:bg-white/15 hover:bg-black/35 dark:hover:bg-white/35"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            className={`${ARROW_CLASSES} w-10 h-10 md:w-12 md:h-12`}
            onClick={() => cycle("right")}
            aria-label="Next"
          >
            {chevron("right")}
          </button>
        </div>
      )}

      {/* 點擊圖片後的放大檢視燈箱 */}
      {selectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            selectedCard.card.alt ||
            `放大檢視第 ${selectedCard.index + 1} 張圖片`
          }
          onClick={() => setSelectedCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center cursor-default"
          >
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              aria-label="關閉放大圖片"
              className="self-end mb-2 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[13px] md:text-[18px] transition cursor-pointer"
            >
              ✕ 關閉
            </button>
            <img
              src={selectedCard.card.imgUrl}
              alt={selectedCard.card.alt || `Card ${selectedCard.index}`}
              className="max-w-full max-h-[80vh] w-auto h-auto object-contain rounded-lg shadow-2xl"
            />
            {/* {selectedCard.card.alt && (
              <p className="mt-3 text-sm text-white/90 text-center">
                {selectedCard.card.alt}
              </p>
            )} */}
          </div>
        </div>
      )}

    </section>
  );
}
