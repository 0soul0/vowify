"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@supabase/supabase-js";
import { WaxSealRsvp } from "@/features/dashboard/components/blocks/components/06-rsvp/wax-seal/WaxSealRsvp";
import { defaultTextStyles } from "@/features/dashboard/components/blocks/block.type";
import TypewriterInvitation from "@/features/dashboard/components/blocks/components/00-invitation/typewriter/TypewriterInvitation";
import VintageHero from "@/features/dashboard/components/blocks/components/01-hero-section/vintage/VintageHero";
import PolaroidMap from "@/features/dashboard/components/blocks/components/03-map/polaroid-map/PolaroidMap";
import { VintageScheduleTimeLine } from "@/features/dashboard/components/blocks/components/04-timeline/vintage-calendar/VintageScheduleTimeLine";
import SocialCards from "@/features/dashboard/components/blocks/components/05-gallery/social-cards/SocialCards";
import { SoundTogglePlayer } from "@/features/dashboard/components/untils/SoundTogglePlayer";
import { saveInvitationAction, uploadAssetAction } from "@/actions/sample";


const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  note: string;
}

export interface SocialCardItem {
  imgUrl: string;
  alt: string;
}

export interface InvitationData {
  slug?: string;
  wedding_date: string;
  music_url: string;
  typewriter_config: {
    coupleText: string;
    coupleFontSize: number;
    messageText: string;
    messageFontSize: number;
  };
  hero_config: {
    photoUrl: string;
    coupleText: string;
    coupleFontSize: number;
    messageText: string;
    messageFontSize: number;
  };
  social_cards: SocialCardItem[];
  map_config: {
    addressText: string;
    addressFontSize: number;
    captionText: string;
    captionFontSize: number;
  };
  timeline_config: {
    mainTitleText: string;
    mainTitleFontSize: number;
    items: TimelineItem[];
  };
  rsvp_config: {
    monogram: string;
    replyByText: string;
    replyByFontSize: number;
  };
}

export const INITIAL_DATA: InvitationData = {
  slug: "",
  wedding_date: "2027-03-20T15:00:00+08:00",
  music_url: "/music/waltz.mp3",
  typewriter_config: {
    coupleText: "bfdb & bfd",
    coupleFontSize: 40,
    messageText:
      "時光流轉，愛意如初。謹訂於良辰吉時敬備喜酌，誠摯邀請您蒞臨見證，與我們共度這段溫柔而珍貴的時刻。",
    messageFontSize: 20,
  },
  hero_config: {
    photoUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
    coupleText: "劉宏翊 & 陳興",
    coupleFontSize: 40,
    messageText:
      "歲月更迭，愛卻因主而常存。願在神的恩典與見證中，攜手走入婚姻的盟約。謹備薄酌，誠摯邀請您蒞臨祝福，一同見證這份蒙福的愛與溫柔時光。",
    messageFontSize: 20,
  },
  social_cards: [
    {
      imgUrl:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
      alt: "Mountain valley landscape",
    },
    {
      imgUrl:
        "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=80",
      alt: "City skyline at night",
    },
    {
      imgUrl:
        "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80",
      alt: "Misty forest trees",
    },
    {
      imgUrl:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
      alt: "Tropical ocean shore",
    },
  ],
  map_config: {
    addressText: "242新北市新莊區昌平里中央路469號",
    addressFontSize: 15,
    captionText: "新莊典華 · S1樓",
    captionFontSize: 20,
  },
  timeline_config: {
    mainTitleText: "新莊典華 · S1樓",
    mainTitleFontSize: 35,
    items: [
      {
        id: "1",
        time: "15:00",
        title: "證婚",
        note: "14:40 開放迎賓入座，備有冰涼花果茶",
      },
      {
        id: "2",
        time: "16:30",
        title: "雞尾酒",
        note: "自由交流、拍立得紀念留影與精緻茶點",
      },
      {
        id: "3",
        time: "19:00",
        title: "晚宴",
        note: "18:45 開放入席，敬備佳餚與現場爵士演奏",
      },
    ],
  },
  rsvp_config: {
    monogram: "H&S",
    replyByText: "敬請於 2027 年 03 月 13 日前回覆",
    replyByFontSize: 20,
  },
};

