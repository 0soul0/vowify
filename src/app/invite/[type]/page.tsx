"use client";

import { useEffect, useState, use } from "react";
import { AnimatePresence, motion } from "framer-motion";
import localFont from "next/font/local";

import { defaultTextStyles } from "@/features/dashboard/components/blocks/block.type";
import TypewriterInvitation from "@/features/dashboard/components/blocks/components/00-invitation/typewriter/TypewriterInvitation";
import VintageHero from "@/features/dashboard/components/blocks/components/01-hero-section/vintage/VintageHero";
import PolaroidMap from "@/features/dashboard/components/blocks/components/03-map/polaroid-map/PolaroidMap";
import { VintageScheduleTimeLine } from "@/features/dashboard/components/blocks/components/04-timeline/vintage-calendar/VintageScheduleTimeLine";
import SocialCards from "@/features/dashboard/components/blocks/components/05-gallery/social-cards/SocialCards";
import { WaxSealRsvp } from "@/features/dashboard/components/blocks/components/06-rsvp/wax-seal/WaxSealRsvp";
import { SoundTogglePlayer } from "@/features/dashboard/components/untils/SoundTogglePlayer";
import { getInvitationBySlugAction } from "@/actions/sample";

const caoshuFont = localFont({
  src: "../../../../public/fonts/caoshu.ttf",
  display: "swap",
  variable: "--font-caoshu",
});

const DEFAULT_WEDDING_DATE = "2027-03-27T17:30:00+08:00";

const DEFAULT_SCHEDULE_BY_TYPE = (type: string) => {
  if (type === "wedding") {
    return [
      {
        id: "1",
        time: "17:30",
        title: "證婚",
        note: "17:10 開放迎賓入座，於暮色微光中共同見證愛的誓約",
      },
      {
        id: "2",
        time: "18:00",
        title: "晚宴",
        note: "17:50 開放迎賓入席，席前備有微醺飲品與精緻小點",
      },
      {
        id: "3",
        time: "19:00",
        title: "晚宴",
        note: "18:45 開放入席，敬備佳餚與現場爵士演奏",
      },
      {
        id: "4",
        time: "21:00",
        title: "結束晚宴",
        note: "宴席圓滿落幕，感謝您的蒞臨祝福，敬祝歸途平安順心",
      },
    ];
  }

  return [
    {
      id: "1",
      time: "13:30",
      title: "證婚聚會",
      note: "開放迎賓入座，備有精緻茶點，敬邀一同見證神聖盟約",
    },
    {
      id: "2",
      time: "15:00",
      title: "拍照",
      note: "與摯愛親友合影留念，定格這段溫柔而珍貴的午後時光",
    },
  ];
};

const DEFAULT_SOCIAL_CARDS = [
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
  {
    imgUrl:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
    alt: "Starry night mountain",
  },
  {
    imgUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    alt: "Golden hour road",
  },
  {
    imgUrl:
      "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=900&q=80",
    alt: "Calm lake reflection",
  },
  {
    imgUrl:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80",
    alt: "Morning fog over hills",
  },
];

interface InvitationRecord {
  slug?: string;
  wedding_date?: string;
  music_url?: string;
  typewriter_config?: {
    coupleText?: string;
    coupleFontSize?: number;
    messageText?: string;
    messageFontSize?: number;
  };
  hero_config?: {
    photoUrl?: string;
    coupleText?: string;
    coupleFontSize?: number;
    messageText?: string;
    messageFontSize?: number;
  };
  social_cards?: Array<{ imgUrl: string; alt: string }>;
  map_config?: {
    addressText?: string;
    addressFontSize?: number;
    captionText?: string;
    captionFontSize?: number;
  };
  timeline_config?: {
    mainTitleText?: string;
    mainTitleFontSize?: number;
    items?: Array<{ id: string; time: string; title: string; note: string }>;
  };
  rsvp_config?: {
    monogram?: string;
    replyByText?: string;
    replyByFontSize?: number;
  };
}

interface InvitationViewState {
  weddingDate: string;
  musicUrl: string;
  typewriterCoupleText: string;
  typewriterCoupleFontSize: number;
  typewriterMessageText: string;
  typewriterMessageFontSize: number;
  heroPhotoUrl: string;
  heroCoupleText: string;
  heroCoupleFontSize: number;
  heroMessageText: string;
  heroMessageFontSize: number;
  cards: Array<{ imgUrl: string; alt: string }>;
  mapAddressText: string;
  mapAddressFontSize: number;
  mapCaptionText: string;
  mapCaptionFontSize: number;
  scheduleTitleText: string;
  scheduleTitleFontSize: number;
  schedule: Array<{ id: string; time: string; title: string; note: string }>;
  rsvpMonogram: string;
  rsvpReplyByText: string;
  rsvpReplyByFontSize: number;
}

