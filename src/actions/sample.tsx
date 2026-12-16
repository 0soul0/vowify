"use server";


import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export type GuestStatus = "attending" | "declined" | string;

export interface SubmitGuestSampleInput {
  name: string;
  status: GuestStatus;
  guestCount?: number;
  dietary: string;
  message: string;
  sessions: string[];
  relationship?: string;
  adultCount?: number;
  childCount?: number;
  toddlerCount?: number;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  icon: string;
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

export interface GuestSampleRecord {
  id: number;
  name: string;
  status: string;
  guest_count: number;
  created_at: string;
  dietary?: string | null;
  message?: string | null;
  sessions?: string | null;
  relationship?: string | null;
  adult_count?: number | null;
  child_count?: number | null;
  toddler_count?: number | null;
}

export interface SubmitGuestSampleResult {
  ok: boolean;
  error?: string;
  data?: GuestSampleRecord;
}

const normalizeCount = (value: number | undefined, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;

export async function submitGuestSample(
  name: SubmitGuestSampleInput["name"],
  status: SubmitGuestSampleInput["status"],
  guestCount: SubmitGuestSampleInput["guestCount"] = 1,
  dietary: SubmitGuestSampleInput["dietary"],
  message: SubmitGuestSampleInput["message"],
  sessions: SubmitGuestSampleInput["sessions"],
  relationship?: SubmitGuestSampleInput["relationship"],
  adultCount: SubmitGuestSampleInput["adultCount"] = 0,
  childCount: SubmitGuestSampleInput["childCount"] = 0,
  toddlerCount: SubmitGuestSampleInput["toddlerCount"] = 0,
): Promise<SubmitGuestSampleResult> {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return { ok: false, error: "請填寫賓客姓名" };
  }

  const normalizedCount = normalizeCount(guestCount, 1);
  const normalizedAdultCount = normalizeCount(adultCount, 0);
  const normalizedChildCount = normalizeCount(childCount, 0);
  const normalizedToddlerCount = normalizeCount(toddlerCount, 0);

  const { data, error } = await supabase
    .from("99_vowify_guset_sample")
    .insert({
      name: trimmedName,
      status,
      guest_count: normalizedCount,
      dietary,
      message,
      sessions,
      relationship: relationship?.trim() || null,
      adult_count: normalizedAdultCount,
      child_count: normalizedChildCount,
      toddler_count: normalizedToddlerCount,
    })
    .select("*")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, data: data };
}

export async function getGusetSample() {
  try {
    const { data, error } = await supabase
      .from("99_vowify_guset_sample")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, data: data, error: "" };
  } catch (err) {
    return { ok: false, error: err };
  }
}

const TABLE_NAME = "99_wedding_invitations";

// 根據 slug 取得喜帖資料；若無 slug 或查無資料則回傳 null（由前端使用預設值）
export async function getInvitationBySlugAction(slug?: string | null) {
  const cleanSlug = slug?.trim();
  if (!cleanSlug) return null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("*")
    .eq("slug", cleanSlug)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as InvitationData & { slug: string };
}

// 儲存或更新喜帖資料（包含 slug）
export async function saveInvitationAction(
  slug: string,
  payload: InvitationData,
) {
  try {
    const cleanSlug = slug?.trim();
    if (!cleanSlug) {
      return { success: false, error: "請先輸入喜帖 Slug" };
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .upsert(
        {
          slug: cleanSlug,
          wedding_date: payload.wedding_date,
          music_url: payload.music_url,
          typewriter_config: payload.typewriter_config,
          hero_config: payload.hero_config,
          social_cards: payload.social_cards,
          map_config: payload.map_config,
          timeline_config: payload.timeline_config,
          rsvp_config: payload.rsvp_config,
        },
        { onConflict: "slug" },
      )
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/invite/edit");

    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "儲存至 Supabase 失敗",
    };
  }
}

// 上傳圖片或 MP3 至 Supabase Storage
export async function uploadAssetAction(formData: FormData) {
  try {
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "photos";

    if (!file || file.size === 0) {
      return { success: false, error: "未選擇檔案" };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileExt = file.name.split(".").pop() || "bin";
    const fileName = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}.${fileExt}`;

    const { error } = await supabase.storage
      .from("wedding-photos")
      .upload(fileName, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (error) throw error;

    const { data: publicUrlData } = supabase.storage
      .from("wedding-photos")
      .getPublicUrl(fileName);

    return { success: true, url: publicUrlData.publicUrl };
  } catch (err: any) {
    return { success: false, error: err?.message || "檔案上傳失敗" };
  }
}
