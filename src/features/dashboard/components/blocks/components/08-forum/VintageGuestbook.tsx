"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface GuestMessage {
  id: string;
  name: string;
  relation: string | null;
  content: string;
  created_at: string;
}

function formatDisplayDate(isoString: string) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(
    2,
    "0",
  )}.${String(date.getDate()).padStart(2, "0")}`;
}

export default function VintageGuestbook({ isOpenMsg }: { isOpenMsg: boolean | string }) {
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [content, setContent] = useState("");

  // 1. SELECT：讀取留言列表
  const fetchMessages = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("99_guestbook_messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("讀取留言失敗：", error);
      setErrorMsg("目前無法載入祝福留言，請稍後再試。");
    } else {
      setMessages(data ?? []);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // 2. INSERT：新增一筆留言
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("99_guestbook_messages")
      .insert([
        {
          name: name.trim(),
          relation: relation.trim() || null,
          content: content.trim(),
        },
      ])
      .select("id, name, relation, content, created_at")
      .single();

    if (error) {
      console.error("送出留言失敗：", error);
      setErrorMsg("留言送出失敗，請檢查網路或稍後再試。");
      setIsSubmitting(false);
      return;
    }

    if (data) {
      setMessages((prev) => [data, ...prev]);
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
    setName("");
    setRelation("");
    setContent("");

    setTimeout(() => setIsSubmitted(false), 2500);
  };

  

  return (
    <section className="w-full max-w-2xl mx-auto px-4 py-8 text-[#582328] select-none text-[24px]">
      {/* 標題區 */}
      <div className="text-center mb-6">
        <h2
          className="mt-1 text-2xl sm:text-3xl font-semibold tracking-wider text-[#582328]"
          style={{ fontFamily: "caoshuFont, serif" }}
        >
          寫下給我們的祝福
        </h2>
        <svg
          viewBox="0 0 180 12"
          className="w-36 h-3 mx-auto mt-2 overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M4,6 Q30,1 55,6 T105,6 T155,6 T176,6"
            fill="none"
            stroke="#582328"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="opacity-70"
          />
        </svg>
      </div>

      {/* 手繪復古信紙表單卡片 */}
      <form
        onSubmit={handleSubmit}
        className="relative p-6 sm:p-8 bg-[#F7EEDB] shadow-[0_6px_20px_rgba(88,35,40,0.08)]"
      >
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M6,8 C130,4 270,5 394,7 C397,100 396,200 393,293 C265,296 135,295 7,292 C4,195 5,105 6,8 Z"
            fill="none"
            stroke="#582328"
            strokeWidth="1.5"
            className="opacity-75"
          />
          <path
            d="M11,13 C135,10 265,11 389,12 C391,102 390,198 388,287 C262,289 138,288 12,286 C10,195 10,102 11,13 Z"
            fill="none"
            stroke="#582328"
            strokeWidth="0.7"
            strokeDasharray="10 5"
            className="opacity-45"
          />
        </svg>

        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-[#582328] text-[#F2E4C8]text-xs tracking-widest shadow-sm border border-[#3d161a] absolute -top-4 -right-3 rotate-12"
        >
          囍
        </div>

        <div className="relative z-10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-2xl font-bold text-[#582328]/80 mb-1">
                你的名字 *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：王小明"
                style={{ fontFamily: "caoshuFont, serif" }}
                className="text-3xl w-full bg-transparent border-b border-dashed border-[#582328]/60 focus:border-solid focus:border-[#582328] py-1.5 px-1 text-[#582328] placeholder:text-[#582328]/35 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-2xl font-bold text-[#582328]/80 mb-1">
                與新人的關係（選填）
              </label>
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="例如：高中同學 / 新娘親友"
                className="text-3xl w-full bg-transparent border-b border-dashed border-[#582328]/60 focus:border-solid focus:border-[#582328] py-1.5 px-1text-sm text-[#582328] placeholder:text-[#582328]/35 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-2xl font-bold text-[#582328]/80 mb-1.5">
              想說的話 *
            </label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="在這裡寫下你的祝福或回憶..."
              style={{
                fontFamily: "caoshuFont, serif",
                backgroundImage:
                  "repeating-linear-gradient(transparent, transparent 31px, rgba(88, 35, 40, 0.22) 32px)",
                lineHeight: "32px",
              }}
              className="text-3xl w-full bg-transparent px-1.5 pt-0.5 sm:text-lg text-[#582328] placeholder:text-[#582328]/35 focus:outline-none resize-none"
            />
          </div>

          {/* {errorMsg && (
            <p className="text-centertext-xs text-[#9e1b24]">
              {errorMsg}
            </p>
          )} */}

          <div className="pt-1 flex justify-center">
            <button
              type="submit"
              disabled={isSubmitting || isSubmitted}
              className="group relative inline-flex items-center justify-center px-8 sm:px-9 py-2.5 text-[#582328]text-xs sm:text-sm tracking-[0.22em] transition-transform duration-150 hover:-rotate-1 active:scale-95 disabled:opacity-60 disabled:pointer-events-none cursor-pointer select-none"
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

              <span className="relative z-10 flex items-center gap-1.5 font-medium">
                {isSubmitting
                  ? "寄出中..."
                  : isSubmitted
                    ? "✓ 已寄出祝福"
                    : "送出留言"}
              </span>
            </button>
          </div>
        </div>
      </form>

      {/* 賓客手寫便條牆 */}
      {(isOpenMsg === "true") && (
        <div className="mt-8 space-y-4">
          {isLoading ? (
            <p className="text-2xl font-bold text-[#582328]/70 py-6">
              正在翻閱祝福便條...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-2xl font-bold text-[#582328]/70 py-6">
              還沒有留言，快來寫下第一則祝福吧！
            </p>
          ) : (
            messages.map((msg, idx) => (
              <article
                key={msg.id}
                style={{
                  borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px",
                }}
                className={`relative p-5 bg-[#F2E4C8]/85 border border-[#582328]/45 shadow-[2px_3px_0px_rgba(88,35,40,0.18)] transition-transform hover:rotate-0 ${
                  idx % 2 === 0 ? "-rotate-[0.4deg]" : "rotate-[0.4deg]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#E5CFA3]/90 border-x border-[#582328]/20 -rotate-1 pointer-events-none"
                />

                <p
                  style={{ fontFamily: "caoshuFont, serif" }}
                  className="text-base sm:text-lg leading-relaxed text-[#582328] whitespace-pre-line"
                >
                  「{msg.content}」
                </p>

                <div className="mt-3 pt-2 border-t border-dashed border-[#582328]/25 flex items-center justify-between text-xstext-[#582328]/80">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ fontFamily: "caoshuFont, serif" }}
                      className="text-sm font-semibold text-[#582328]"
                    >
                      — {msg.name}
                    </span>
                    {msg.relation && (
                      <span className="px-2 py-0.5 text-[11px] bg-[#582328]/10 rounded-full">
                        {msg.relation}
                      </span>
                    )}
                  </div>
                  <time className="tracking-wider opacity-75">
                    {formatDisplayDate(msg.created_at)}
                  </time>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
