
// #region Constants

export const DASHBOARD_TABS = {
  OVERVIEW: "overview",
  EDITOR: "editor",
  GUESTS: "guests",
  SEATING: "seating",
} as const;

// #endregion

// #region type

export type DashboardTab = (typeof DASHBOARD_TABS)[keyof typeof DASHBOARD_TABS];

export type AttendanceStatus = "attending" | "declined" | "pending";

export type SectionKey =
  | "cover"
  | "venue"
  | "story"
  | "gallery"
  | "rsvp"
  | "audio";

export interface Guest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  status: AttendanceStatus;
  attendeesCount: number; // 包含賓客本人與攜伴人數
  isVegetarian: boolean;
  vegetarianCount?: number;
  needBabyChair: boolean;
  babyChairCount?: number;
  relation: "groom" | "bride" | "mutual" | "family";
  tableNumber?: string;
  message?: string;
  createdAt: string;
}

export interface LoveStoryMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption?: string;
}

export interface InvitationConfig {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  groomName: string;
  brideName: string;
  weddingDate: string; // YYYY-MM-DD
  weddingTime: string; // HH:mm
  weddingVenue: string;
  banquetHall: string;
  address: string;
  googleMapUrl: string;
  coverPhotoUrl: string;
  coverQuote: string;
  themeStyle: "champagne" | "forest" | "rose" | "minimal";
  storyTitle: string;
  storyDescription: string;
  milestones: LoveStoryMilestone[];
  gallery: GalleryPhoto[];
  musicUrl: string;
  musicTitle: string;
  musicAutoPlay: boolean;
  rsvpDeadline: string;
  rsvpNotice: string;
  allowPlusOne: boolean;
  allowBabyChair: boolean;
  sectionOrder?: SectionKey[];
  hiddenSections?: SectionKey[];
}

export interface WeddingProject {
  id: string;
  title: string;
  groomName: string;
  brideName: string;
  weddingDate: string;
  weddingVenue: string;
  coverPhotoUrl: string;
  isPublished: boolean;
  slug: string;
  invitationConfig: InvitationConfig;
  guests: Guest[];
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: "success" | "info" | "error";
}


// #endregion