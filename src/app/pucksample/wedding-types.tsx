import React from "react";
import { FontSizeField } from "./FontSizeField";

export type ThemeId = "latte" | "crimson_gold" | "matcha_zen";
export type FontId = "serif_tc" | "sans_modern" | "editorial_en";
export type IntroVariant = "none" | "envelope" | "curtain" | "typography_fade";
export type IntroTriggerMode = "tap_or_auto" | "tap";

export interface ThemeTokens {
  primary: string;
  secondary: string;
  surface: string;
  cardBg: string;
  text: string;
  mutedText: string;
  border: string;
  accentText: string;
}

export const THEME_PRESETS: Record<
  ThemeId,
  { label: string; tokens: ThemeTokens }
> = {
  latte: {
    label: "西式奶茶暖棕",
    tokens: {
      primary: "#8C6D53",
      secondary: "#D8C7B8",
      surface: "#FAF7F2",
      cardBg: "#FFFFFF",
      text: "#2D241E",
      mutedText: "#7A6A5E",
      border: "#E6DDD3",
      accentText: "#FFFFFF",
    },
  },
  crimson_gold: {
    label: "中式朱紅鎏金",
    tokens: {
      primary: "#9E2A2B",
      secondary: "#D4AF37",
      surface: "#FDF8F5",
      cardBg: "#FFFDFB",
      text: "#2B1414",
      mutedText: "#784C4C",
      border: "#EAD4C8",
      accentText: "#FFF9E6",
    },
  },
  matcha_zen: {
    label: "日系森綠極簡",
    tokens: {
      primary: "#4A6352",
      secondary: "#B7C9BE",
      surface: "#F6F8F6",
      cardBg: "#FFFFFF",
      text: "#1E2922",
      mutedText: "#5C6F63",
      border: "#DCE5DF",
      accentText: "#FFFFFF",
    },
  },
};

export const FONT_PRESETS: Record<
  FontId,
  { label: string; fontFamily: string }
> = {
  serif_tc: {
    label: "典雅襯線（明體感）",
    fontFamily: '"Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif',
  },
  sans_modern: {
    label: "現代無襯線（俐落）",
    fontFamily:
      '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
  },
  editorial_en: {
    label: "雜誌英文襯線",
    fontFamily:
      '"Cormorant Garamond", "Playfair Display", "Noto Serif TC", serif',
  },
};

export interface RootProps {
  themeId: ThemeId;
  fontId: FontId;
  introEnabled: boolean;
  introVariant: IntroVariant;
  introTriggerMode: IntroTriggerMode;
  introMonogram: string;
  introMonogramOffset?: TextOffset;
  introSubtitle: string;
  introSubtitleOffset?: TextOffset;
  introAutoDelaySec: number;
}
export interface HeroProps {
  variant: "full_bleed" | "polaroid" | "magazine" | "minimal";
  coverImage: string;
  coupleNames: string;
  coupleNamesOffset?: TextOffset;
  weddingDate: string;
  weddingDateOffset?: TextOffset;
}

export interface InvitationProps {
  variant: "western_center" | "chinese_vertical" | "signature";
  groomParents: string;
  groomParentsOffset?: TextOffset;
  brideParents: string;
  brideParentsOffset?: TextOffset;
  message: string;
  messageOffset?: TextOffset;
  signOff: string;
  signOffOffset?: TextOffset;
}

export interface VenueMapProps {
  variant: "classic_card" | "minimal_line" | "dark_banquet";
  dateTimeText: string;
  dateTimeOffset?: TextOffset;
  venueName: string;
  venueNameOffset?: TextOffset;
  address: string;
  addressOffset?: TextOffset;
  mapUrl: string;
}

export interface GalleryProps {
  variant: "grid_3x3" | "carousel" | "masonry";
  photosCsv: string;
}

export interface TimelineProps {
  variant: "vertical_line" | "horizontal_cards";
  countdownTarget: string;
  stepsText: string;
  stepsTextOffset?: TextOffset;
}

export interface RsvpFormProps {
  variant: "rounded_box" | "underline";
  heading: string;
  headingOffset?: TextOffset;
  subtext: string;
  subtextOffset?: TextOffset;
  defaultTableGroup: string;
}

export interface TrafficGuideProps {
  variant: "cards" | "timeline_list" | "compact_banner";
  heading: string;
  headingOffset?: TextOffset;
  transitInfo: string;
  transitInfoOffset?: TextOffset;
  parkingInfo: string;
  parkingInfoOffset?: TextOffset;
  shuttleInfo: string;
  shuttleInfoOffset?: TextOffset;
}

export interface GiftInfoProps {
  variant: "bank_card" | "minimal_note" | "split_box";
  heading: string;
  headingOffset?: TextOffset;
  description: string;
  descriptionOffset?: TextOffset;
  bankInfo: string;
  bankInfoOffset?: TextOffset;
  qrImageUrl: string;
}

export interface LoveStoryProps {
  variant: "timeline" | "editorial_cards" | "highlight_quote";
  heading: string;
  headingOffset?: TextOffset;
  quoteText: string;
  quoteTextOffset?: TextOffset;
  /** 每行格式：標題 | 時間或地點 | 故事內容 */
  milestonesText: string;
  milestonesTextOffset?: TextOffset;
}

export type WeddingBlocks = {
  Hero: HeroProps;
  Invitation: InvitationProps;
  VenueMap: VenueMapProps;
  Gallery: GalleryProps;
  Timeline: TimelineProps;
  RsvpForm: RsvpFormProps;
  TrafficGuide: TrafficGuideProps;
  GiftInfo: GiftInfoProps;
  LoveStory: LoveStoryProps;
};

export interface TextOffset {
  x: number;
  y: number;
  fontSize?: number;
}

export const DEFAULT_OFFSET: TextOffset = { x: 0, y: 0 };

export function getFontSizeStyle(offset?: TextOffset): React.CSSProperties {
  const fontSize = Number(offset?.fontSize);
  if (!Number.isFinite(fontSize) || fontSize <= 0) return {};
  return {
    fontSize: `${fontSize}px`,
  };
}

export function getOffsetStyle(offset?: TextOffset): React.CSSProperties {
  const x = Number(offset?.x) || 0;
  const y = Number(offset?.y) || 0;
  const style: React.CSSProperties = getFontSizeStyle(offset);
  if (x !== 0 || y !== 0) {
    style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
  return style;
}

export function createOffsetField(label: string, defaultFontSize = 14) {
  return {
    type: "object" as const,
    label,
    objectFields: {
      fontSize: {
        type: "custom" as const,
        label: "文字大小 (px)",
        render: ({
          value,
          onChange,
          field,
        }: {
          value?: number;
          onChange: (value: number) => void;
          field: { label?: string };
        }) => (
          <FontSizeField
            label={field.label}
            value={value}
            onChange={onChange}
            defaultSize={defaultFontSize}
          />
        ),
      },
      x: {
        type: "number" as const,
        label: "水平位移 X (px)",
        min: -120,
        max: 120,
        step: 2,
      },
      y: {
        type: "number" as const,
        label: "垂直位移 Y (px)",
        min: -120,
        max: 120,
        step: 2,
      },
    },
  };
}
