"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { GalleryConfig, GalleryProps, Photo } from "../gallery.type";

interface VintageGalleryMagnifierProps {
  galleryConfig: GalleryConfig & { lensSize?: number };
}

interface LensState {
  active: boolean;
  x: number;
  y: number;
  xInBoard: number;
  yInBoard: number;
  boardWidth: number;
  boardHeight: number;
  insideBoard: boolean;
}

const BASE_BOARD_WIDTH = 750; // 對應 max-w-187.5 (750px)
const BASE_LENS_SIZE = 320;
const MAGNIFICATION = 2.1;
// const MIN_LENS_SIZE = 112;
// const MAX_LENS_SIZE = 240;
const GLASS_RATIO = 0.798;
const LENS_OFFSET_Y = 0;
// const WOOD_IMAGE_URL = "/images/wood-board.png";
const MAGNIFIER_IMAGE_URL = "/images/magnifier.png";

/** 獨立的木板畫廊內容：底層與鏡片內皆共用同一份結構 */
function GalleryBoardContent({ galleryConfig }: GalleryProps) {
  const { photos } = galleryConfig;
  return (
    <div className="relative w-full h-full overflow-hidden bg-transparent">
      {/* <img
        src={WOOD_IMAGE_URL}
        alt="Aged vintage wooden board"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
      /> */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 62%, rgba(10, 7, 4, 0.42) 100%)",
        }}
      />

      {/* 四角黃銅鉚釘 */}
      {[
        "top-3 left-3 sm:top-4 sm:left-4",
        "top-3 right-3 sm:top-4 sm:right-4",
        "bottom-3 left-3 sm:bottom-4 sm:left-4",
        "bottom-3 right-3 sm:bottom-4 sm:right-4",
      ].map((pos, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} w-3 h-3 sm:w-4 sm:h-4 rounded-full z-20`}
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #E2C686 0%, #9E7B3D 58%, #4F3814 100%)",
            boxShadow:
              "1px 2px 4px rgba(0,0,0,0.72), inset 0 1px 1px rgba(255,244,210,0.55)",
          }}
        />
      ))}

      {/* 拍立得相片群（舊灰底框） */}
      {photos.map((photo) => (
        <div
          key={photo.id}
          style={{
            left: `${photo.leftPct}%`,
            top: `${photo.topPct}%`,
            width: `${photo.widthPct}%`,
            transform: `rotate(${photo.tiltDeg}deg)`,
          }}
          className="absolute aspect-0.75/1 bg-[#D6D0C4] p-1 pb-8 shadow-[0_7px_16px_rgba(0,0,0,0.48)] border border-[#BEB7A9]/85 z-10"
        >
          {/* 頂端金色小圖釘 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 sm:-top-2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full z-20"
            style={{
              background:
                "radial-gradient(circle at 32% 28%, #ECD294 0%, #A88342 60%, #543D16 100%)",
              boxShadow: "0 2px 4px rgba(0,0,0,0.58)",
            }}
          />

          {/* 照片影像框 */}
          <div className="relative w-full h-full overflow-hidden bg-[#2A2520]">
            <img
              src={photo.src}
              alt={photo.alt}
              draggable={false}
              className="w-full h-full object-cover grayscale contrast-[1.06] brightness-[0.95]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, transparent 60%, rgba(24, 19, 14, 0.25) 100%)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function VintageMagnifierGallery({
  galleryConfig,
}: VintageGalleryMagnifierProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const lensSize = galleryConfig.lensSize ?? BASE_LENS_SIZE;

  const [responsiveLensSize, setResponsiveLensSize] =
    useState<number>(lensSize);
  const [lens, setLens] = useState<LensState>({
    active: false,
    x: 0,
    y: 0,
    xInBoard: 0,
    yInBoard: 0,
    boardWidth: 0,
    boardHeight: 0,
    insideBoard: false,
  });

  // 隨容器寬度等比縮放放大鏡尺寸
  useEffect(() => {
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === "undefined") return;

    const updateSize = () => {
      const width = board.getBoundingClientRect().width;
      if (width <= 0) return;
      const scaleRatio = width / BASE_BOARD_WIDTH;
      const nextSize = lensSize * scaleRatio;
      setResponsiveLensSize(nextSize);
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(board);
    return () => observer.disconnect();
  }, [lensSize]);

  const scaleFactor = responsiveLensSize / lensSize;
  const glassDiameter = responsiveLensSize * GLASS_RATIO;
  const glassRadius = glassDiameter / 2;

  // 原先以 lensSize = 204 為基準微調的鏡片中心偏移量，隨縮放等比調整
  const glassOffsetX = -11.5 * scaleFactor;
  const glassOffsetY = 22 * scaleFactor;

  const updateLens = useCallback(
    (clientX: number, clientY: number) => {
      const section = sectionRef.current;
      const board = boardRef.current;
      if (!section || !board) return;

      const sectionRect = section.getBoundingClientRect();
      const boardRect = board.getBoundingClientRect();

      const x = clientX - sectionRect.left;
      const y = clientY - sectionRect.top;

      const xInBoard = clientX - boardRect.left;
      const yInBoard = clientY - boardRect.top;

      const insideBoard =
        xInBoard >= -glassRadius &&
        xInBoard <= boardRect.width + glassRadius &&
        yInBoard >= -glassRadius &&
        yInBoard <= boardRect.height + glassRadius;

      setLens({
        active: true,
        x,
        y,
        xInBoard,
        yInBoard,
        boardWidth: boardRect.width,
        boardHeight: boardRect.height,
        insideBoard,
      });
    },
    [glassRadius],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    // 觸控或滑鼠按下時鎖定 pointer，避免手機滑動被中斷
    if (e.pointerType === "touch") {
      activePointerIdRef.current = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // 忽略部分瀏覽器在不支援 capture 時的例外
      }
    }
    updateLens(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    // 若正在觸控拖曳，只追蹤同一根手指
    if (
      e.pointerType === "touch" &&
      activePointerIdRef.current !== null &&
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    updateLens(e.clientX, e.clientY);
  };

  const endPointerInteraction = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") {
      if (
        activePointerIdRef.current !== null &&
        e.pointerId !== activePointerIdRef.current
      ) {
        return;
      }
      activePointerIdRef.current = null;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // 忽略例外
      }
      setLens((prev) => ({ ...prev, active: false, insideBoard: false }));
      return;
    }

    // 滑鼠離開區塊時隱藏
    if (e.type === "pointerleave") {
      setLens((prev) => ({ ...prev, active: false, insideBoard: false }));
    }
  };
    // <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5"></section>
  return (
    <section
      className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointerInteraction}
      onPointerCancel={endPointerInteraction}
      onPointerLeave={endPointerInteraction}
    >
      {/* 中央拼貼木板畫廊區塊 */}
      {/* <figure className="relative mx-auto w-full rotate-[-0.6deg] bg-[#EAE2D3] p-3 pb-6 sm:p-4 sm:pb-9 text-[#241D17] shadow-[0_22px_45px_rgba(0,0,0,0.85),0_4px_10px_rgba(0,0,0,0.5)] transition-all duration-300 group-hover:rotate-0 group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-[#C4933B]"></figure> */}
      <div
        ref={boardRef}
        className="relative w-full aspect-[1.24/1] rounded-[3px] overflow-hidden  shadow-[inset_0_1px_2px_rgba(255,248,232,0.85),0_4px_12px_rgba(0,0,0,0.35)] "
      >
        <GalleryBoardContent galleryConfig={galleryConfig} />
      </div>

      {/* 跟隨游標／手指的復古放大鏡 */}
      {lens.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50"
          style={{
            left: `${lens.x}px`,
            top: `${lens.y + LENS_OFFSET_Y * scaleFactor}px`,
            width: "0px",
            height: "0px",
          }}
        >
          {/* 圓形放大鏡片遮罩層 */}
          <div
            className="absolute rounded-full overflow-hidden z-20"
            style={{
              left: `${glassOffsetX}px`,
              top: `${glassOffsetY}px`,
              width: `${glassDiameter}px`,
              height: `${glassDiameter}px`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {lens.insideBoard && lens.boardWidth > 0 && lens.boardHeight > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: `${glassRadius - lens.xInBoard * MAGNIFICATION}px`,
                  top: `${glassRadius - lens.yInBoard * MAGNIFICATION}px`,
                  width: `${lens.boardWidth * MAGNIFICATION}px`,
                  height: `${lens.boardHeight * MAGNIFICATION}px`,
                  transformOrigin: "top left",
                }}
              >
                <div
                  style={{
                    width: `${lens.boardWidth}px`,
                    height: `${lens.boardHeight}px`,
                    transform: `scale(${MAGNIFICATION})`,
                    transformOrigin: "top left",
                  }}
                >
                  <GalleryBoardContent galleryConfig={galleryConfig} />
                </div>
              </div>
            ) : null}

            {/* 半透明玻璃反光 */}
            <div
              className="pointer-events-none z-30 absolute inset-0 rounded-full"
              style={{
                background: lens.insideBoard
                  ? "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.16) 100%)"
                  : "transparent",
              }}
            />
          </div>

          {/* 復古放大鏡 PNG 本體 */}
          <img
            src={MAGNIFIER_IMAGE_URL}
            alt="Vintage magnifying glass"
            draggable={false}
            className="pointer-events-none relative z-10 max-w-none"
            style={{
              width: `${responsiveLensSize}px`,
              height: `${responsiveLensSize * 1.78}px`,
              objectFit: "fill",
              transform: `translate(-49%, -${responsiveLensSize * 0.428}px)`,
            }}
          />
        </div>
      )}
    </section>
  );
}