function mergeInvitationData(
  raw?: Partial<InvitationData> | null,
  fallbackSlug?: string
): InvitationData {
  if (!raw) {
    return { ...INITIAL_DATA, slug: fallbackSlug ?? "" };
  }
  return {
    slug: raw.slug ?? fallbackSlug ?? "",
    wedding_date: raw.wedding_date ?? INITIAL_DATA.wedding_date,
    music_url: raw.music_url ?? INITIAL_DATA.music_url,
    typewriter_config: {
      ...INITIAL_DATA.typewriter_config,
      ...(raw.typewriter_config ?? {}),
    },
    hero_config: {
      ...INITIAL_DATA.hero_config,
      ...(raw.hero_config ?? {}),
    },
    social_cards:
      Array.isArray(raw.social_cards) && raw.social_cards.length > 0
        ? raw.social_cards
        : INITIAL_DATA.social_cards,
    map_config: {
      ...INITIAL_DATA.map_config,
      ...(raw.map_config ?? {}),
    },
    timeline_config: {
      ...INITIAL_DATA.timeline_config,
      ...(raw.timeline_config ?? {}),
      items:
        Array.isArray(raw.timeline_config?.items) &&
        raw.timeline_config.items.length > 0
          ? raw.timeline_config.items
          : INITIAL_DATA.timeline_config.items,
    },
    rsvp_config: {
      ...INITIAL_DATA.rsvp_config,
      ...(raw.rsvp_config ?? {}),
    },
  };
}

