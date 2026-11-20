'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';

export interface PolaroidPhoto {
  id: string;
  src: string;
  alt: string;
  /** 相對木板容器的水平位置 (%) */
  leftPct: number;
  /** 相對木板容器的垂直位置 (%) */
  topPct: number;
  /** 相對木板容器的寬度 (%) */
  widthPct: number;
  /** 相片自然傾斜角度 (deg) */
  tiltDeg: number;
}

interface VintageGalleryMagnifierProps {
  title?: string;
  photos?: PolaroidPhoto[];
  woodImageUrl?: string;
  magnifierImageUrl?: string;
  magnification?: number;
  /** 基準尺寸（以基準容器寬度 750px 計算） */
  lensSize?: number;
  minLensSize?: number;
  maxLensSize?: number;
  /** 鏡片內徑相對於 lensSize 的比例 */
  glassRatio?: number;
  /** 鏡片中心相對於游標原點的垂直微調 (px) */
  lensOffsetY?: number;
}

const DEFAULT_PHOTOS: PolaroidPhoto[] = [
  {
    id: 'p1',
    src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 1',
    leftPct: 5.8,
    topPct: 11.5,
    widthPct: 21.8,
    tiltDeg: -1.8,
  },
  {
    id: 'p2',
    src: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 2',
    leftPct: 28.4,
    topPct: 11,
    widthPct: 21.8,
    tiltDeg: 1.5,
  },
  {
    id: 'p3',
    src: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 3',
    leftPct: 48.2,
    topPct: 11.8,
    widthPct: 21.8,
    tiltDeg: -2.6,
  },
  {
    id: 'p4',
    src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 4',
    leftPct: 69.8,
    topPct: 11.2,
    widthPct: 21.8,
    tiltDeg: 2.2,
  },
  {
    id: 'p5',
    src: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 5',
    leftPct: 7.2,
    topPct: 56.5,
    widthPct: 21.8,
    tiltDeg: -3.2,
  },
  {
    id: 'p6',
    src: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 6',
    leftPct: 31.2,
    topPct: 60.2,
    widthPct: 21.8,
    tiltDeg: 3.6,
  },
  {
    id: 'p7',
    src: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&q=80&w=900',
    alt: 'Couple memory 7',
    leftPct: 66.5,
    topPct: 59.2,
    widthPct: 21.8,
    tiltDeg: -1.4,
  },
];

interface GalleryBoardContentProps {
  photos: PolaroidPhoto[];
  woodImageUrl: string;
}

