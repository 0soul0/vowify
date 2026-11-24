import React from 'react';

interface PaperDividerProps {
  /** 裝飾文字，如 "✦" 或 "·" */
  symbol?: string;
  className?: string;
}

/** module 之間的裝飾分隔線，模擬墨線與印章風格 */
export function PaperDivider({ symbol = '✦', className = '' }: PaperDividerProps) {
  return (
    <div
      className={`relative flex items-center justify-center py-2 overflow-hidden ${className}`}
      style={{ backgroundColor: 'var(--paper-bg)' }}
      aria-hidden="true"
    >
      <div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px"
        style={{ backgroundColor: 'var(--paper-gold)', opacity: 0.35 }}
      />
      <span
        className="relative z-10 px-4 text-xs"
        style={{
          color: 'var(--paper-gold)',
          backgroundColor: 'var(--paper-bg)',
          fontFamily: '"Courier Prime", Georgia, serif',
          letterSpacing: '0.4em',
        }}
      >
        {symbol}
      </span>
    </div>
  );
}