function buildInvitationView(
  record: InvitationRecord | null | undefined,
  inviteSlug: string
): InvitationViewState {
  return {
    weddingDate: record?.wedding_date || DEFAULT_WEDDING_DATE,
    musicUrl: record?.music_url || "/music/waltz.mp3",
    typewriterCoupleText:
      record?.typewriter_config?.coupleText ||
      record?.hero_config?.coupleText ||
      "bfdb & bfd2",
    typewriterCoupleFontSize: record?.typewriter_config?.coupleFontSize || 40,
    typewriterMessageText:
      record?.typewriter_config?.messageText ||
      record?.hero_config?.messageText ||
      "時光流轉，愛意如初。謹訂於良辰吉時敬備喜酌，誠摯邀請您蒞臨見證，與我們共度這段溫柔而珍貴的時刻。",
    typewriterMessageFontSize:
      record?.typewriter_config?.messageFontSize || 20,
    heroPhotoUrl:
      record?.hero_config?.photoUrl ||
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
    heroCoupleText: record?.hero_config?.coupleText || "劉宏翊 & 陳興",
    heroCoupleFontSize: record?.hero_config?.coupleFontSize || 40,
    heroMessageText:
      record?.hero_config?.messageText ||
      "歲月更迭，愛卻因主而常存。願在神的恩典與見證中，攜手走入婚姻的盟約。謹備薄酌，誠摯邀請您蒞臨祝福，一同見證這份蒙福的愛與溫柔時光。",
    heroMessageFontSize: record?.hero_config?.messageFontSize || 20,
    cards:
      Array.isArray(record?.social_cards) && record.social_cards.length > 0
        ? record.social_cards
        : DEFAULT_SOCIAL_CARDS,
    mapAddressText:
      record?.map_config?.addressText || "242新北市新莊區昌平里中央路469號",
    mapAddressFontSize: record?.map_config?.addressFontSize || 15,
    mapCaptionText: record?.map_config?.captionText || "新莊典華 · S1樓",
    mapCaptionFontSize: record?.map_config?.captionFontSize || 20,
    scheduleTitleText:
      record?.timeline_config?.mainTitleText || "新莊典華 · S1樓",
    scheduleTitleFontSize: record?.timeline_config?.mainTitleFontSize || 35,
    schedule:
      Array.isArray(record?.timeline_config?.items) &&
      record.timeline_config.items.length > 0
        ? record.timeline_config.items
        : DEFAULT_SCHEDULE_BY_TYPE(inviteSlug),
    rsvpMonogram: record?.rsvp_config?.monogram || "H&S",
    rsvpReplyByText:
      record?.rsvp_config?.replyByText || "敬請於 2027 年 03 月 13 日前回覆",
    rsvpReplyByFontSize: record?.rsvp_config?.replyByFontSize || 20,
  };
}

