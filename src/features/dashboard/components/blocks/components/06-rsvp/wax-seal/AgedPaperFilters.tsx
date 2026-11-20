import React from 'react';

export const AgedPaperFilters: React.FC = () => {
  return (
    <svg className="sr-only" aria-hidden="true">
      <defs>
        {/* 1. 手工裁切與歲月微毛邊濾鏡 */}
        <filter id="aged-deckled-edge" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="5"
            seed="14"
            result="edgeNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="edgeNoise"
            scale="6.5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* 2. 老舊紙漿纖維與岁月斑點紋理 */}
        <filter id="vintage-grain-specks" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            seed="42"
            result="fiber"
          />
          <feColorMatrix
            type="matrix"
            values="
              0.35 0.25 0.1  0  0.18
              0.25 0.20 0.08 0  0.14
              0.12 0.10 0.05 0  0.08
              0    0    0    0.35 0
            "
            in="fiber"
            result="coloredFiber"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="0.08"
            numOctaves="2"
            seed="99"
            result="foxingNoise"
          />
          <feComponentTransfer in="foxingNoise" result="foxingSpots">
            <feFuncA type="discrete" tableValues="0 0 0 0 0 0.12 0.22" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="coloredFiber" />
            <feMergeNode in="foxingSpots" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
};