/** 獨立的木板畫廊內容：底層與鏡片內皆共用同一份結構 */
function GalleryBoardContent({ photos, woodImageUrl }: GalleryBoardContentProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#24170C]">
      <img
        src={woodImageUrl}
        alt="Aged vintage wooden board"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 62%, rgba(10, 7, 4, 0.42) 100%)',
        }}
      />

      {/* 四角黃銅鉚釘 */}
      {[
        'top-3 left-3 sm:top-4 sm:left-4',
        'top-3 right-3 sm:top-4 sm:right-4',
        'bottom-3 left-3 sm:bottom-4 sm:left-4',
        'bottom-3 right-3 sm:bottom-4 sm:right-4',
      ].map((pos, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} w-3 h-3 sm:w-4 sm:h-4 rounded-full z-20`}
          style={{
            background:
              'radial-gradient(circle at 32% 28%, #E2C686 0%, #9E7B3D 58%, #4F3814 100%)',
            boxShadow:
              '1px 2px 4px rgba(0,0,0,0.72), inset 0 1px 1px rgba(255,244,210,0.55)',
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
                'radial-gradient(circle at 32% 28%, #ECD294 0%, #A88342 60%, #543D16 100%)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.58)',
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
                  'radial-gradient(circle at 50% 50%, transparent 60%, rgba(24, 19, 14, 0.25) 100%)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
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
const BASE_LENS_SIZE = 204;

export default function VintageGalleryMagnifier({
  photos = DEFAULT_PHOTOS,
  woodImageUrl = '/images/wood-board.png',
  magnifierImageUrl = '/images/magnifier.png',
  magnification = 2.1,
  lensSize = BASE_LENS_SIZE,
  minLensSize = 112,
  maxLensSize = 240,
  glassRatio = 0.798,
  lensOffsetY = 0,
}: VintageGalleryMagnifierProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const [responsiveLensSize, setResponsiveLensSize] = useState<number>(lensSize);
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
    if (!board || typeof ResizeObserver === 'undefined') return;

    const updateSize = () => {
      const width = board.getBoundingClientRect().width;
      if (width <= 0) return;
      const scaleRatio = width / BASE_BOARD_WIDTH;
      const nextSize = Math.min(
        maxLensSize,
        Math.max(minLensSize, lensSize * scaleRatio)
      );
      setResponsiveLensSize(nextSize);
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(board);
    return () => observer.disconnect();
  }, [lensSize, minLensSize, maxLensSize]);

  const scaleFactor = responsiveLensSize / lensSize;
  const glassDiameter = responsiveLensSize * glassRatio;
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
    [glassRadius]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    // 觸控或滑鼠按下時鎖定 pointer，避免手機滑動被中斷
    if (e.pointerType === 'touch') {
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
      e.pointerType === 'touch' &&
      activePointerIdRef.current !== null &&
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    updateLens(e.clientX, e.clientY);
  };

  const endPointerInteraction = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') {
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
    if (e.type === 'pointerleave') {
      setLens((prev) => ({ ...prev, active: false, insideBoard: false }));
    }
  };

  return (
    <section
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointerInteraction}
      onPointerCancel={endPointerInteraction}
      onPointerLeave={endPointerInteraction}
      className="relative min-h-screen w-full overflow-hidden bg-[#161412] flex flex-col items-center justify-center px-4 py-6 sm:px-8 sm:py-10 select-none touch-none"
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 45%, rgba(42, 37, 31, 0.72) 0%, rgba(18, 16, 14, 0.98) 100%)
        `,
      }}
    >

      {/* 中央拼貼木板畫廊區塊 */}
      <div
        ref={boardRef}
        className="relative w-full max-w-187.5 aspect-[1.24/1] rounded-[3px] shadow-[0_28px_70px_rgba(0,0,0,0.85)] border border-[#2C1E12] overflow-hidden"
      >
        <GalleryBoardContent photos={photos} woodImageUrl={woodImageUrl} />
      </div>

      {/* 跟隨游標／手指的復古放大鏡 */}
      {lens.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50"
          style={{
            left: `${lens.x}px`,
            top: `${lens.y + lensOffsetY * scaleFactor}px`,
            width: '0px',
            height: '0px',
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
              transform: 'translate(-50%, -50%)',
            }}
          >
            {lens.insideBoard && lens.boardWidth > 0 && lens.boardHeight > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  left: `${glassRadius - lens.xInBoard * magnification}px`,
                  top: `${glassRadius - lens.yInBoard * magnification}px`,
                  width: `${lens.boardWidth * magnification}px`,
                  height: `${lens.boardHeight * magnification}px`,
                  transformOrigin: 'top left',
                }}
              >
                <div
                  style={{
                    width: `${lens.boardWidth}px`,
                    height: `${lens.boardHeight}px`,
                    transform: `scale(${magnification})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <GalleryBoardContent photos={photos} woodImageUrl={woodImageUrl} />
                </div>
              </div>
            ) : null}

            {/* 半透明玻璃反光 */}
            <div
              className="pointer-events-none z-30 absolute inset-0 rounded-full"
              style={{
                background: lens.insideBoard
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.16) 100%)'
                  : 'transparent',
              }}
            />
          </div>

          {/* 復古放大鏡 PNG 本體 */}
          <img
            src={magnifierImageUrl}
            alt="Vintage magnifying glass"
            draggable={false}
            className="pointer-events-none relative z-10 max-w-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
            style={{
              width: `${responsiveLensSize}px`,
              height: `${responsiveLensSize * 1.78}px`,
              objectFit: 'fill',
              transform: `translate(-50%, -${responsiveLensSize * 0.41}px)`,
            }}
          />
        </div>
      )}
    </section>
  );
}