const Text = ({ params }: { params: Promise<{ type: string }> }) => {
  const [isTypewriterDone, setIsTypewriterDone] = useState(false);
  const { type } = use(params);
  const inviteSlug = decodeURIComponent(type);

  const [invitationView, setInvitationView] = useState<InvitationViewState>(() =>
    buildInvitationView(null, inviteSlug)
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchInvitation() {
      setIsLoading(true);
      try {
        const data = await getInvitationBySlugAction(inviteSlug);
        if (!active) return;
        setInvitationView(
          buildInvitationView(data as InvitationRecord | null, inviteSlug)
        );
      } catch (error) {
        if (!active) return;
        console.error("透過 getInvitationBySlugAction 讀取喜帖失敗:", error);
        setInvitationView(buildInvitationView(null, inviteSlug));
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchInvitation();

    return () => {
      active = false;
    };
  }, [inviteSlug]);

  if (isLoading) {
    return (
      <main
        className={`${caoshuFont.variable} flex min-h-screen w-full items-center justify-center bg-[#E8DEC8] text-stone-700`}
        style={{ fontFamily: caoshuFont.style.fontFamily }}
      >
        載入喜帖資料中...
      </main>
    );
  }

  const {
    weddingDate,
    musicUrl,
    typewriterCoupleText,
    typewriterCoupleFontSize,
    typewriterMessageText,
    typewriterMessageFontSize,
    heroPhotoUrl,
    heroCoupleText,
    heroCoupleFontSize,
    heroMessageText,
    heroMessageFontSize,
    cards,
    mapAddressText,
    mapAddressFontSize,
    mapCaptionText,
    mapCaptionFontSize,
    scheduleTitleText,
    scheduleTitleFontSize,
    schedule,
    rsvpMonogram,
    rsvpReplyByText,
    rsvpReplyByFontSize,
  } = invitationView;

  const typewriterKey = `typewriter-${inviteSlug}-${typewriterCoupleText}-${typewriterMessageText}`;

  return (
    <>
      <main
        className={`${caoshuFont.variable} min-h-screen w-full`}
        style={{ fontFamily: caoshuFont.style.fontFamily }}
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
                key={typewriterKey}
                invitationConfig={{
                  onComplete: () => setIsTypewriterDone(true),
                }}
                heroConfig={{
                  displayCoupleStyles: {
                    ...defaultTextStyles,
                    text: heroCoupleText,
                    fontSize: typewriterCoupleFontSize,
                  },
                  invitationMessageStyles: {
                    ...defaultTextStyles,
                    text: heroMessageText,
                    fontSize: typewriterMessageFontSize,
                  },
                }}
              >
                <VintageHero/>
              </TypewriterInvitation>
            </motion.div>
          )}
          {isTypewriterDone && (
            <main className="pb-10">
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 w-screen h-dvh z-0 overflow-hidden"
                style={{
                  backgroundColor: "#E8DEC8",
                  backgroundImage: `
      radial-gradient(circle at 50% 45%, rgba(250, 244, 230, 0.55) 0%, rgba(218, 202, 174, 0.45) 60%, rgba(162, 138, 102, 0.65) 100%),
      radial-gradient(circle at 12% 18%, rgba(145, 115, 76, 0.22) 0%, transparent 38%),
      radial-gradient(circle at 88% 82%, rgba(130, 100, 62, 0.26) 0%, transparent 42%),
      radial-gradient(circle at 82% 15%, rgba(155, 125, 84, 0.16) 0%, transparent 30%)
    `,
                }}
              >
                {/* 粗糙紙張顆粒紋理 */}
                <svg
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full opacity-[0.38] mix-blend-multiply"
                >
                  <filter id="xuan-paper-grain">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.85"
                      numOctaves="4"
                      stitchTiles="stitch"
                    />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <rect
                    width="100%"
                    height="100%"
                    filter="url(#xuan-paper-grain)"
                  />
                </svg>

                {/* 宣紙長纖維紋理 */}
                <svg
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full opacity-[0.22] mix-blend-overlay"
                >
                  <filter id="xuan-paper-fibers">
                    <feTurbulence
                      type="turbulence"
                      baseFrequency="0.03 0.18"
                      numOctaves="3"
                      seed="12"
                    />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <rect
                    width="100%"
                    height="100%"
                    filter="url(#xuan-paper-fibers)"
                  />
                </svg>

                {/* 舊物感折痕與歲月暗角 */}
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    backgroundImage: `
        repeating-linear-gradient(
          -12deg,
          transparent 0px,
          transparent 48px,
          rgba(120, 92, 58, 0.04) 49px,
          transparent 50px
        ),
        repeating-linear-gradient(
          78deg,
          transparent 0px,
          transparent 95px,
          rgba(95, 70, 42, 0.035) 96px,
          transparent 97px
        )
      `,
                    boxShadow:
                      "inset 0 0 90px rgba(72, 52, 28, 0.45), inset 0 0 24px rgba(58, 40, 20, 0.3)",
                  }}
                />
              </div>

              <SoundTogglePlayer src={musicUrl} />

              <VintageHero
                heroConfig={{
                  photoUrl: heroPhotoUrl,
                  targetDate: weddingDate,
                  displayCoupleStyles: {
                    ...defaultTextStyles,
                    text: heroCoupleText,
                    fontSize: heroCoupleFontSize,
                  },
                  invitationMessageStyles: {
                    ...defaultTextStyles,
                    text: heroMessageText,
                    fontSize: heroMessageFontSize,
                  },
                }}
              />

              <SocialCards cards={cards} />

              <PolaroidMap
                mapConfig={{
                  queryStyles: {
                    ...defaultTextStyles,
                    text: mapAddressText,
                    fontSize: mapAddressFontSize,
                  },
                  captionStyles: {
                    ...defaultTextStyles,
                    text: mapCaptionText,
                    fontSize: mapCaptionFontSize,
                  },
                }}
              />

              <VintageScheduleTimeLine
                timeLineConfig={{
                  mainTitleStyles: {
                    ...defaultTextStyles,
                    text: scheduleTitleText,
                    fontSize: scheduleTitleFontSize,
                  },
                  targetDate: weddingDate,
                  items: schedule,
                }}
              />

              <WaxSealRsvp
                rsvpConfig={{
                  monogram: rsvpMonogram,
                  replyByTextStyle: {
                    ...defaultTextStyles,
                    text: rsvpReplyByText,
                    fontSize: rsvpReplyByFontSize,
                  },
                }}
              />
            </main>
          )}
        </AnimatePresence>
      </main>
    </>
  );
};

export default Text;