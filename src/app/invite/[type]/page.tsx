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
import { StyledParagraph } from "@/features/dashboard/components/blocks/shared/StyledParagraph ";
import { VintageMemo } from "../VintageMemo";
import VintageGuestbook from "@/features/dashboard/components/blocks/components/08-forum/VintageGuestbook";
import { useSearchParams } from "next/navigation";
import FragmentSlider from "./FragmentSlider";
import { label } from "framer-motion/client";
import { Playfair_Display } from "next/font/google";
import { useMobile } from "@/shared/context/MobileContext";
import PolaroidFanSection from "@/features/dashboard/components/blocks/components/05-gallery/social-cards/SocialCards";

// export const caoshuFont = localFont({
//   src: "../../../../public/fonts/AaJuHuaTi-2.ttf",
//   display: "swap",
//   variable: "--font-caoshu",
// });

export const caoshuFont = localFont({
  src: "../../../../public/fonts/ToneOZ-Tsuipita-TC.ttf",
  display: "swap",
  variable: "--font-caoshu",
});

//秋茄字型(僅漢字)
export const titleFont = localFont({
  src: "../../../../public/fonts/ToneOZ-Tsuipita-TC.ttf",
  display: "swap",
  variable: "--font-caoshu",
});

export const chenYuluoyan = localFont({
  src: "../../../../public/fonts/ChenYuluoyan.ttf",
  display: "swap",
  variable: "--font-caoshu",
});

export const playfairItalic = Playfair_Display({
  subsets: ["latin"],
  weight: "400",
  style: "italic", // 只載入 400 斜體，不載入 normal
});

const DEFAULT_WEDDING_DATE = "2027-03-27T17:30:00+08:00";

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

export interface ScheduleStepItem {
  id: string;
  icon: string;
  time: string;
  title: string;
}

export interface ScheduleSession {
  key: string; // 或限定為 "church" | "ceremony" | string
  items: ScheduleStepItem[];
  title: string;
  mainTitleText: string;
  mainTitleFontSize: number;
  addressText: string;
  addressFontSize: number;
  captionFontSize: number;
  transportation: string[];
}

interface Cards {
  imgUrl: string;
  alt: string;
}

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
  social_cards?: Cards[];
  map_config?: {
    addressText?: string;
    addressFontSize?: number;
    captionText?: string;
    captionFontSize?: number;
    noteText?: string[];
    noteFontSize?: number;
  };
  timeline_config: ScheduleSession[];
  rsvp_config?: {
    monogram?: string;
    replyByText?: string;
    replyByFontSize?: number;
    isOpen?: boolean;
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
  heroCoupleEngText: string;
  heroCoupleFontSize: number;
  heroMessageText: string;
  heroMessageFontSize: number;
  cards: Array<{ imgUrl: string; alt: string }>;
  mapAddressText: string;
  mapAddressFontSize: number;
  mapCaptionText: string;
  mapCaptionFontSize: number;
  noteText: string[];
  noteFontSize: number;
  schedule: ScheduleSession[];
  rsvpMonogram: string;
  rsvpIsOpen: boolean;
  rsvpReplyByText: string;
  rsvpReplyByFontSize: number;
}

function buildInvitationView(
  record: InvitationRecord | null | undefined,
  inviteSlug: string,
): InvitationViewState {
  return {
    schedule: record?.timeline_config || [],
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
      "我們愛，因為神先愛我們。\n感謝神使我們相遇、相愛，未來我們決定攜手相伴步入人生新篇章，一起經歷並見證神奇妙的愛，我們也願將這份喜悅分享給一路陪伴我們的您們～",
    typewriterMessageFontSize: record?.typewriter_config?.messageFontSize || 25,
    heroPhotoUrl:
      record?.hero_config?.photoUrl ||
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
    heroCoupleText: record?.hero_config?.coupleText || "劉宏翊 & 陳興",
    heroCoupleEngText: "Bill & Amelie",
    heroCoupleFontSize: record?.hero_config?.coupleFontSize || 40,
    heroMessageText:
      record?.hero_config?.messageText ||
      "我們愛，因為神先愛我們。\n感謝神使我們相遇、相愛，未來我們決定攜手相伴步入人生新篇章，一起經歷並見證神奇妙的愛，我們也願將這份喜悅分享給一路陪伴我們的您們～",
    heroMessageFontSize: record?.hero_config?.messageFontSize || 20,
    cards: record?.social_cards || [],
    mapAddressText:
      record?.map_config?.addressText || "242新北市新莊區昌平里中央路469號",
    mapAddressFontSize: record?.map_config?.addressFontSize || 18,
    mapCaptionText: record?.map_config?.captionText || "新莊典華 · S1樓",
    mapCaptionFontSize: record?.map_config?.captionFontSize || 20,
    noteText: [
      "搭乘機場捷運 - A4新莊副都心站2號出口，步行約5-7分鐘即可抵達",
      "開車前來 - 停至典華B2停車場，再搭電梯至1F櫃台，如停車場已滿可停至周邊停車場(費用需自付)",
    ],
    noteFontSize: 16,
    rsvpMonogram: record?.rsvp_config?.monogram || "H&S",
    rsvpIsOpen: record?.rsvp_config?.isOpen ?? true,
    rsvpReplyByText:
      record?.rsvp_config?.replyByText || "敬請於 2027 年 03 月 13 日前回覆",
    rsvpReplyByFontSize: record?.rsvp_config?.replyByFontSize || 20,
  };
}

