"use client";

import React, { useState } from "react";
import { WaxSeal } from "./WaxSeal";
import { RSVP_STATUS, RsvpProps, RsvpStatus } from "../rsvp.types";
import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { submitGuestSample, SubmitGuestSampleInput } from "@/actions/sample";
import { caoshuFont } from "@/app/invite/[type]/page";

export type DietaryPreference = "meat" | "veg";

export const WaxSealRsvp = ({ rsvpConfig }: RsvpProps) => {
  const [guestName, setGuestName] = useState("");
  const [status, setStatus] = useState<RsvpStatus>(RSVP_STATUS.IDLE);
  const [guestCount, setGuestCount] = useState<number>(1);
  const [dietary, setDietary] = useState<DietaryPreference>("meat"); // 預設吃葷
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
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
      setErrorMsg("請在上方橫線處輸入您的姓名。");
      return;
    }
    if (!status || status === RSVP_STATUS.IDLE) {
      setErrorMsg("請選擇您是否出席。");
      return;
    }

    const payload: SubmitGuestSampleInput & { dietary?: DietaryPreference } = {
      name: guestName.trim(),
      status: status === RSVP_STATUS.ACCEPT ? "1" : "0", // 1:接受 0:不接受
      guestCount: status === RSVP_STATUS.ACCEPT ? guestCount : 0,
      dietary: status === RSVP_STATUS.ACCEPT ? dietary : "meat",
    };

    try {
      setIsSubmitted(true);
      setErrorMsg(null);

      // 注意：請確保 submitGuestSample 函式簽名已支援第四個參數 dietary
      const res = await submitGuestSample(
        payload.name,
        payload.status,
        payload.guestCount,
        payload.dietary,
      );

      if (res.ok) {
        setShowSuccessDialog(true);
      } else {
        setErrorMsg(res?.error || "");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "發生錯誤，請再試一次。",
      );
    } finally {
      setIsSubmitted(false);
    }
  };

  return (
    <section className="relative bg-transparent w-full mx-auto flex items-center justify-center overflow-hidden select-none pt-6 px-3 pb-7 sm:px-5">
      {/* 外層尺寸控制：移除固定 aspect，改以 min-h 讓高度隨內容展開自然延伸、不裁切 */}
      <div className="relative w-full max-w-xl lg:max-w-2xl min-h-120 sm:min-h-125 flex">
        {/* 主卡片本體 */}
        <div className="relative w-full flex-1 flex flex-col justify-center">
          {/* letter-bg.png 復古信箋背景圖 */}
          <img
            src="/images/letter-bg.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-fill drop-shadow-[0_14px_28px_rgba(0,0,0,0.38)]"
          />

          {/* 卡片內容區（充足安全內距，避免文字貼近不規則紙邊） */}
          <div className="relative z-10 w-full flex flex-col items-center justify-center px-9 py-12 sm:px-14 sm:py-14 md:px-16 md:py-14 font-serif">
            <div className="flex justify-center mb-4 sm:mb-5">
              <WaxSeal letter={monogram} />
            </div>

            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="w-full max-w-md mx-auto flex flex-col items-center"
            >
              <StyledParagraph
                styles={replyByTextStyle}
                className="text-center tracking-[0.03em] mb-4 sm:mb-6"
              />

              {/* 姓名輸入列 */}
              <div className="w-full flex items-baseline justify-center gap-1.5 mb-5 sm:mb-7">
                <label
                  htmlFor="rsvp-guest-name"
                  className="text-[28px] leading-none select-none text-[#332A21] font-bold"
                >
                  <p
                    style={{
                      fontFamily: replyByTextStyle.fontFamily || "caoshuFont",
                    }}
                  >
                    姓名
                  </p>
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  aria-label="Guest title and full name"
                  className="bg-transparent border-b border-[#4A3D30] focus:border-[#6B2D33] focus:outline-none px-2 pb-1 text-[22x] placeholder:text-[#7E6D58]/70 placeholder:italic transition-colors"
                />
              </div>

              {/* 出席／婉拒單選區 */}
              <div
                role="radiogroup"
                aria-label="Attendance response"
                className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-3 sm:gap-7 w-fit mx-auto sm:text-[17px] md:text-[18px]"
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
                    style={{
                      fontFamily: replyByTextStyle.fontFamily || "caoshuFont",
                    }}
                    className={`transition-colors text-[28px]  ${
                      status === RSVP_STATUS.ACCEPT
                        ? "text-[#6B2D33] font-medium"
                        : "text-[#332A21] group-hover:text-[#6B2D33]"
                    }`}
                  >
                    樂意出席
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
                    style={{
                      fontFamily: replyByTextStyle.fontFamily || "caoshuFont",
                    }}
                    className={`transition-colors text-[28px]${
                      status === RSVP_STATUS.DECLINE
                        ? "text-[#6B2D33] font-medium"
                        : "text-[#332A21] group-hover:text-[#6B2D33]"
                    }`}
                  >
                    很遺憾無法到場
                  </span>
                </button>
              </div>

              {/* 參加人數 & 飲食習慣選擇器（僅選擇 樂意出席 時展開） */}
              <div
                className={`w-full grid transition-all duration-300 ease-in-out ${
                  status === RSVP_STATUS.ACCEPT
                    ? "grid-rows-[1fr] opacity-100 mt-4 pt-3.5 sm:mt-5 sm:pt-4 border-t border-[#C7B28B]"
                    : "grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden flex flex-col gap-3.5">
                  {/* 賓客人數 */}
                  <div className="flex items-center justify-between w-full max-w-64 sm:max-w-70 mx-auto">
                    <span
                      style={{
                        fontFamily: replyByTextStyle.fontFamily || "caoshuFont",
                      }}
                      className="text-[#3D3227] text-[24px]"
                    >
                      賓客人數
                    </span>
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => adjustGuests(-1)}
                        disabled={guestCount <= 1}
                        aria-label="Decrease guest count"
                        className="w-7 h-7 rounded-full border border-[#4A3D30]/70 flex items-center justify-center hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      >
                        −
                      </button>
                      <span
                        style={{
                          fontFamily:
                            replyByTextStyle.fontFamily || "caoshuFont",
                        }}
                        aria-live="polite"
                        className="w-6 text-center font-medium tabular-nums text-[24px]"
                      >
                        {guestCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustGuests(1)}
                        disabled={guestCount >= maxGuests}
                        aria-label="Increase guest count"
                        className="w-7 h-7 rounded-full border border-[#4A3D30]/70 flex items-center justify-center hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* 飲食偏好（預設吃葷） */}
                  <div
                    role="radiogroup"
                    aria-label="Dietary preference"
                    className="flex items-center justify-between w-full max-w-64 sm:max-w-70 mx-auto"
                  >
                    <span
                      style={{
                        fontFamily: replyByTextStyle.fontFamily || "caoshuFont",
                      }}
                      className="text-[#3D3227] text-[24px]"
                    >
                      飲食偏好
                    </span>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={dietary === "meat"}
                        onClick={() => setDietary("meat")}
                        className="group flex items-baseline gap-1.5 focus:outline-none cursor-pointer"
                      >
                        <span className="inline-flex items-center justify-center w-4 border-b border-[#4A3D30] text-[#6B2D33] font-bold text-xs leading-none pb-0.5">
                          {dietary === "meat" ? "✓" : "\u00A0"}
                        </span>
                        <span
                          style={{
                            fontFamily:
                              replyByTextStyle.fontFamily || "caoshuFont",
                          }}
                          className={`text-[24px] transition-colors ${
                            dietary === "meat"
                              ? "text-[#6B2D33] font-medium"
                              : "text-[#332A21] group-hover:text-[#6B2D33]"
                          }`}
                        >
                          吃葷
                        </span>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={dietary === "veg"}
                        onClick={() => setDietary("veg")}
                        className="group flex items-baseline gap-1.5 focus:outline-none cursor-pointer"
                      >
                        <span className="inline-flex items-center justify-center w-4 border-b border-[#4A3D30] text-[#6B2D33] font-bold text-xs leading-none pb-0.5">
                          {dietary === "veg" ? "✓" : "\u00A0"}
                        </span>
                        <span
                          style={{
                            fontFamily:
                              replyByTextStyle.fontFamily || "caoshuFont",
                          }}
                          className={`text-[19px] transition-colors ${
                            dietary === "veg"
                              ? "text-[#6B2D33] font-medium"
                              : "text-[#332A21] group-hover:text-[#6B2D33]"
                          }`}
                        >
                          吃素
                        </span>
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
                    disabled={isSubmitted}
                    className="group relative inline-flex items-center justify-center px-8 sm:px-9 py-2.5 text-[#582328]  text-xs sm:text-sm tracking-[0.22em] transition-transform duration-150 hover:-rotate-1 active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none"
                  >
                    {/* 手繪底紙與不規則雙層墨線 SVG */}
                    <svg
                      viewBox="0 0 200 60"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                      aria-hidden="true"
                    >
                      {/* 復古米紙底色 */}
                      <path
                        d="M6,9 C55,5 145,6 193,10 C197,25 196,42 192,51 C140,55 58,54 8,50 C4,38 4,21 6,9 Z"
                        className="fill-[#F2E4C8] group-hover:fill-[#EAD6B0] transition-colors duration-200"
                      />
                      {/* 主手繪墨水外框（粗細微變、帶手抖弧度） */}
                      <path
                        d="M5,10 C52,4 148,5 194,9 C198,24 196,43 192,52 C142,56 54,55 7,51 C3,38 4,20 5,10 Z"
                        fill="none"
                        stroke="#582328"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* 第二層隨手描繪的細輔助線 */}
                      <path
                        d="M9,7 C65,11 135,4 190,12 C194,27 193,40 189,49 C132,52 62,56 10,48 C6,35 7,22 9,7 Z"
                        fill="none"
                        stroke="#582328"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeDasharray="180 6 95 4"
                        className="opacity-70"
                      />
                    </svg>

                    {/* 按鈕文字 */}
                    <span
                      style={{ fontFamily: caoshuFont.style.fontFamily }}
                      className="relative z-10 flex items-center gap-1.5 font-medium text-[22px]"
                    >
                      {isSubmitted ? "✓ 已回覆" : "送出回覆"}
                    </span>
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {showSuccessDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rsvp-success-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[3px]"
        >
          {/* 外層容器：控制 RWD 寬度與進場陰影 */}
          <div className="relative w-full max-w-[92vw] sm:max-w-md md:max-w-lg text-center text-[#2E251D] font-serif">
            <img
              src="/images/letter-bg.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full object-fill drop-shadow-[0_20px_48px_rgba(0,0,0,0.65)]"
            />

            {/* 內容層 */}
            <div className="relative z-10 px-8 py-9 sm:px-12 sm:py-11 md:px-14 md:py-12">
              {/* 細線內框裝飾 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-5 sm:inset-6 border border-[#8C7046]/45"
              />

              {/* 火漆蠟封勾選章 */}
              <div className="relative mx-auto mb-3.5 sm:mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center drop-shadow-[0_6px_14px_rgba(45,16,19,0.45)]">
                <img
                  src="/images/wax-seal.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none h-full w-full object-contain"
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg sm:text-xl font-bold text-[#F2E4C8]/90">
                  ✓
                </span>
              </div>

              <h2
                id="rsvp-success-title"
                style={{ fontFamily: "caoshuFont" }}
                className="text-2xl sm:text-[28px] md:text-3xl tracking-wider text-[#2E251D]"
              >
                回覆已送出
              </h2>

              {/* 復古菱形分隔線 */}
              <div
                aria-hidden="true"
                className="my-3 sm:my-3.5 flex items-center justify-center gap-2 text-[#8C7046]"
              >
                <span className="h-px w-10 sm:w-14 bg-[#8C7046]/60" />
                <span className="text-[10px]">◆</span>
                <span className="h-px w-10 sm:w-14 bg-[#8C7046]/60" />
              </div>

              <p
                style={{ fontFamily: "caoshuFont" }}
                className="mx-auto max-w-xs sm:max-w-sm text-base sm:text-lg md:text-xl leading-relaxed text-[#3D3227]"
              >
                {status === RSVP_STATUS.ACCEPT
                  ? `感謝 ${guestName.trim()} 的出席回覆（共 ${guestCount} 位，${dietary === "veg" ? "素食" : "葷食"}），期待與您相聚！`
                  : `感謝 ${guestName.trim()} 的回覆，我們心意已收到，期待未來再相見。`}
              </p>

              <div className="mt-6 sm:mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccessDialog(false);
                    setIsSubmitted(true);
                  }}
                  className="w-full sm:w-auto min-w-36 px-8 py-2.5 bg-[#582328] hover:bg-[#43191D] active:scale-[0.99] text-[#F2E4C8] text-xs sm:text-sm tracking-[0.22em] rounded-xs border border-[#7A3238]/60 shadow-[0_4px_12px_rgba(45,16,19,0.35)] transition-all cursor-pointer"
                >
                  完成
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
