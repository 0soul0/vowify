"use client";

import React from "react";
import type { IntroVariant } from "./wedding-types";

interface IntroVariantPickerProps {
  value: IntroVariant;
  onChange: (value: IntroVariant) => void;
}

const OPTIONS: {
  value: IntroVariant;
  title: string;
  desc: string;
  preview: React.ReactNode;
}[] = [
  {
    value: "envelope",
    title: "信封拆封",
    desc: "經典封蠟・實體喜帖感",
    preview: (
      <div className="relative w-14 h-10 rounded border border-amber-800/40 bg-[#FAF7F2] overflow-hidden shadow-xs">
        <div
          className="absolute inset-x-0 top-0 h-5 bg-[#D8C7B8]"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#8C6D53] border border-white/80" />
      </div>
    ),
  },
  {
    value: "curtain",
    title: "雙開幕布",
    desc: "左右拉開・宴會廳儀式感",
    preview: (
      <div className="relative w-14 h-10 rounded border border-neutral-300 bg-white overflow-hidden flex shadow-xs">
        <div className="w-1/2 h-full bg-[#8C6D53] border-r border-white/40" />
        <div className="w-1/2 h-full bg-[#8C6D53]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[8px] font-semibold tracking-widest text-white">
            J&E
          </span>
        </div>
      </div>
    ),
  },
  {
    value: "typography_fade",
    title: "極簡字體漸顯",
    desc: "素色浮現・日系雜誌風",
    preview: (
      <div className="relative w-14 h-10 rounded border border-neutral-300 bg-[#F6F8F6] flex flex-col items-center justify-center shadow-xs">
        <span className="text-[9px] font-serif tracking-widest text-[#4A6352]">
          J & E
        </span>
        <span className="mt-0.5 h-[1px] w-6 bg-[#4A6352]/40" />
      </div>
    ),
  },
  {
    value: "none",
    title: "無開場動畫",
    desc: "直接進入主視覺首屏",
    preview: (
      <div className="relative w-14 h-10 rounded border border-dashed border-neutral-300 bg-neutral-50 flex items-center justify-center text-neutral-400 text-[10px]">
        OFF
      </div>
    ),
  },
];

export function IntroVariantPicker({
  value,
  onChange,
}: IntroVariantPickerProps) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-medium text-neutral-700">
        開場動畫樣式（點擊選擇）
      </div>
      <div className="grid grid-cols-2 gap-2">
        {OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`group flex flex-col items-center rounded-lg border p-2.5 text-center transition ${
                selected
                  ? "border-neutral-900 bg-neutral-900/5 ring-1 ring-neutral-900"
                  : "border-neutral-200 bg-white hover:border-neutral-400"
              }`}
            >
              <div className="mb-2 transition-transform group-hover:scale-105">
                {opt.preview}
              </div>
              <div className="text-xs font-semibold text-neutral-900">
                {opt.title}
              </div>
              <div className="mt-0.5 text-[10px] leading-tight text-neutral-500">
                {opt.desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
