'use client';

import React from 'react';

interface ScheduleActionBarProps {
  calendarApiUrl: string;
  mapUrl: string;
  onOpenRsvp: () => void;
}

export function ScheduleActionBar({
  calendarApiUrl,
  mapUrl,
  onOpenRsvp,
}: ScheduleActionBarProps) {
  return (
    <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
      <a
        href={calendarApiUrl}
        className="vintage-btn flex min-h-[48px] items-center justify-center rounded px-2 py-2 text-center font-serif text-[11px] font-bold leading-tight tracking-wider text-[#261d15] sm:text-xs"
      >
        ADD TO
        <br />
        CALENDAR
      </a>

      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="vintage-btn flex min-h-[48px] items-center justify-center rounded px-2 py-2 text-center font-serif text-[11px] font-bold leading-tight tracking-wider text-[#261d15] sm:text-xs"
      >
        VIEW MAP
      </a>

      <button
        type="button"
        onClick={onOpenRsvp}
        className="vintage-btn flex min-h-[48px] items-center justify-center rounded px-2 py-2 text-center font-serif text-xs font-bold tracking-widest text-[#a63429] sm:text-sm"
      >
        RSVP
      </button>
    </div>
  );
}