export default function InvitationClient({
  initialSlug = "",
  initialData,
}: {
  initialSlug?: string;
  initialData?: Partial<InvitationData> | null;
}) {
  const router = useRouter();
  const [isTypewriterDone, setIsTypewriterDone] = useState(true);
  const [data, setData] = useState<InvitationData>(() =>
    mergeInvitationData(initialData, initialSlug)
  );
  const [slugInput, setSlugInput] = useState<string>(
    initialData?.slug || initialSlug || ""
  );
  const [isEditorOpen, setIsEditorOpen] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  const handleSaveToSupabase = async () => {
    const cleanSlug = slugInput.trim();
    if (!cleanSlug) {
      alert("請先填寫喜帖 Slug 再儲存！");
      return;
    }

    setIsSaving(true);
    try {
      const payload: InvitationData = {
        ...data,
        slug: cleanSlug,
      };
      const result = await saveInvitationAction(cleanSlug, payload);
      if (result.success) {
        setData(payload);
        router.replace(`/invite/edit?slug=${encodeURIComponent(cleanSlug)}`);
        alert(`已成功儲存至 Supabase（slug: ${cleanSlug}）！`);
      } else {
        alert("儲存失敗：" + result.error);
      }
    } catch {
      alert("儲存時發生未預期的錯誤");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "hero" | "card",
    cardIndex?: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const key = target === "hero" ? "hero" : `card-${cardIndex}`;
    setUploadingTarget(key);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "photos");

    try {
      const result = await uploadAssetAction(formData);
      if (!result.success || !result.url) {
        throw new Error(result.error || "圖片上傳失敗");
      }

      if (target === "hero") {
        setData((prev) => ({
          ...prev,
          hero_config: { ...prev.hero_config, photoUrl: result.url! },
        }));
      } else if (target === "card" && typeof cardIndex === "number") {
        setData((prev) => {
          const nextCards = [...prev.social_cards];
          nextCards[cardIndex] = { ...nextCards[cardIndex], imgUrl: result.url! };
          return { ...prev, social_cards: nextCards };
        });
      }
      alert("圖片已上傳，請記得按「儲存至 Supabase」！");
    } catch (err: any) {
      alert("圖片上傳失敗：" + err.message);
    } finally {
      setUploadingTarget(null);
      e.target.value = "";
    }
  };

  // 直接從瀏覽器上傳 MP3 至 Supabase Storage，避免 Next.js Server Action 大小/網路限制
  const handleMp3Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isMp3 =
      file.type === "audio/mpeg" ||
      file.type === "audio/mp3" ||
      file.name.toLowerCase().endsWith(".mp3");

    if (!isMp3) {
      alert("請選擇 MP3 檔案（.mp3）");
      e.target.value = "";
      return;
    }

    setUploadingTarget("mp3");

    try {
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "mp3";
      const filePath = `music/${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 8)}.${fileExt}`;

      const { error: uploadError } = await supabaseClient.storage
        .from("wedding-photos")
        .upload(filePath, file, {
          contentType: file.type || "audio/mpeg",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicUrlData } = supabaseClient.storage
        .from("wedding-photos")
        .getPublicUrl(filePath);

      setData((prev) => ({
        ...prev,
        music_url: publicUrlData.publicUrl,
      }));
      alert("MP3 已上傳，請記得按「儲存至 Supabase」！");
    } catch (err: any) {
      alert("MP3 上傳失敗：" + (err?.message || "Failed to fetch"));
    } finally {
      setUploadingTarget(null);
      e.target.value = "";
    }
  };

  const addSocialCard = () => {
    setData((prev) => ({
      ...prev,
      social_cards: [
        ...prev.social_cards,
        {
          imgUrl:
            "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
          alt: `相片 ${prev.social_cards.length + 1}`,
        },
      ],
    }));
  };

  const updateSocialCardAlt = (index: number, alt: string) => {
    setData((prev) => {
      const nextCards = [...prev.social_cards];
      nextCards[index] = { ...nextCards[index], alt };
      return { ...prev, social_cards: nextCards };
    });
  };

  const removeSocialCard = (index: number) => {
    setData((prev) => ({
      ...prev,
      social_cards: prev.social_cards.filter((_, idx) => idx !== index),
    }));
  };

  const updateTimelineItem = (
    index: number,
    field: keyof TimelineItem,
    value: string
  ) => {
    setData((prev) => {
      const nextItems = [...prev.timeline_config.items];
      nextItems[index] = { ...nextItems[index], [field]: value };
      return {
        ...prev,
        timeline_config: { ...prev.timeline_config, items: nextItems },
      };
    });
  };

  const addTimelineItem = () => {
    setData((prev) => ({
      ...prev,
      timeline_config: {
        ...prev.timeline_config,
        items: [
          ...prev.timeline_config.items,
          {
            id: Date.now().toString(),
            time: "20:00",
            title: "新行程",
            note: "請輸入行程備註",
          },
        ],
      },
    }));
  };

  const removeTimelineItem = (index: number) => {
    setData((prev) => ({
      ...prev,
      timeline_config: {
        ...prev.timeline_config,
        items: prev.timeline_config.items.filter((_, idx) => idx !== index),
      },
    }));
  };

  const weddingDateValue = data?.wedding_date
    ? new Date(data.wedding_date).toString()
    : new Date(INITIAL_DATA.wedding_date).toString();

  return (
    <div className="relative min-h-screen w-full">
      {isEditorOpen ? (
        <aside className="fixed top-0 right-0 z-[55] h-dvh w-full max-w-[28rem] overflow-y-auto bg-stone-50 p-6 font-sans text-stone-800 shadow-2xl border-l border-stone-200">
          <div className="flex items-center justify-between border-b pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold">編輯喜帖</h2>
              <p className="text-xs text-stone-500">
                {slugInput.trim()
                  ? `slug: ${slugInput.trim()}`
                  : "未指定 slug（使用預設值）"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveToSupabase}
                disabled={isSaving || uploadingTarget !== null}
                className="rounded bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
              >
                {isSaving ? "儲存中..." : "儲存至 Supabase"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="rounded border border-stone-300 bg-white px-2.5 py-2 text-xs text-stone-600 hover:bg-stone-100"
              >
                收合
              </button>
            </div>
          </div>

          <div className="space-y-6 pb-20">
            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <h3 className="font-semibold text-amber-900">0. 喜帖 Slug 設定</h3>
              <div>
                <label className="block text-xs text-stone-500">
                  Slug（按「儲存至 Supabase」時一併儲存）
                </label>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  placeholder="例如：hongyi-xing-2027"
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <h3 className="font-semibold text-amber-900">1. 主視覺與婚禮時間</h3>
              <div>
                <label className="block text-xs text-stone-500">新人姓名</label>
                <input
                  type="text"
                  value={data.hero_config.coupleText}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      hero_config: {
                        ...prev.hero_config,
                        coupleText: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-stone-500">婚禮日期時間</label>
                <input
                  type="datetime-local"
                  value={data.wedding_date.slice(0, 16)}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      wedding_date: new Date(e.target.value).toISOString(),
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-stone-500">主視覺婚紗照</label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingTarget !== null}
                  onChange={(e) => handlePhotoUpload(e, "hero")}
                  className="mt-1 block w-full text-xs"
                />
                {uploadingTarget === "hero" && (
                  <p className="mt-1 text-xs text-amber-700">主視覺圖片上傳中...</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-stone-500">邀請內文</label>
                <textarea
                  rows={3}
                  value={data.hero_config.messageText}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      hero_config: {
                        ...prev.hero_config,
                        messageText: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <h3 className="font-semibold text-amber-900">2. 背景音樂 (MP3)</h3>
              <div>
                <label className="block text-xs text-stone-500">
                  選擇 MP3 檔案上傳
                </label>
                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  disabled={uploadingTarget !== null}
                  onChange={handleMp3Upload}
                  className="mt-1 block w-full text-xs"
                />
                {uploadingTarget === "mp3" && (
                  <p className="mt-1 text-xs text-amber-700">MP3 上傳中...</p>
                )}
              </div>
              {data.music_url && (
                <div className="space-y-1">
                  <p className="truncate text-xs text-stone-500">
                    目前音檔：{data.music_url}
                  </p>
                  <audio controls src={data.music_url} className="w-full h-9" />
                </div>
              )}
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-amber-900">3. SocialCards 相片</h3>
                <button
                  type="button"
                  onClick={addSocialCard}
                  className="rounded bg-stone-200 px-2.5 py-1 text-xs hover:bg-stone-300"
                >
                  + 新增卡片
                </button>
              </div>
              <div className="space-y-3">
                {data.social_cards.map((card, idx) => (
                  <div
                    key={`${idx}-${card.imgUrl}`}
                    className="space-y-2 rounded border bg-stone-50 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-stone-600">
                        卡片 #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSocialCard(idx)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        刪除
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <img
                        src={card.imgUrl}
                        alt={card.alt}
                        className="h-14 w-14 rounded object-cover border"
                      />
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingTarget !== null}
                          onChange={(e) => handlePhotoUpload(e, "card", idx)}
                          className="block w-full text-xs"
                        />
                        {uploadingTarget === `card-${idx}` && (
                          <p className="mt-1 text-xs text-amber-700">
                            圖片上傳中...
                          </p>
                        )}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={card.alt}
                      onChange={(e) => updateSocialCardAlt(idx, e.target.value)}
                      placeholder="相片說明文字"
                      className="w-full rounded border bg-white p-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <h3 className="font-semibold text-amber-900">4. 婚宴地點</h3>
              <div>
                <label className="block text-xs text-stone-500">場地名稱</label>
                <input
                  type="text"
                  value={data.map_config.captionText}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      map_config: {
                        ...prev.map_config,
                        captionText: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-stone-500">詳細地址</label>
                <input
                  type="text"
                  value={data.map_config.addressText}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      map_config: {
                        ...prev.map_config,
                        addressText: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-amber-900">5. 流程時間軸</h3>
                <button
                  type="button"
                  onClick={addTimelineItem}
                  className="rounded bg-stone-200 px-2 py-1 text-xs hover:bg-stone-300"
                >
                  + 新增行程
                </button>
              </div>
              {data.timeline_config.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded border bg-stone-50 p-2.5"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) =>
                        updateTimelineItem(idx, "time", e.target.value)
                      }
                      className="w-20 rounded border bg-white p-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateTimelineItem(idx, "title", e.target.value)
                      }
                      className="flex-1 rounded border bg-white p-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeTimelineItem(idx)}
                      className="px-2 text-xs text-red-600 hover:underline"
                    >
                      刪除
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) =>
                      updateTimelineItem(idx, "note", e.target.value)
                    }
                    className="w-full rounded border bg-white p-1.5 text-xs"
                  />
                </div>
              ))}
            </section>

            <section className="space-y-3 rounded-lg bg-white p-4 shadow-sm border">
              <h3 className="font-semibold text-amber-900">6. RSVP 設定</h3>
              <div>
                <label className="block text-xs text-stone-500">火漆印章縮寫</label>
                <input
                  type="text"
                  maxLength={5}
                  value={data.rsvp_config.monogram}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      rsvp_config: {
                        ...prev.rsvp_config,
                        monogram: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-stone-500">回覆截止提示</label>
                <input
                  type="text"
                  value={data.rsvp_config.replyByText}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      rsvp_config: {
                        ...prev.rsvp_config,
                        replyByText: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full rounded border p-2 text-sm"
                />
              </div>
            </section>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setIsEditorOpen(true)}
          className="fixed top-1/2 right-0 z-[60] -translate-y-1/2 rounded-l-xl bg-amber-900 px-3 py-4 font-sans text-xs font-medium text-amber-50 shadow-xl hover:bg-amber-800"
          style={{ writingMode: "vertical-rl" }}
        >
          ✎ 展開編輯器
        </button>
      )}

      <main
        style={{ fontFamily: "caoshuFont" }}
        className={`min-h-screen w-full transition-[padding] duration-200 ${
          isEditorOpen ? "md:pr-[28rem]" : "md:pr-0"
        }`}
      >
        <AnimatePresence>
          {!isTypewriterDone && (
            <motion.div
              key="typewriter-overlay"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-50 h-dvh w-full overflow-hidden min-h-screen"
            >
              <TypewriterInvitation
                key="typewriter"
                invitationConfig={{
                  onComplete: () => setIsTypewriterDone(true),
                }}
                heroConfig={{
                  displayCoupleStyles: {
                    ...defaultTextStyles,
                    text: data.typewriter_config.coupleText,
                    fontSize: data.typewriter_config.coupleFontSize,
                  },
                  invitationMessageStyles: {
                    ...defaultTextStyles,
                    text: data.typewriter_config.messageText,
                    fontSize: data.typewriter_config.messageFontSize,
                  },
                }}
              >
                <VintageHero />
              </TypewriterInvitation>
            </motion.div>
          )}

          <main className="pb-10">
            <SoundTogglePlayer src={data.music_url} />

            <VintageHero
              heroConfig={{
                photoUrl: data.hero_config.photoUrl,
                targetDate: weddingDateValue,
                displayCoupleStyles: {
                  ...defaultTextStyles,
                  text: data.hero_config.coupleText,
                  fontSize: data.hero_config.coupleFontSize,
                },
                invitationMessageStyles: {
                  ...defaultTextStyles,
                  text: data.hero_config.messageText,
                  fontSize: data.hero_config.messageFontSize,
                },
              }}
            />

            <SocialCards cards={data.social_cards} />

            <PolaroidMap
              is3d={"false"}
              mapConfig={{
                queryStyles: {
                  ...defaultTextStyles,
                  text: data.map_config.addressText,
                  fontSize: data.map_config.addressFontSize,
                },
                captionStyles: {
                  ...defaultTextStyles,
                  text: data.map_config.captionText,
                  fontSize: data.map_config.captionFontSize,
                },
              }}
            />

            <VintageScheduleTimeLine
              timeLineConfig={{
                mainTitleStyles: {
                  ...defaultTextStyles,
                  text: data.timeline_config.mainTitleText,
                  fontSize: data.timeline_config.mainTitleFontSize,
                },
                targetDate: weddingDateValue,
                items: data.timeline_config.items,
              }}
            />

            <WaxSealRsvp
              rsvpConfig={{
                monogram: data.rsvp_config.monogram,
                replyByTextStyle: {
                  ...defaultTextStyles,
                  text: data.rsvp_config.replyByText,
                  fontSize: data.rsvp_config.replyByFontSize,
                },
              }}
            />
          </main>
        </AnimatePresence>
      </main>
    </div>
  );
}
