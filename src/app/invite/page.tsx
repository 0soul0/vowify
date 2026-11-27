"use client";

import { defaultTextStyles } from "@/features/dashboard/components/blocks/block.type";
import TypewriterInvitation from "@/features/dashboard/components/blocks/components/00-invitation/typewriter/TypewriterInvitation";
import VintageHero from "@/features/dashboard/components/blocks/components/01-hero-section/vintage/VintageHero";
import PolaroidMap from "@/features/dashboard/components/blocks/components/03-map/polaroid-map/PolaroidMap";
import { VintageScheduleTimeLine } from "@/features/dashboard/components/blocks/components/04-timeline/vintage-calendar/VintageScheduleTimeLine";
import VintageMagnifierGallery from "@/features/dashboard/components/blocks/components/05-gallery/vintage/VintageMagnifierGallery";
import { WaxSealRsvp } from "@/features/dashboard/components/blocks/components/06-rsvp/wax-seal/WaxSealRsvp";
import { SoundTogglePlayer } from "@/features/dashboard/components/untils/SoundTogglePlayer";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

// export const metadata: Metadata = {
//   title: "Ethan & Olivia 婚禮邀請函 | 誠摯邀請您蒞臨我們的幸福時刻",
//   description: "2026.11.28 台北萬豪酒店，期待與您一同見證美好誓言，點擊填寫 RSVP 出席意願。",
// };

// export default function InviteDefaultPage() {
//   return <InvitePage />;
// }


const Text = () => {
  const [isTypewriterDone, setIsTypewriterDone] = useState(true);

  return (
    <>
      <main className="min-h-screen w-full">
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
                    text: "bfdb & bfd",
                    fontSize: 40,
                  },
                  invitationMessageStyles: {
                    ...defaultTextStyles,
                    text: "時光流轉，愛意如初。謹訂於良辰吉時敬備喜酌，誠摯邀請您蒞臨見證，與我們共度這段溫柔而珍貴的時刻。",
                    fontSize: 20,
                  },
                }}
              >
                <VintageHero />
              </TypewriterInvitation>
            </motion.div>
          )}
          {isTypewriterDone && (
            <main>

              <SoundTogglePlayer src="/music/waltz.mp3" />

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

              <VintageHero
                heroConfig={{
                  photoUrl:
                    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",

                  targetDate: "2026-11-28T17:30:00+08:00",
                  displayCoupleStyles: {
                    ...defaultTextStyles,
                    text: "bfdb & bfd",
                    fontSize: 40,
                  },
                  invitationMessageStyles: {
                    ...defaultTextStyles,
                    text: "時光流轉，愛意如初。謹訂於良辰吉時敬備喜酌，誠摯邀請您蒞臨見證，與我們共度這段溫柔而珍貴的時刻。",
                    fontSize: 20,
                  },
                }}
              />

              <VintageMagnifierGallery
                galleryConfig={{
                  photos: [
                    {
                      id: "p1",
                      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 1",
                      leftPct: 5.8,
                      topPct: 11.5,
                      widthPct: 22.4,
                      tiltDeg: -1.8,
                    },
                    {
                      id: "p2",
                      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 2",
                      leftPct: 28.4,
                      topPct: 11,
                      widthPct: 22.4,
                      tiltDeg: 1.5,
                    },
                    {
                      id: "p3",
                      src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 3",
                      leftPct: 48.2,
                      topPct: 11.8,
                      widthPct: 22.4,
                      tiltDeg: -2.6,
                    },
                    {
                      id: "p4",
                      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 4",
                      leftPct: 69.8,
                      topPct: 11.2,
                      widthPct: 22.4,
                      tiltDeg: 2.2,
                    },
                    {
                      id: "p5",
                      src: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 5",
                      leftPct: 7.2,
                      topPct: 56.5,
                      widthPct: 22.4,
                      tiltDeg: -3.2,
                    },
                    {
                      id: "p6",
                      src: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 6",
                      leftPct: 31.2,
                      topPct: 60.2,
                      widthPct: 22.4,
                      tiltDeg: 3.6,
                    },
                    {
                      id: "p7",
                      src: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&q=80&w=900",
                      alt: "Couple memory 7",
                      leftPct: 66.5,
                      topPct: 59.2,
                      widthPct: 22.4,
                      tiltDeg: -1.4,
                    },
                  ],
                  // lensSize: 320,
                }}
              />

              <VintageScheduleTimeLine
                timeLineConfig={{
                  mainTitleStyles: {
                    ...defaultTextStyles,
                    text: "新店典華",
                    fontSize: 35,
                  },
                  targetDate: "2026-11-28T17:30:00+08:00",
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
                    {
                      id: "4",
                      time: "20:00",
                      title: "結婚聚會",
                      note: "18:45 開放入席，敬備佳餚與現場爵士演奏",
                    },
                    {
                      id: "5",
                      time: "21:00",
                      title: "夜市",
                      note: "18:45 開放入席，敬備佳餚與現場爵士演奏",
                    },
                  ],
                }}
              />

              <PolaroidMap
                mapConfig={{
                  queryStyles: {
                    ...defaultTextStyles,
                    text: "台北市大同區迪化街一段",
                    fontSize: 15,
                  },
                  captionStyles: {
                    ...defaultTextStyles,
                    text: "大稻埕 · 舊日相聚之地",
                    fontSize: 20,
                  },
                }}
              />

              <WaxSealRsvp
                rsvpConfig={{
                  monogram: "H&S",
                  replyByTextStyle: {
                    ...defaultTextStyles,
                    text: "Kindly Reply By November 10, 2026",
                    fontSize: 20,
                  },
                  // maxGuests: 6,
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