const Text = ({
  params,
}: {
  params: Promise<{ type: string; msg: string }>;
}) => {
  const [isTypewriterDone, setIsTypewriterDone] = useState(false);
  const { type } = use(params);
  const inviteSlug = decodeURIComponent(type);
  const is3d = useSearchParams().get("is3d") ?? "true";
  const { isMobile } = useMobile();
  const [invitationView, setInvitationView] = useState<InvitationViewState>(
    () => buildInvitationView(null, inviteSlug),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [playTrigger, setPlayTrigger] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchInvitation() {
      setIsLoading(true);
      try {
        const data = await getInvitationBySlugAction(inviteSlug);
        if (!active) return;
        setInvitationView(
          buildInvitationView(data as InvitationRecord | null, inviteSlug),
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
    typewriterCoupleText,
    typewriterMessageText,
    heroPhotoUrl,
    heroCoupleText,
    heroCoupleEngText,
    heroCoupleFontSize,
    heroMessageText,
    heroMessageFontSize,
    cards,
    schedule,
    rsvpMonogram,
    rsvpIsOpen,
    rsvpReplyByText,
  } = invitationView;

  const typewriterKey = `typewriter-${inviteSlug}-${typewriterCoupleText}-${typewriterMessageText}`;

  return (
    <>
      <main
        className={`${caoshuFont.variable} overflow-x-clip min-h-screen w-full `}
        style={{ fontFamily: caoshuFont.style.fontFamily }}
      >
        {/* <AnimatePresence> */}
        <SoundTogglePlayer
          playTrigger={playTrigger}
          src={["../music/Lee.mp3"]}
          loop={true}
          startTime={5}
          volume={0.4}
          className="z-60"
        />

        {!isTypewriterDone && (
          <button
            type="button"
            onClick={() => setIsTypewriterDone(true)}
            aria-label="Skip"
            style={{ position: "fixed", top: 40, right: 0, zIndex: 9999 }}
            className="bg-transparent text-cyan-50 px-4 py-1.5 text-sm font-medium hover:scale-105 active:scale-95 cursor-pointer"
          >
            Skip
          </button>
        )}

        {!isTypewriterDone && (
          <motion.div
            key="typewriter-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 h-dvh w-full overflow-hidden min-h-screen"
          >
            <TypewriterInvitation
              onTriggerPlay={() => setPlayTrigger(true)}
              key={typewriterKey}
              invitationConfig={{
                onComplete: () => setIsTypewriterDone(true),
              }}
              heroConfig={{
                displayCoupleStyles: {
                  ...defaultTextStyles,
                  text: heroCoupleText,
                  fontSize: heroCoupleFontSize,
                },
                invitationMessageStyles: {
                  ...defaultTextStyles,
                  text: heroMessageText,
                  fontSize: heroMessageFontSize * 0.9,
                },
                heroCoupleEngText: heroCoupleEngText,
              }}
            >
              <VintageHero />
            </TypewriterInvitation>
          </motion.div>
        )}
        {isTypewriterDone && (
          <main className="relative min-h-dvh w-full pb-10">
            {/* <img
                src="../images/all-background-long.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
              /> */}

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
                heroCoupleEngText: heroCoupleEngText,
              }}
            />

            <PolaroidFanSection cards={cards} />

            <FragmentSlider>
              {schedule.map((session) => ({
                id: session.key,
                label: session.title,
                content: (
                  <>
                    <VintageScheduleTimeLine
                      timeLineConfig={{
                        mainTitleStyles: {
                          ...defaultTextStyles,
                          text: session.mainTitleText,
                          fontSize: session.mainTitleFontSize,
                        },
                        targetDate: weddingDate,
                        items: session.items,
                      }}
                    />
                    <PolaroidMap
                      type={session.key}
                      is3d={is3d}
                      mapConfig={{
                        queryStyles: {
                          ...defaultTextStyles,
                          text: session.addressText || "",
                          fontSize: isMobile
                            ? session.addressFontSize
                            : session.addressFontSize * 1.3,
                          color: "#000000",
                        },
                        captionStyles: {
                          ...defaultTextStyles,
                          text: session.mainTitleText,
                          fontSize: isMobile
                            ? session.captionFontSize
                            : session.captionFontSize * 1.3,
                          color: "#000000",
                        },
                      }}
                    />
                    <VintageMemo
                      title="交通方式與備註"
                      text={session.transportation}
                    />
                  </>
                ),
              }))}
            </FragmentSlider>

            <WaxSealRsvp
              type={schedule.map((session) => session.key)}
              source={inviteSlug}
              // type={["ceremony", "banquet"]}
              rsvpConfig={{
                monogram: rsvpMonogram,
                rsvpIsOpen: rsvpIsOpen,
                replyByTextStyle: {
                  ...defaultTextStyles,
                  text: rsvpIsOpen
                    ? rsvpReplyByText
                    : "名額已滿，報名截止，感謝！",
                  fontSize: isMobile ? 18 : 28,
                },
              }}
            />

            {/* <VintageGuestbook isOpenMsg={msg} /> */}
          </main>
        )}
        {/* </AnimatePresence> */}
      </main>
    </>
  );
};

export default Text;
