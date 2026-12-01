"use client";

import React, { useState } from "react";
import { WaxSeal } from "./WaxSeal";
import { AgedPaperFilters } from "./AgedPaperFilters";
import { RSVP_STATUS, RsvpProps, RsvpStatus } from "../rsvp.types";
import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { submitGuestSample, SubmitGuestSampleInput } from "@/actions/sample";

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
                  className="text-xl sm:text-2xl md:text-[28px] leading-none select-none text-[#332A21]"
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
                  className="bg-transparent border-b border-[#4A3D30] focus:border-[#6B2D33] focus:outline-none px-2 pb-1 sm:text-lg md:text-xl text-[#2A2119] placeholder:text-[#7E6D58]/70 placeholder:italic transition-colors"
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
                    className={`transition-colors text-[20px] ${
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
                    className={`transition-colors text-[20px] ${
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
                      className="text-[20px] text-[#3D3227]"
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
                        className="w-6 text-center text-[20px] font-medium tabular-nums"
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
                      className="text-[20px] text-[#3D3227]"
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
                          className={`text-[19px] transition-colors ${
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
                    className="px-7 sm:px-8 py-2 bg-[#582328] hover:bg-[#43191D] text-[#F2E4C8] text-xs uppercase tracking-[0.22em] rounded-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitted ? "已回覆" : "送出回覆"}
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
            {/* 復古羊皮紙背景層（與主卡片同款毛邊、氧化斑點與紙漿顆粒） */}
            <div
              aria-hidden="true"
              style={{ filter: "url(#aged-deckled-edge)" }}
              className="absolute inset-0 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)] pointer-events-none"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 42%, rgba(244, 231, 198, 0.96) 0%, rgba(227, 205, 162, 0.98) 58%, rgba(194, 162, 112, 1) 88%, rgba(164, 130, 82, 1) 100%)",
                }}
              />
              <div
                className="absolute inset-0 opacity-50 mix-blend-multiply"
                style={{
                  backgroundImage: `
              radial-gradient(circle at 16% 20%, rgba(139, 94, 43, 0.22) 0%, transparent 16%),
              radial-gradient(circle at 84% 76%, rgba(122, 79, 34, 0.2) 0%, transparent 18%)
            `,
                }}
              />
              <div
                className="absolute inset-0 opacity-65 mix-blend-multiply"
                style={{ filter: "url(#vintage-grain-specks)" }}
              />
              <div
                className="absolute inset-0"
                style={{
                  boxShadow: "inset 0 0 28px rgba(110, 76, 36, 0.32)",
                }}
              />
            </div>

            {/* 內容層 */}
            <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-10 md:px-12 md:py-11">
              {/* 細線內框裝飾 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#8C7046]/45"
              />

              {/* 暗紅火漆蠟封勾選章 */}
              <div
                className="mx-auto mb-3.5 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#7A3238] text-[#F2E4C8] text-lg sm:text-xl shadow-[0_6px_14px_rgba(45,16,19,0.45),inset_0_2px_4px_rgba(255,235,210,0.28)]"
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, #7C3137 0%, #582328 65%, #3E161A 100%)",
                }}
              >
                ✓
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