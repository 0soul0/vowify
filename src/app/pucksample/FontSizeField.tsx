"use client";

import React, { useEffect, useState } from "react";

interface FontSizeFieldProps {
  label?: string;
  value?: number;
  onChange: (value: number) => void;
  defaultSize?: number;
  min?: number;
  max?: number;
}

export function FontSizeField({
  label = "文字大小 (px)",
  value,
  onChange,
  defaultSize = 14,
  min = 10,
  max = 72,
}: FontSizeFieldProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));
  const current =
    typeof value === "number" && Number.isFinite(value) && value > 0
      ? value
      : defaultSize;

  const [draft, setDraft] = useState(String(current));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(current));
    }
  }, [current, focused]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw === "") return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = Number(draft);
    const next =
      !Number.isFinite(parsed) || parsed <= 0 ? defaultSize : clamp(parsed);
    setDraft(String(next));
    if (next !== value) {
      onChange(next);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
        <span className="font-medium">{label}</span>
        {current !== defaultSize && (
          <button
            type="button"
            onClick={() => {
              setDraft(String(defaultSize));
              onChange(defaultSize);
            }}
            className="text-[11px] text-neutral-500 underline hover:text-neutral-900"
            title={`重設為預設 ${defaultSize}px`}
          >
            預設 {defaultSize}
          </button>
        )}
      </div>

      <input
        type="number"
        min={min}
        max={max}
        step={1}
        value={draft}
        onFocus={() => setFocused(true)}
        onChange={handleInputChange}
        onBlur={handleBlur}
        className="h-8 w-full min-w-0 rounded border border-neutral-300 bg-white px-2 text-center text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none"
      />
    </div>
  );
}
