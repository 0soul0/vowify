"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { WaxSeal } from "./WaxSeal";
import { RSVP_STATUS, RsvpProps, RsvpStatus } from "../rsvp.types";
import { StyledParagraph } from "../../../shared/StyledParagraph ";
import { submitGuestSample, SubmitGuestSampleInput } from "@/actions/sample";
import { caoshuFont, titleFont } from "@/app/invite/[type]/page";
import { useParams } from "next/navigation";
import { createPortal } from "react-dom";

export type DietaryPreference = "meat" | "veg";
// export type AttendanceSession = "ceremony" | "banquet";

const SESSION_LABELS: Record<string, string> = {
  ceremony: "結婚聚會(懇辭禮金)",
  banquet: "婚宴",
};

const MAX_MESSAGE_LENGTH = 200;

const RELATIONSHIP_OPTIONS = [
  "女方家人及親戚",
  "男方家人及親戚",
  "女方朋友",
  "男方朋友",
  "女方同事",
  "男方同事",
  "14會所的聖徒",
  "44會所的聖徒",
  "其他會所的聖徒",
  "其他",
] as const;

export const WaxSealRsvp = ({
  rsvpConfig,
  type,
  source,
}: RsvpProps & { type: string[]; source?: string }) => {
  const params = useParams<{ type?: string | string[] }>();
  const rawRouteType = Array.isArray(params?.type)
    ? params.type[0]
    : params?.type;
  const resolvedSource =
    source?.trim() ||
    (rawRouteType ? decodeURIComponent(rawRouteType).trim() : "");
  const [guestName, setGuestName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [customRelationship, setCustomRelationship] = useState("");
  const [isRelationOpen, setIsRelationOpen] = useState(false);
  const relationRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<RsvpStatus>(RSVP_STATUS.IDLE);
  const [acceptSessions, setAcceptSessions] = useState<string[]>([]);
  const [adultCount, setAdultCount] = useState<number>(1);
  const [childCount, setChildCount] = useState<number>(0);
  const [toddlerCount, setToddlerCount] = useState<number>(0);
  const [dietary, setDietary] = useState<DietaryPreference>("meat"); // 預設吃葷
  const [message, setMessage] = useState(""); // 祝福留言板
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionFeedback, setSessionFeedback] = useState<{
    failed: string[];
    available: string[];
    keepableSelected: string[];
  } | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const {
    monogram,
    replyByTextStyle,
    maxGuests = 100,
    rsvpIsOpen,
  } = rsvpConfig;

  const fontFamily = replyByTextStyle.fontFamily || "caoshuFont";
  const totalGuestCount = adultCount + childCount + toddlerCount;
  const finalRelationship =
    relationship === "其他" ? customRelationship.trim() : relationship;

  useEffect(() => {
    if (!isRelationOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        relationRef.current &&
        !relationRef.current.contains(event.target as Node)
      ) {
        setIsRelationOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsRelationOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isRelationOpen]);

  const clearError = useCallback(() => {
    setErrorMsg(null);
    setSessionFeedback(null);
  }, []);

  const handleToggleSession = (session: string) => {
    clearError();
    setAcceptSessions((prev) => {
      const exists = prev.includes(session);
      const next = exists
        ? prev.filter((item) => item !== session)
        : [...prev, session];

      if (next.length > 0) {
        setStatus(RSVP_STATUS.ACCEPT);
        if (adultCount + childCount + toddlerCount < 1) {
          setAdultCount(1);
        }
      } else {
        setStatus(RSVP_STATUS.IDLE);
      }

      return next;
    });
  };

  const handleDeclineSelect = useCallback(() => {
    setAcceptSessions([]);
    setStatus(RSVP_STATUS.DECLINE);
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (!rsvpIsOpen) {
      handleDeclineSelect();
    }
  }, [rsvpIsOpen, handleDeclineSelect]);

  const adjustCount = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    delta: number,
  ) => {
    clearError();
    setter((prev) => Math.min(maxGuests, Math.max(0, prev + delta)));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setErrorMsg("請在上方橫線處輸入您的姓名。");
      return;
    }
    if (!relationship) {
      setErrorMsg("請選擇您與新人的關係。");
      return;
    }
    if (relationship === "其他" && !customRelationship.trim()) {
      setErrorMsg("請輸入您與新人的關係。");
      return;
    }
    if (!status || status === RSVP_STATUS.IDLE) {
      setErrorMsg("請選擇您要出席的場次或回覆無法到場。");
      return;
    }
    if (status === RSVP_STATUS.ACCEPT && acceptSessions.length === 0) {
      setErrorMsg("請至少勾選一項出席場次（結婚聚會或婚宴）。");
      return;
    }
    if (status === RSVP_STATUS.ACCEPT && totalGuestCount < 1) {
      setErrorMsg("請至少填寫 1 位同行人數。");
      return;
    }

    const isAccepting = status === RSVP_STATUS.ACCEPT;

    const payload: SubmitGuestSampleInput & {
      dietary?: DietaryPreference;
      message?: string;
    } = {
      name: guestName.trim(),
      status: isAccepting ? "1" : "0", // 1:接受 0:不接受
      guestCount: isAccepting ? totalGuestCount : 0,
      sessions: isAccepting ? acceptSessions : [],
      dietary: isAccepting ? dietary : "meat",
      message: message.trim(),
      relationship: finalRelationship,
      adultCount: isAccepting ? adultCount : 0,
      childCount: isAccepting ? childCount : 0,
      toddlerCount: isAccepting ? toddlerCount : 0,
      source: resolvedSource || undefined,
    };

    try {
      setIsSubmitting(true);
      clearError();

      const res = await submitGuestSample(
        payload.name,
        payload.status,
        payload.guestCount,
        payload.dietary,
        payload.message,
        payload.sessions,
        payload.relationship,
        payload.adultCount,
        payload.childCount,
        payload.toddlerCount,
        payload.source,
      );

      if (res.ok) {
        setIsSubmitted(true);
        setShowSuccessDialog(true);
      } else {
        if (isAccepting && acceptSessions.length > 1) {
          if (res.duplicatedSessions && res.duplicatedSessions.length > 0) {
            const registeredSet = new Set(
              (res.registeredSessions ?? res.duplicatedSessions).map((s) =>
                s.trim().toLowerCase(),
              ),
            );
            const failed = res.duplicatedSessions;
            const available = type.filter(
              (s) => !registeredSet.has(s.trim().toLowerCase()),
            );
            const keepableSelected = acceptSessions.filter(
              (s) => !registeredSet.has(s.trim().toLowerCase()),
            );
            setSessionFeedback({ failed, available, keepableSelected });
          } else if (res.alreadyDeclined) {
            setSessionFeedback({
              failed: acceptSessions,
              available: [],
              keepableSelected: [],
            });
          }
        }
        setErrorMsg(res?.error || "");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "發生錯誤，請再試一次。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSessionText = acceptSessions
    .map((s) => SESSION_LABELS[s])
    .join("、");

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

              {/* 姓名與關係輸入區（統一網格對齊） */}
              <div className="w-full grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-4 sm:gap-y-5 mb-5 sm:mb-7 max-w-75">
                <label
                  htmlFor="rsvp-guest-name"
                  style={{ fontFamily: titleFont.style.fontFamily }}
                  className="whitespace-nowrap text-right text-[18px] md:text-[24px] leading-none select-none text-[#332A21] font-bold"
                >
                  姓名
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (errorMsg) clearError();
                  }}
                  style={{ fontFamily: titleFont.style.fontFamily }}
                  aria-label="Guest title and full name"
                  className="w-full min-w-0 bg-transparent border-b border-[#4A3D30] focus:border-[#6B2D33] focus:outline-none px-1.5 pb-1 text-[18px] md:text-[24px] text-[#2E251D] placeholder:text-[#7E6D58]/70 placeholder:italic transition-colors"
                />

                <label
                  htmlFor="rsvp-relationship"
                  style={{ fontFamily: titleFont.style.fontFamily }}
                  className="whitespace-nowrap text-right text-[18px] md:text-[24px] leading-none select-none text-[#332A21] font-bold"
                >
                  與新人關係
                </label>
                <div ref={relationRef} className="relative w-full min-w-0">
                  <button
                    id="rsvp-relationship"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isRelationOpen}
                    onClick={() => setIsRelationOpen((prev) => !prev)}
                    style={{ fontFamily: titleFont.style.fontFamily }}
                    className={`w-full flex items-center justify-between gap-2 bg-transparent border-b px-1.5 pb-1 text-left text-[18px] md:text-[24px] cursor-pointer focus:outline-none transition-colors ${isRelationOpen
                        ? "border-[#6B2D33]"
                        : "border-[#4A3D30] hover:border-[#6B2D33]"
                      } ${relationship ? "text-[#2E251D]" : "text-[#7E6D58]/80"}`}
                  >
                    <span className="truncate">
                      {relationship || "請選擇..."}
                    </span>
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 shrink-0 text-[#524334] transition-transform duration-200 ${isRelationOpen ? "rotate-180 text-[#6B2D33]" : ""
                        }`}
                    >
                      <path
                        d="M3.5 6L8 10.5L12.5 6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {isRelationOpen && (
                    <ul
                      role="listbox"
                      aria-label="與新人關係"
                      className="absolute left-0 right-0 top-full mt-1.5 z-30 max-h-56 overflow-y-auto rounded-3xl border border-[#6E5636]/70 bg-[#F4E7CD] shadow-[0_10px_24px_rgba(45,30,18,0.28)] ring-1 ring-inset ring-[#8C7046]/35 py-1"
                    >
                      {RELATIONSHIP_OPTIONS.map((option) => {
                        const isSelected = relationship === option;
                        return (
                          <li
                            key={option}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setRelationship(option);
                                if (option !== "其他") {
                                  setCustomRelationship("");
                                }
                                if (errorMsg) clearError();
                                setIsRelationOpen(false);
                              }}
                              style={{
                                fontFamily: titleFont.style.fontFamily,
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-[16px] md:text-[20px] transition-colors cursor-pointer ${isSelected
                                  ? "bg-[#E6D3AE]/85 text-[#6B2D33] font-medium"
                                  : "text-[#332A21] hover:bg-[#E6D3AE]/60 hover:text-[#6B2D33]"
                                }`}
                            >
                              <span className="truncate ">{option}</span>
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="text-[20px] font-bold text-[#6B2D33]"
                                >
                                  ✓
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {relationship === "其他" && (
                  <>
                    <label
                      htmlFor="rsvp-relationship-custom"
                      style={{ fontFamily: titleFont.style.fontFamily }}
                      className="whitespace-nowrap text-right text-[18px] md:text-[24px] leading-none select-none text-[#332A21] font-bold"
                    >
                      請說明
                    </label>
                    <input
                      id="rsvp-relationship-custom"
                      type="text"
                      value={customRelationship}
                      onChange={(e) => {
                        setCustomRelationship(e.target.value);
                        if (errorMsg) clearError();
                      }}
                      placeholder="請輸入與新人的關係"
                      style={{ fontFamily: titleFont.style.fontFamily }}
                      className="w-full min-w-0 bg-transparent border-b border-[#4A3D30] focus:border-[#6B2D33] focus:outline-none px-1.5 pb-1 text-[18px] md:text-[24px] text-[#2E251D] placeholder:text-[#7E6D58]/70 transition-colors"
                    />
                  </>
                )}
              </div>

              {rsvpIsOpen && (
                <div>
                  {/* 複選提示小字 */}
                  {type.length > 1 && (
                    <p
                      style={{ fontFamily: titleFont.style.fontFamily }}
                      className="mb-3 text-center md:text-[24px] text-[17px] tracking-[0.15em] text-[#7E6D58]"
                    >
                      — 出席場次可複選 —
                    </p>
                  )}

                  {/* 出席場次多選（手繪墨水括弧）／婉拒單選（復古菱形），左側垂直對齊 */}
                  <div
                    role="group"
                    aria-label="Attendance response"
                    className="flex flex-col items-start justify-center gap-3.5 w-fit mx-auto"
                  >
                    {type.map((session) => {
                      const isChecked = acceptSessions.includes(session);
                      return (
                        <button
                          key={session}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => handleToggleSession(session)}
                          className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer whitespace-nowrap"
                        >
                          {/* 手繪墨水方括弧 [ ✓ ] */}
                          <span className="relative inline-flex shrink-0 items-center justify-center w-6 h-5 text-[#4A3D30] group-hover:text-[#6B2D33] transition-colors">
                            <svg
                              viewBox="0 0 28 24"
                              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                              aria-hidden="true"
                            >
                              {/* 左手繪括弧 */}
                              <path
                                d="M8,3 C4,3 3,4 3,12 C3,20 4,21 8,21"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                              />
                              {/* 右手繪括弧 */}
                              <path
                                d="M20,3 C24,3 25,4 25,12 C25,20 24,21 20,21"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                              />
                              {/* 選中時的手寫鋼筆勾選筆觸 */}
                              {isChecked && (
                                <path
                                  d="M8,12.5 L12.5,17 L21.5,6.5"
                                  fill="none"
                                  stroke="#6B2D33"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              )}
                            </svg>
                          </span>

                          <span
                            style={{ fontFamily: titleFont.style.fontFamily }}
                            className={`transition-colors text-[18px] md:text-[27px] ${isChecked
                                ? "text-[#6B2D33] font-medium"
                                : "text-[#332A21] group-hover:text-[#6B2D33]"
                              }`}
                          >
                            樂意出席{SESSION_LABELS[session]}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      role="radio"
                      aria-checked={status === RSVP_STATUS.DECLINE}
                      onClick={handleDeclineSelect}
                      className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer whitespace-nowrap"
                    >
                      {/* 復古手繪菱形標記 ◇ / ◆ */}
                      <span className="relative inline-flex shrink-0 items-center justify-center w-6 h-5 text-[#4A3D30] group-hover:text-[#6B2D33] transition-colors">
                        <svg
                          viewBox="0 0 28 24"
                          className="w-4 h-4 overflow-visible pointer-events-none"
                          aria-hidden="true"
                        >
                          <path
                            d="M14,2 L24,12 L14,22 L4,12 Z"
                            fill={
                              status === RSVP_STATUS.DECLINE
                                ? "#6B2D33"
                                : "none"
                            }
                            stroke={
                              status === RSVP_STATUS.DECLINE
                                ? "#6B2D33"
                                : "currentColor"
                            }
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>

                      <span
                        style={{ fontFamily: titleFont.style.fontFamily }}
                        className={`transition-colors text-[14px] md:text-[20px] ${status === RSVP_STATUS.DECLINE
                            ? "text-[#6B2D33] font-medium"
                            : "text-[#332A21] group-hover:text-[#6B2D33]"
                          }`}
                      >
                        很遺憾無法到場
                      </span>
                    </button>
                  </div>

                  {/* 參加人數 & 飲食習慣選擇器（僅勾選出席場次時展開） */}
                  <div
                    className={`w-full grid transition-all duration-300 ease-in-out ${status === RSVP_STATUS.ACCEPT && acceptSessions.length > 0
                        ? "grid-rows-[1fr] opacity-100 mt-4 pt-3.5 sm:mt-5 sm:pt-4 border-t border-[#C7B28B]"
                        : "grid-rows-[0fr] opacity-0 mt-0 pt-0 border-t-0 pointer-events-none"
                      }`}
                  >
                    <div className="overflow-hidden flex flex-col gap-3.5">
                      {/* 同行人數(包含自己) */}
                      <div className="w-full max-w-64 sm:max-w-70 mx-auto space-y-2.5">
                        <div className="flex items-baseline justify-between">
                          <span
                            style={{ fontFamily: titleFont.style.fontFamily }}
                            className="text-[#3D3227] text-[18px] md:text-[25px] font-bold"
                          >
                            同行人數(包含自己)
                          </span>
                          <span
                            style={{ fontFamily: titleFont.style.fontFamily }}
                            className="text-[14px] md:text-[19px] text-[#6B2D33] font-medium tabular-nums"
                          >
                            共 {totalGuestCount} 人
                          </span>
                        </div>

                        {[
                          {
                            label: "大人",
                            value: adultCount,
                            setter: setAdultCount,
                            ariaLabel: "adult count",
                          },
                          {
                            label: "兒童",
                            value: childCount,
                            setter: setChildCount,
                            ariaLabel: "child count",
                          },
                          {
                            label: "6歲以下幼童",
                            value: toddlerCount,
                            setter: setToddlerCount,
                            ariaLabel: "toddler count",
                          },
                        ].map(({ label, value, setter, ariaLabel }) => (
                          <div
                            key={label}
                            className="flex items-center justify-between gap-2"
                          >
                            <span
                              style={{ fontFamily: titleFont.style.fontFamily }}
                              className="text-[#3D3227] text-[16px] md:text-[22px]"
                            >
                              {label}
                            </span>
                            <div className="flex items-center gap-2.5 sm:gap-3">
                              <button
                                type="button"
                                onClick={() => adjustCount(setter, -1)}
                                disabled={value <= 0}
                                aria-label={`Decrease ${ariaLabel}`}
                                className="w-6 h-6 md:w-9 md:h-9 rounded-full border border-[#4A3D30]/70 flex items-center justify-center hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                              >
                                −
                              </button>
                              <span
                                style={{
                                  fontFamily: titleFont.style.fontFamily,
                                }}
                                aria-live="polite"
                                className="w-6 text-center font-medium tabular-nums text-[17px] md:text-[24px]"
                              >
                                {value}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustCount(setter, 1)}
                                disabled={value >= maxGuests}
                                aria-label={`Increase ${ariaLabel}`}
                                className="w-6 h-6 md:w-9 md:h-9 rounded-full border border-[#4A3D30]/70 flex items-center justify-center hover:bg-[#3D3227] hover:text-[#E7D5AE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 飲食偏好（預設吃葷） */}
                      <div
                        role="radiogroup"
                        aria-label="Dietary preference"
                        className="flex items-center justify-between w-full max-w-64 sm:max-w-70 mx-auto"
                      >
                        <span
                          style={{ fontFamily: titleFont.style.fontFamily }}
                          className="text-[#3D3227] text-[18px] md:text-[27px]"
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
                              style={{ fontFamily: titleFont.style.fontFamily }}
                              className={`text-[16px] md:text-[24px] transition-colors ${dietary === "meat"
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
                              style={{ fontFamily: titleFont.style.fontFamily }}
                              className={`text-[16px] md:text-[24px] transition-colors ${dietary === "veg"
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
                </div>
              )}

              {/* 祝福留言板 */}
              <div
                className={`w-full grid transition-all duration-300 ease-in-out grid-rows-[1fr] opacity-100 mt-4 pt-3.5 sm:mt-5 sm:pt-4 border-t border-[#C7B28B]`}
              >
                <div className="overflow-hidden w-full max-w-64 sm:max-w-70 mx-auto">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="rsvp-guest-message"
                      style={{ fontFamily: titleFont.style.fontFamily }}
                      className="shrink-0 whitespace-nowrap text-[18px] md:text-[27px] leading-none select-none text-[#332A21] font-bold"
                    >
                      祝福留言
                    </label>
                    <span className="text-[11px] md:text-[16px] tabular-nums text-[#7E6D58]">
                      {message.length}/{MAX_MESSAGE_LENGTH}
                    </span>
                  </div>

                  <div className="relative">
                    <textarea
                      id="rsvp-guest-message"
                      rows={5}
                      maxLength={MAX_MESSAGE_LENGTH}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="寫下給新人的祝福話語（選填）..."
                      style={{
                        fontFamily,
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(74, 61, 48, 0.35) 31px, rgba(74, 61, 48, 0.35) 32px)",
                      }}
                      className="w-full resize-none bg-transparent px-1.5 py-1 text-[18px] md:text-[27px] leading-8 text-[#2E251D] placeholder:text-[#7E6D58]/75 focus:outline-none focus:border-[#6B2D33] transition-colors select-text"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 flex justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting || isSubmitted}
                  className="group relative inline-flex items-center justify-center px-8 sm:px-9 py-2.5 text-[#582328] text-xs sm:text-sm tracking-[0.22em] transition-transform duration-150 hover:-rotate-1 active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none"
                >
                  <svg
                    viewBox="0 0 200 60"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6,9 C55,5 145,6 193,10 C197,25 196,42 192,51 C140,55 58,54 8,50 C4,38 4,21 6,9 Z"
                      className="fill-[#F2E4C8] group-hover:fill-[#EAD6B0] transition-colors duration-200"
                    />
                    <path
                      d="M5,10 C52,4 148,5 194,9 C198,24 196,43 192,52 C142,56 54,55 7,51 C3,38 4,20 5,10 Z"
                      fill="none"
                      stroke="#582328"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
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

                  <span
                    style={{ fontFamily: titleFont.style.fontFamily }}
                    className="relative z-10 flex items-center gap-1.5 font-medium text-[18px] md:text-[26px]"
                  >
                    {isSubmitting
                      ? "傳送中..."
                      : isSubmitted
                        ? "✓ 已回覆"
                        : "送出回覆"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {(showSuccessDialog || Boolean(errorMsg)) &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 w-screen h-full overflow-y-auto bg-black/65 backdrop-blur-[3px] flex items-center justify-center p-4"
            onClick={() => {
              if (errorMsg && !showSuccessDialog) {
                clearError();
              }
            }}
          >
            <div
              role={errorMsg && !showSuccessDialog ? "alertdialog" : "dialog"}
              aria-modal="true"
              aria-labelledby="rsvp-dialog-title"
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-[92vw] sm:max-w-md md:max-w-lg text-center text-[#2E251D] font-serif"
            >
              <img
                src="/images/letter-bg.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full object-fill drop-shadow-[0_20px_48px_rgba(0,0,0,0.65)]"
              />

              <div className="relative z-10 px-8 py-9 sm:px-12 sm:py-11 md:px-14 md:py-12">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-5 sm:inset-6 border border-[#8C7046]/45"
                />

                <div className="relative mx-auto mb-3.5 sm:mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center drop-shadow-[0_6px_14px_rgba(45,16,19,0.45)]">
                  <img
                    src="/images/wax-seal.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none h-full w-full object-contain"
                  />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg sm:text-xl font-bold text-[#F2E4C8]/90">
                    {errorMsg && !showSuccessDialog ? "!" : "✓"}
                  </span>
                </div>

                <h2
                  id="rsvp-dialog-title"
                  style={{ fontFamily: titleFont.style.fontFamily }}
                  className="text-[24px] md:text-[36px] md:text-3xl tracking-wider text-[#2E251D]"
                >
                  {errorMsg && !showSuccessDialog ? "無法送出回覆" : "回覆已送出"}
                </h2>

                <div
                  aria-hidden="true"
                  className="my-3 sm:my-3.5 flex items-center justify-center gap-2 text-[#8C7046]"
                >
                  <span className="h-px w-10 sm:w-14 bg-[#8C7046]/60" />
                  <span className="text-[10px]">◆</span>
                  <span className="h-px w-10 sm:w-14 bg-[#8C7046]/60" />
                </div>

                <p
                  style={{ fontFamily: titleFont.style.fontFamily }}
                  className={`mx-auto max-w-xs sm:max-w-sm text-[18px] md:text-[26px] leading-relaxed ${errorMsg && !showSuccessDialog
                      ? "text-[#8B2630]"
                      : "text-[#3D3227]"
                    }`}
                >
                  {errorMsg && !showSuccessDialog
                    ? errorMsg
                    : status === RSVP_STATUS.ACCEPT
                      ? `感謝 ${guestName.trim()}出席${selectedSessionText}，期待與您相聚！`
                      : `感謝 ${guestName.trim()}的回覆，我們心意已收到，期待未來再相見。`}
                </p>

                {errorMsg && !showSuccessDialog && sessionFeedback && (
                  <div
                    style={{ fontFamily: titleFont.style.fontFamily }}
                    className="mx-auto mt-4 max-w-xs sm:max-w-sm rounded-2xl border border-[#8C7046]/45 bg-[#EFE2C6]/65 px-4 py-3 text-left space-y-2.5"
                  >
                    <div>
                      <p className="text-[15px] md:text-[20px] font-bold text-[#8B2630]">
                        無法報名場次：
                      </p>
                      <ul className="mt-0.5 list-disc list-inside text-[15px] md:text-[20px] text-[#8B2630]">
                        {sessionFeedback.failed.map((session) => (
                          <li key={session}>
                            {SESSION_LABELS[session] ?? session}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-[#8C7046]/30 pt-2">
                      <p className="text-[15px] md:text-[20px] font-bold text-[#2F5D3A]">
                        可以報名場次：
                      </p>
                      {sessionFeedback.available.length > 0 ? (
                        <ul className="mt-0.5 list-disc list-inside text-[15px] md:text-[20px] text-[#2F5D3A]">
                          {sessionFeedback.available.map((session) => (
                            <li key={session}>
                              {SESSION_LABELS[session] ?? session}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-0.5 text-[15px] md:text-[20px] text-[#5C4B38]">
                          目前無其他可報名的場次
                        </p>
                      )}
                    </div>

                    {sessionFeedback.available.length > 0 && (
                      <p className="text-[13px] md:text-[17px] text-[#5C4B38] leading-snug pt-0.5">
                        提醒您：請取消勾選無法報名的場次，僅保留可報名場次後再重新送出。
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                  {errorMsg &&
                    !showSuccessDialog &&
                    sessionFeedback &&
                    sessionFeedback.keepableSelected.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAcceptSessions(sessionFeedback.keepableSelected);
                          setStatus(RSVP_STATUS.ACCEPT);
                          clearError();
                        }}
                        style={{ fontFamily: titleFont.style.fontFamily }}
                        className="w-full sm:w-auto px-6 py-2.5 bg-[#2F5D3A]/90 hover:bg-[#23472C] active:scale-[0.99] text-[#F2E4C8] text-[16px] md:text-[22px] tracking-[0.12em] rounded-4xl border border-[#23472C]/60 shadow-[0_4px_12px_rgba(35,71,44,0.28)] transition-all cursor-pointer"
                      >
                        僅保留可報名場次
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => {
                      if (errorMsg && !showSuccessDialog) {
                        clearError();
                      } else {
                        setShowSuccessDialog(false);
                        setIsSubmitted(true);
                      }
                    }}
                    style={{ fontFamily: titleFont.style.fontFamily }}
                    className="w-full sm:w-auto min-w-36 px-8 py-2.5 bg-[#582328]/80 hover:bg-[#43191D] active:scale-[0.99] text-[#F2E4C8] text-[18px] md:text-[26px] tracking-[0.22em] rounded-4xl border border-[#7A3238]/60 shadow-[0_4px_12px_rgba(45,16,19,0.35)] transition-all cursor-pointer"
                  >
                    {errorMsg && !showSuccessDialog ? "我知道了" : "完成"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
};
