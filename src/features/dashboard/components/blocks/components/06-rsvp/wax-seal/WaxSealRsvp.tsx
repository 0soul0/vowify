"use client";

import React, { useState } from "react";
import { WaxSeal } from "./WaxSeal";
import { AgedPaperFilters } from "./AgedPaperFilters";
import { RSVP_STATUS, RsvpProps, RsvpStatus } from "../rsvp.types";
import { StyledParagraph } from "../../../shared/StyledParagraph ";

export const WaxSealRsvp = ({ rsvpConfig }: RsvpProps) => {
  const [guestName, setGuestName] = useState("");
  const [status, setStatus] = useState<RsvpStatus>(RSVP_STATUS.IDLE);
  const [guestCount, setGuestCount] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { monogram, replyByTextStyle, maxGuests = 100 } = rsvpConfig;

  const handleStatusSelect = (selected: RsvpStatus) => {
    setStatus(selected);
    setErrorMsg(null);
    if (selected === RSVP_STATUS.ACCEPT && guestCount < 1) {
      setGuestCount(1);
    }
  };

  const adjustGuests = (delta: number) => {
    setGuestCount((prev) => Math.min(maxGuests, Math.max(1, prev + delta)));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setErrorMsg("Please enter your name on the line above.");
      return;
    }
    if (!status) {
      setErrorMsg("Please select whether you will attend.");
      return;
    }

    const payload = {
      guestName: `M${guestName.trim()}`,
      status,
      guestCount: status === RSVP_STATUS.ACCEPT ? guestCount : 0,
    };

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      // if (onSubmit) {
      //   await onSubmit(payload);
      // } else {
      //   const savedRecord = await submitMockRsvp(payload);
      //   onSuccess?.(savedRecord);
      // }

      setIsSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  //  className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-4 px-1 pb-5"
  return (
    <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-6 px-3 pb-7 sm:px-5">
      {/* 老舊紙張 SVG 濾鏡定義 */}
      <AgedPaperFilters />

      {/* 外層尺寸控制：移除固定 aspect，改以 min-h 讓高度隨內容展開自然延伸、不裁切 */}
      <div className="relative w-full max-w-xl lg:max-w-2xl min-h-120 sm:min-h-125 flex">
        {/* 底層更深沉發黃的舊襯紙 */}
        <div
          aria-hidden="true"
          style={{
            filter: "url(#aged-deckled-edge)",
            background:
              "radial-gradient(circle at 50% 45%, #D8C296 0%, #C2A776 72%, #A68957 100%)",
          }}
          className="absolute inset-0 rounded-xs -rotate-1 sm:-rotate-2 md:rotate-[-2.8deg] translate-y-1 sm:translate-y-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.55)] sm:shadow-[0_20px_45px_rgba(0,0,0,0.65)] pointer-events-none"
        />

        {/* 主卡片本體 */}
        <div className="relative w-full flex-1 flex flex-col justify-center">
          {/* 復古發黃老紙背景層（與文字層分離，保持文字銳利） */}
          <div
            aria-hidden="true"
            style={{ filter: "url(#aged-deckled-edge)" }}
            className="absolute inset-0 overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:shadow-[0_14px_34px_rgba(0,0,0,0.5)] pointer-events-none"
          >
            {/* 1. 中心微亮、四周氧化發黃與焦邊暈染 */}
            <div
              className="w-full h-full"
              style={{
                background: `
              radial-gradient(ellipse at 50% 42%, rgba(244, 231, 198, 0.92) 0%, rgba(227, 205, 162, 0.95) 58%, rgba(194, 162, 112, 0.98) 88%, rgba(164, 130, 82, 1) 100%)
            `,
              }}
            />

            {/* 2. 歲月氧化斑點與局部茶漬感 */}
            <div
              className="absolute inset-0 opacity-55 mix-blend-multiply"
              style={{
                backgroundImage: `
              radial-gradient(circle at 14% 18%, rgba(139, 94, 43, 0.22) 0%, transparent 14%),
              radial-gradient(circle at 86% 24%, rgba(122, 79, 34, 0.18) 0%, transparent 18%),
              radial-gradient(circle at 22% 84%, rgba(130, 86, 38, 0.2) 0%, transparent 16%),
              radial-gradient(circle at 79% 78%, rgba(112, 72, 28, 0.16) 0%, transparent 20%)
            `,
              }}
            />

            {/* 3. 老紙漿纖維與細小歲月塵點 */}
            <div
              className="absolute inset-0 opacity-65 mix-blend-multiply"
              style={{ filter: "url(#vintage-grain-specks)" }}
            />

            {/* 4. 內側邊緣輕微暗角 */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: "inset 0 0 28px rgba(110, 76, 36, 0.28)",
              }}
            />
          </div>

          {/* 卡片內容區（充足安全內距，避免文字貼近不規則紙邊） */}
          <div className="relative z-10 w-full flex flex-col items-center justify-center px-7 py-11 sm:px-14 sm:py-13 md:px-16 md:py-12 font-serif">
            <div className="flex justify-center mb-4 sm:mb-5">
              <WaxSeal letter={monogram} />
            </div>

            {isSubmitted ? (
              <div className="w-full max-w-md mx-auto text-center py-6 sm:py-8 space-y-3 sm:space-y-4">
                <p className="text-lg sm:text-2xl tracking-wide text-[#2E251D]">
                  {status === RSVP_STATUS.ACCEPT
                    ? "We look forward to celebrating with you!"
                    : "You will be missed dearly."}
                </p>
                <p className="text-xs sm:text-sm text-[#5C4C3B] tracking-wider">
                  Recorded for{" "}
                  <span className="font-semibold">M{guestName}</span>
                  {status === RSVP_STATUS.ACCEPT &&
                    ` · ${guestCount} ${guestCount > 1 ? "Guests" : "Guest"}`}
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-3 sm:mt-4 text-xs uppercase tracking-[0.2em] text-[#6B2D33] underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer"
                >
                  Edit Response
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleFormSubmit}
                noValidate
                className="w-full max-w-md mx-auto flex flex-col items-center"
              >
                <StyledParagraph
                  styles={replyByTextStyle}
                  className="text-center tracking-[0.03em] mb-4 sm:mb-6"
                />

                {/* M _______________ 姓名輸入列 */}
                <div className="w-full flex items-baseline justify-center gap-1.5 mb-5 sm:mb-7">
                  <label
                    htmlFor="rsvp-guest-name"
                    className="text-xl sm:text-2xl md:text-[28px] leading-none select-none text-[#332A21]"
                  >
                    M
                  </label>
                  <input
                    id="rsvp-guest-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="r. & Mrs. Chen"
                    aria-label="Guest title and full name"
                    className="w-full bg-transparent border-b border-[#4A3D30] focus:border-[#6B2D33] focus:outline-none px-2 pb-1 text-base sm:text-lg md:text-xl text-[#2A2119] placeholder:text-[#7E6D58]/70 placeholder:italic transition-colors"
                  />
                </div>

                {/* 出席／婉拒單選區（平板以上並排，節省垂直高度） */}
                <div
                  role="radiogroup"
                  aria-label="Attendance response"
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-3 sm:gap-7 w-fit mx-auto text-base sm:text-[17px] md:text-[18px]"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={status === RSVP_STATUS.ACCEPT}
                    onClick={() => handleStatusSelect(RSVP_STATUS.ACCEPT)}
                    className="group flex items-baseline gap-2 text-left focus:outline-none cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center justify-center w-5 border-b border-[#4A3D30] text-[#6B2D33] font-bold text-sm leading-none pb-0.5">
                      {status === RSVP_STATUS.ACCEPT ? "✓" : "\u00A0"}
                    </span>
                    <span
                      className={`transition-colors ${
                        status === RSVP_STATUS.ACCEPT
                          ? "text-[#6B2D33] font-medium"
                          : "text-[#332A21] group-hover:text-[#6B2D33]"
                      }`}
                    >
                      Accepts with Pleasure
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={status === RSVP_STATUS.DECLINE}
                    onClick={() => handleStatusSelect(RSVP_STATUS.DECLINE)}
                    className="group flex items-baseline gap-2 text-left focus:outline-none cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center justify-center w-5 border-b border-[#4A3D30] text-[#6B2D33] font-bold text-sm leading-none pb-0.5">
                      {status === RSVP_STATUS.DECLINE ? "✓" : "\u00A0"}
                    </span>
                    <span
                      className={`transition-colors ${
                        status === RSVP_STATUS.DECLINE
                          ? "text-[#6B2D33] font-medium"
                          : "text-[#332A21] group-hover:text-[#6B2D33]"
                      }`}
                    >
                      Declines with Regret
                    </span>
                  </button>
                </div>

                {/* 參加人數選擇器（僅選擇 Accepts 時展開） */}
                <div
                  className={`w-full grid transition-all duration-300 ease-in-out ${
                    status === RSVP_STATUS.ACCEPT
                      ? "grid-rows-[1fr] opacity-100 mt-4 pt-3.5 sm:mt-5 sm:pt-4 border-t border-[#C7B28B]"
                      : "grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0 pointer-events-none"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex items-center justify-between max-w-64 sm:max-w-70 mx-auto">
                      <span className="text-sm sm:text-base text-[#3D3227]">
                        Number of Guests
                      </span>
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => adjustGuests(-1)}
                          disabled={guestCount <= 1}
                          aria-label="Decrease guest count"
                          className="w-7 h-7 rounded-full border border-[#4A3D30]/70 flex items-center justify-center text-base hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          −
                        </button>
                        <span
                          aria-live="polite"
                          className="w-6 text-center text-base sm:text-lg font-medium tabular-nums"
                        >
                          {guestCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustGuests(1)}
                          disabled={guestCount >= maxGuests}
                          aria-label="Increase guest count"
                          className="w-7 h-7 rounded-full border border-[#4A3D30]/70 flex items-center justify-center text-base hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="mt-3 sm:mt-4 text-center text-xs tracking-wide text-[#8B2630]"
                  >
                    {errorMsg}
                  </p>
                )}

                {status !== null && (
                  <div className="mt-5 sm:mt-6 flex justify-center">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-7 sm:px-8 py-2 bg-[#582328] hover:bg-[#43191D] text-[#F2E4C8] text-xs uppercase tracking-[0.22em] rounded-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
