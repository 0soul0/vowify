'use client';

import React from 'react';

interface VintagePaperSectionProps {
  children: React.ReactNode;
  className?: string;
  /** 年份戳記浮水印，如 "1924" 或 "民國 XIII" */
  yearStamp?: string;
  /** 是否顯示紙邊磨損效果 */
  showEdgeWear?: boolean;
  /** 是否顯示頂部撕紙分隔線 */
  showTornTop?: boolean;
  /** 是否顯示底部撕紙分隔線 */
  showTornBottom?: boolean;
}

/** 統一的宣紙復古背景 wrapper，用於所有落地頁 module */
export function VintagePaperSection({
  children,
  className = '',
  yearStamp,
  showEdgeWear = true,
  showTornTop = false,
  showTornBottom = false,
}: VintagePaperSectionProps) {
  return (
    <section
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        backgroundColor: 'var(--paper-bg)',
        backgroundImage: `
          radial-gradient(ellipse at 20% 15%, rgba(254, 248, 232, 0.72) 0%, transparent 55%),
          radial-gradient(ellipse at 80% 85%, rgba(190, 168, 130, 0.45) 0%, transparent 50%),
          url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65 0.75' numOctaves='4' seed='8' stitchTiles='stitch'/%3E%3CfeDiffuseLighting lighting-color='%23FDF8EE' surfaceScale='0.8'%3E%3CfeDistantLight azimuth='45' elevation='70'/%3E%3C/feDiffuseLighting%3E%3CfeColorMatrix type='matrix' values='1 0 0 0 0 0 0.95 0 0 0 0 0 0.85 0 0 0 0 0 0.22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23p)' opacity='1'/%3E%3C/svg%3E")
        `,
        backgroundSize: 'auto, auto, 300px 300px',
        backgroundBlendMode: 'normal, normal, multiply',
      }}
    >
      {/* 頂部撕紙邊緣 */}
      {showTornTop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-6 z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 24' preserveAspectRatio='none'%3E%3Cpath d='M0,0 C50,20 100,5 150,18 C200,30 250,8 300,15 C350,22 400,4 450,16 C500,28 550,6 600,12 C650,18 700,2 750,14 C800,26 850,8 900,17 C950,26 1000,5 1050,13 C1100,21 1150,7 1200,0 L1200,24 L0,24 Z' fill='%23F0E6CF'/%3E%3C/svg%3E")`,
            backgroundSize: '100% 100%',
          }}
        />
      )}

      {/* 四周紙邊陳舊暈染 */}
      {showEdgeWear && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            boxShadow: 'inset 0 0 60px rgba(96, 68, 32, 0.22), inset 0 0 120px rgba(60, 40, 18, 0.10)',
          }}
        />
      )}

      {/* 年份浮水印 */}
      {yearStamp && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-6 z-10 select-none"
          style={{
            fontFamily: '"Courier Prime", "Courier New", Georgia, serif',
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'rgba(107, 86, 65, 0.07)',
            lineHeight: 1,
          }}
        >
          {yearStamp}
        </div>
      )}

      {/* 墨漬裝飾斑點（左上） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 z-10 w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: 'rgba(44, 31, 20, 0.08)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-7 z-10 w-1 h-1 rounded-full"
        style={{ backgroundColor: 'rgba(44, 31, 20, 0.05)' }}
      />

      {/* 底部撕紙邊緣 */}
      {showTornBottom && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-6 z-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 24' preserveAspectRatio='none'%3E%3Cpath d='M0,24 C50,4 100,19 150,6 C200,-6 250,16 300,9 C350,2 400,20 450,8 C500,-4 550,18 600,12 C650,6 700,22 750,10 C800,-2 850,16 900,7 C950,-2 1000,19 1050,11 C1100,3 1150,17 1200,24 L1200,0 L0,0 Z' fill='%23F0E6CF'/%3E%3C/svg%3E")`,
            backgroundSize: '100% 100%',
          }}
        />
      )}

      {/* 內容 */}
      <div className="relative z-20">
        {children}
      </div>
    </section>
  );
}

export default VintagePaperSection;
