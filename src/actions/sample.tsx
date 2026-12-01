"use server";

import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export type GuestStatus = "attending" | "declined" | string;

export interface SubmitGuestSampleInput {
  name: string;
  status: GuestStatus;
  guestCount?: number;
  dietary: string;
}

export interface GuestSampleRecord {
  id: number;
  name: string;
  status: string;
  guest_count: number;
  created_at: string;
}

export interface SubmitGuestSampleResult {
  ok: boolean;
  error?: string;
  data?: GuestSampleRecord;
}

export async function submitGuestSample(
  name: SubmitGuestSampleInput["name"],
  status: SubmitGuestSampleInput["status"],
  guestCount: SubmitGuestSampleInput["guestCount"] = 1,
  dietary: SubmitGuestSampleInput["dietary"],
): Promise<SubmitGuestSampleResult> {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return { ok: false, error: "請填寫賓客姓名" };
  }

  const normalizedCount =
    typeof guestCount === "number" && Number.isFinite(guestCount)
      ? Math.max(0, Math.floor(guestCount))
      : 1;

  const { data, error } = await supabase
    .from("99_vowify_guset_sample")
    .insert({
      name: trimmedName,
      status,
      guest_count: normalizedCount,
      dietary,
    })
    .select("id, name, status, guest_count, created_at")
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

    return { ok: true, data: data, error:"" };
  } catch (err) {
    return { ok: false, error: err };
  }
}
