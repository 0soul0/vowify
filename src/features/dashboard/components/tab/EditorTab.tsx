"use client";

import { useMemo, useCallback, JSX, useState } from "react";
import {
  ComponentConfig,
  Puck,
  type Config,
  type Data,
} from "@puckeditor/core";
import "@puckeditor/core/dist/index.css";
import { MapPin, ExternalLink } from "lucide-react";
import type { InvitationConfig } from "../../types";
import { CoverConfig, CoverProps } from "../blocks/components/CoverConfig";
// import { RomanticCenterHead, HeroCoverProps } from "../blocks/components/01-hero-section/RomanticCenterHead";
import { LoveStory, LoveStoryProps } from "../blocks/components/LoveStory";
import { createCollapsibleFieldGroup } from "../blocks/factories/CreateCollapsibleFieldGroup";
import {
  backgroundSchema,
  defaultTextStyles,
  sharedTextGroupSchema,
  TextStyles,
} from "../blocks/block.type";
import { CreateHeroConfig } from "../blocks/configs/CreateHeroConfig";
import { HeroConfig } from "../blocks/components/01-hero-section/hero.type";
import VintageHero from "../blocks/components/01-hero-section/vintage/VintageHero";

interface EditorTabProps {
  // config: InvitationConfig;
  // onUpdateConfig: (newConfig: InvitationConfig) => void;
  // onSave: () => void;
  // onCopyLink: () => void;
  onExit?: () => void;
}

// ─────────────────────────────────────────────────────────────
// Puck 元件 Props 定義
// ─────────────────────────────────────────────────────────────

type VenueProps = {
  weddingVenue: string;
  banquetHall: string;
  address: string;
  googleMapUrl: string;
};

type StoryProps = {
  storyTitle: string;
  storyDescription: string;
};

type GalleryProps = {
  title: string;
  images: { url: string; caption?: string }[];
};

type RsvpProps = {
  deadline: string;
  notice: string;
};

// 3. 宣告 config 時，把 components 的型別指定為 ExtendedComponentConfig
// export const config: Config = {
//   // 1. 定義分類
//   categories: {
//     heads: {
//       title: "標頭 ",
//       components: ["RomanticCenterHead"], // 👈 關鍵：在這裡明確宣告哪些元件屬於這個分類
//     },
//     loveStory: {
//       title: "愛情故事 (Love Story)",
//       components: ["LoveStory"], // 👈 關鍵：在這裡明確宣告哪些元件屬於這個分類
//     },
//   },

//   // components: {
//     // RomanticCenterCover: CreateRomanticConfig(RomanticCenterHead),
//   // },
// } as any; // 👈 透過最外層的 as any 繞過複雜的泛型檢查，分類與編輯器就能完美運作！

// const initialPuckData: Data = {
//   // 頁面上預設呈現的區塊陣列（對應你截圖中的分類順序）
//   content: [
//     {
//       type: "RomanticCenterHead", // 對應你在 puck.config 中註冊的元件名稱
//       props: {
//         id: "hero-cover-default",
//         // title: "bfdb & bfd",
//         titleStyles: {
//           ...defaultTextStyles,
//           text: "bfdb & bfd",
//           fontSize: "36px",
//           color: "#ffffff",
//         },
//         subtitle: "在浩瀚宇宙中，我們於此相遇，許下永恆諾言。",
//         date: "2026-12-10 • 12:00",
//         bgImage: "https://images.unsplash.com/photo-1519741497674-611481863552",
//       },
//     },
//     {
//       type: "LoveStory", // 愛情故事區塊
//       props: {
//         id: "love-story-default",
//         title: "我們的故事",
//         storyText:
//           "從相識到相知，我們一起走過了許多美好的時光。期待在未日子裡，繼續攜手前行。",
//       },
//     },
//     {
//       type: "RSVPForm", // 出席回覆表單區塊
//       props: {
//         id: "rsvp-form-default",
//         title: "賓客出席回覆 (RSVP)",
//         deadline: "2026-11-20",
//       },
//     },
//   ],

//   // 全域頁面屬性（可選）
//   root: {
//     props: {
//       title: "Vowify 電子喜帖",
//     },
//   },
// };

const puckConfig: Config = {
  // 1. 定義分類
  categories: {
    hero: {
      title: "主視覺區塊",
      components: ["VintageHero"], // 👈 關鍵：在這裡明確宣告哪些元件屬於這個分類
    },
    timeline: {
      title: "時間軸",
      components: ["VintageScheduleTimeLine"], // 👈 關鍵：在這裡明確宣告哪些元件屬於這個分類
    },
    // loveStory: {
    //   title: "愛情故事 (Love Story)",
    //   components: ["LoveStory"], // 👈 關鍵：在這裡明確宣告哪些元件屬於這個分類
    // },
  },
  components: {
    VintageHero: CreateHeroConfig(VintageHero, "3D 復古歲月相框主視覺", "hero"),
    // VintageScheduleTimeLine: 
  },
};

// 對應 puckConfig 的初始頁面資料（欄位攤平，與 fields 對齊）
const initialData: Data = {
  root: {
    props: {},
  },
  content: [
    {
      type: "VintageHero",
      props: {
        id: "vintage-hero-1",
        photoUrl:
          "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
        targetDate: "2030-12-28T18:00:00+08:00",
        displayCoupleStyles: {
          ...defaultTextStyles,
          text: "Henry & ChloeAT",
          fontSize: 32,
        },
        invitationMessageStyles: {
          ...defaultTextStyles,
          text: "誠摯邀請您蒞臨\n見證我們人生的重要時刻",
          fontSize: 40,
        },
      },
    },
  ],
};

export default function EditorTab({ onExit }: EditorTabProps) {
  const [puckData, setPuckData] = useState<Data>(initialData);

  return (
    <Puck
      key="s1234"
      config={puckConfig}
      data={puckData}
      onChange={(nextData) => setPuckData(nextData)}
      onPublish={async (data) => {
        console.log("使用者發布的最新喜帖 JSON 資料：", data);
      }}
      renderHeaderActions={() =>
        onExit ? (
          <button
            onClick={onExit}
            className="group inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all duration-200 active:scale-[0.98]"
          >
            <span>離開編輯器</span>
            <svg
              className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-all duration-200"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        ) : (
          <></>
        )
      }
    />
  );
}

// export const config: Config = {
//   categories: {
//     covers: {
//       title: "浪漫封面 (Hero Cover)",
//       visible: true,
//     },
//   },
//   components: {
//     HeroCover: {
//       // 如果 TypeScript 嚴格報錯，可以用 as any 略過型別檢查
//       category: "covers",
//       label: "浪漫經典封面",
//       fields: {
//         title: { type: "text", label: "新人姓名" },
//         subtitle: { type: "text", label: "愛情座右銘 / 標語" },
//         date: { type: "text", label: "婚禮日期" },
//         bgImage: { type: "text", label: "背景圖片網址" },
//       },
//       defaultProps: {
//         title: "bfdb & bfd",
//         subtitle: "在浩瀚宇宙中，我們於此相遇，許下永恆諾言。",
//         date: "2026-12-10 • 12:00",
//         bgImage: "https://images.unsplash.com/photo-1519741497674-611481863552",
//       },
//       render: (props: JSX.IntrinsicAttributes & HeroCoverProps) => (
//         <HeroCover {...props} />
//       ),
//     } as any, // 👈 這裡加上 as any 即可解決 Object literal may only specify known properties 的錯誤
//   },
// };

// ─────────────────────────────────────────────────────────────
// Puck Configuration
// ─────────────────────────────────────────────────────────────
// const puckConfig: Config<PuckWeddingProps> = {
//   categories: {
//     covers: {
//       title: "浪漫封面 (Hero Cover)",
//       visible: true,
//     },
//     loveStory: {
//       title: "愛情故事 (Love Story)",
//       visible: true,
//     },
//     rsvp: {
//       title: "出席表單 (RSVP)",
//       visible: true,
//     },
//   },
//   components: {
//     // HeroCover: HeroCoverConfig;
//     // Venue: {
//     //   label: "婚宴會場 (Venue & Date)",
//     //   fields: {
//     //     weddingVenue: { type: "text", label: "場所 / 飯店名稱" },
//     //     banquetHall: { type: "text", label: "宴會廳別" },
//     //     address: { type: "text", label: "詳細地址" },
//     //     googleMapUrl: { type: "text", label: "Google 地圖導航連結" },
//     //   },
//     //   defaultProps: {
//     //     weddingVenue: "台北萬豪酒店",
//     //     banquetHall: "5F 萬豪廳 (Grand Ballroom)",
//     //     address: "台北市中山區樂群二路 199 號",
//     //     googleMapUrl: "https://maps.google.com/?q=台北萬豪酒店",
//     //   },
//     //   render: ({ weddingVenue, banquetHall, address, googleMapUrl }) => (
//     //     <div className="p-6 text-center space-y-4 bg-white border-b border-[#E8E5DF]">
//     //       <div className="inline-block px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E8E5DF] text-[10px] uppercase tracking-widest text-[#8E8A83] font-medium">
//     //         Wedding Ceremony & Banquet
//     //       </div>
//     //       <div className="space-y-1">
//     //         <h2 className="font-serif text-lg font-bold text-[#2D3B36]">
//     //           {weddingVenue}
//     //         </h2>
//     //         <p className="text-xs text-[#C5A880] font-medium">{banquetHall}</p>
//     //         <p className="text-xs text-stone-500 pt-1 flex items-center justify-center gap-1">
//     //           <MapPin className="w-3 h-3 text-stone-400" />
//     //           {address}
//     //         </p>
//     //       </div>
//     //       {googleMapUrl && (
//     //         <a
//     //           href={googleMapUrl}
//     //           target="_blank"
//     //           rel="noreferrer"
//     //           className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF9F5] border border-[#E8E5DF] text-xs font-medium text-[#2D3B36] hover:bg-[#F2EFE9] transition-colors"
//     //         >
//     //           <span>查看 Google 地圖導航</span>
//     //           <ExternalLink className="w-3 h-3 text-[#C5A880]" />
//     //         </a>
//     //       )}
//     //     </div>
//     //   ),
//     // },

//     // Story: {
//     //   label: "愛情故事 (Love Story)",
//     //   fields: {
//     //     storyTitle: { type: "text", label: "故事標題" },
//     //     storyDescription: { type: "textarea", label: "愛情簡述與感言" },
//     //   },
//     //   defaultProps: {
//     //     storyTitle: "Our Love Story",
//     //     storyDescription:
//     //       "相遇於 2019 年秋天的京都街角，從一杯熱咖啡開啟了我們的旅程。歷經了 2,500 個日夜的陪伴與歡笑，今天我們決定牽手走向人生的下一章節。",
//     //   },
//     //   render: ({ storyTitle, storyDescription }) => (
//     //     <div className="p-6 bg-[#FAF9F5] space-y-4 border-b border-[#E8E5DF]">
//     //       <div className="text-center space-y-1">
//     //         <span className="text-[10px] uppercase tracking-widest text-[#C5A880] font-semibold">
//     //           Our Journey
//     //         </span>
//     //         <h3 className="font-serif text-xl font-bold text-[#2D3B36]">
//     //           {storyTitle}
//     //         </h3>
//     //       </div>
//     //       <p className="text-xs text-stone-600 leading-relaxed font-sans text-center px-2">
//     //         {storyDescription}
//     //       </p>
//     //     </div>
//     //   ),
//     // },

//     // Gallery: {
//     //   label: "婚紗相簿 (Photo Gallery)",
//     //   fields: {
//     //     title: { type: "text", label: "相簿標題" },
//     //     images: {
//     //       type: "array",
//     //       label: "相片清單",
//     //       getItemSummary: (item) => item.caption || item.url || "相片",
//     //       arrayFields: {
//     //         url: { type: "text", label: "圖片網址" },
//     //         caption: { type: "text", label: "圖說文字 (可選)" },
//     //       },
//     //     },
//     //   },
//     //   defaultProps: {
//     //     title: "婚紗相片藝廊",
//     //     images: [
//     //       {
//     //         url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800",
//     //         caption: "台北草山婚紗紀實",
//     //       },
//     //       {
//     //         url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=800",
//     //         caption: "暖陽下的誓言",
//     //       },
//     //     ],
//     //   },
//     //   render: ({ title, images }) => (
//     //     <div className="p-6 bg-white space-y-4 border-b border-[#E8E5DF]">
//     //       <div className="text-center space-y-1">
//     //         <span className="text-[10px] uppercase tracking-widest text-[#C5A880] font-semibold">
//     //           Memories
//     //         </span>
//     //         <h3 className="font-serif text-lg font-bold text-[#2D3B36]">
//     //           {title}
//     //         </h3>
//     //       </div>
//     //       <div className="grid grid-cols-2 gap-2">
//     //         {(images || []).map((img, i) => (
//     //           <div
//     //             key={i}
//     //             className="aspect-4/3 rounded-xl overflow-hidden border border-[#E8E5DF] relative"
//     //           >
//     //             <img
//     //               src={img.url}
//     //               alt={img.caption || "photo"}
//     //               className="w-full h-full object-cover"
//     //             />
//     //             {img.caption && (
//     //               <div className="absolute bottom-0 inset-x-0 bg-black/60 p-1 text-white text-[10px] text-center truncate">
//     //                 {img.caption}
//     //               </div>
//     //             )}
//     //           </div>
//     //         ))}
//     //       </div>
//     //     </div>
//     //   ),
//     // },

//     // Rsvp: {
//     //   label: "出席回覆表單 (RSVP Form)",
//     //   fields: {
//     //     deadline: { type: "text", label: "回覆截止日期 (YYYY-MM-DD)" },
//     //     notice: { type: "textarea", label: "溫馨提醒事項" },
//     //   },
//     //   defaultProps: {
//     //     deadline: "2026-11-05",
//     //     notice:
//     //       "為便於飯店準備精緻婚宴餐席，請於截止日前填寫回覆。期待您的蒞臨！",
//     //   },
//     //   render: ({ deadline, notice }) => (
//     //     <div className="p-6 bg-[#FAF9F5] text-center space-y-4 border-b border-[#E8E5DF]">
//     //       <div className="space-y-1">
//     //         <h3 className="font-serif text-lg font-bold text-[#2D3B36]">
//     //           出席意願回覆 (RSVP)
//     //         </h3>
//     //         <p className="text-xs text-stone-500">
//     //           敬請於 {deadline} 前填寫，讓我們為您準備席位
//     //         </p>
//     //         {notice && (
//     //           <p className="text-[11px] text-[#8E8A83] pt-1">{notice}</p>
//     //         )}
//     //       </div>
//     //       <div className="p-4 rounded-2xl bg-white border border-[#E8E5DF] text-left space-y-3">
//     //         <div>
//     //           <span className="block text-[11px] font-medium text-stone-500 mb-1">
//     //             賓客姓名
//     //           </span>
//     //           <div className="px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#E8E5DF] text-xs text-stone-400">
//     //             王小明
//     //           </div>
//     //         </div>
//     //         <div className="flex gap-2">
//     //           <div className="flex-1 py-2 text-center text-xs rounded-lg bg-[#2D3B36] text-[#FAF9F5] font-medium">
//     //             開心出席
//     //           </div>
//     //           <div className="flex-1 py-2 text-center text-xs rounded-lg bg-[#FAF9F5] border border-[#E8E5DF] text-stone-500">
//     //             遺憾婉拒
//     //           </div>
//     //         </div>
//     //         <div className="w-full py-2.5 rounded-xl bg-[#C5A880] text-[#1E2824] text-xs font-semibold shadow-xs text-center">
//     //           送出 RSVP 回覆（預覽）
//     //         </div>
//     //       </div>
//     //     </div>
//     //   ),
//     // },
//   },
// };

// ─────────────────────────────────────────────────────────────
// 主元件 EditorTab (基於 Puck 視覺編輯器)
// ─────────────────────────────────────────────────────────────

// export function EditorTab({
//   config,
//   onUpdateConfig,
//   onSave,
//   onExit,
// }: EditorTabProps) {
//   // 將 InvitationConfig 映射為 Puck Data 格式
//   // const initialPuckData = useMemo<Data<PuckWeddingProps>>(() => {
//   //   return {
//   //     content: [
//   //       // {
//   //       //   type: "Cover",
//   //       //   props: {
//   //       //     id: "cover-1",
//   //       //     groomName: config.groomName || "Ethan",
//   //       //     brideName: config.brideName || "Olivia",
//   //       //     coverQuote:
//   //       //       config.coverQuote ||
//   //       //       "「在浩瀚宇宙中，我們於此相遇、許下永恆諾言。」",
//   //       //     coverPhotoUrl:
//   //       //       config.coverPhotoUrl ||
//   //       //       "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=1200",
//   //       //     weddingDate: config.weddingDate || "2026-11-28",
//   //       //     weddingTime: config.weddingTime || "12:00",
//   //       //   },
//   //       // },
//   //       // {
//   //       //   type: "Venue",
//   //       //   props: {
//   //       //     id: "venue-1",
//   //       //     weddingVenue: config.weddingVenue || "台北萬豪酒店",
//   //       //     banquetHall: config.banquetHall || "5F 萬豪廳",
//   //       //     address: config.address || "台北市中山區樂群二路 199 號",
//   //       //     googleMapUrl:
//   //       //       config.googleMapUrl || "https://maps.google.com/?q=台北萬豪酒店",
//   //       //   },
//   //       // },
//   //       // {
//   //       //   type: "Story",
//   //       //   props: {
//   //       //     id: "story-1",
//   //       //     storyTitle: config.storyTitle || "Our Love Story",
//   //       //     storyDescription:
//   //       //       config.storyDescription ||
//   //       //       "相遇於 2019 年秋天的京都街角，從一杯熱咖啡開啟了我們的旅程。",
//   //       //   },
//   //       // },
//   //       // {
//   //       //   type: "Gallery",
//   //       //   props: {
//   //       //     id: "gallery-1",
//   //       //     title: "婚紗相片藝廊",
//   //       //     images:
//   //       //       config.gallery && config.gallery.length > 0
//   //       //         ? config.gallery.map((g) => ({
//   //       //             url: g.url,
//   //       //             caption: g.caption,
//   //       //           }))
//   //       //         : [
//   //       //             {
//   //       //               url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800",
//   //       //               caption: "草山婚紗",
//   //       //             },
//   //       //           ],
//   //       //   },
//   //       // },
//   //       // {
//   //       //   type: "Rsvp",
//   //       //   props: {
//   //       //     id: "rsvp-1",
//   //       //     deadline: config.rsvpDeadline || "2026-11-05",
//   //       //     notice: config.rsvpNotice || "請於截止日前填寫回覆",
//   //       //   },
//   //       // },
//   //     ],
//   //     root: { props: { title: config.title || "喜帖編輯器" } },
//   //   };
//   // }, [config]);

//   // 當使用者在 Puck 拖拉修改或發布時，即時同步回 InvitationConfig
//   // const handlePuckPublish = useCallback(
//   //   (data: Data<PuckWeddingProps>) => {
//   //     const nextConfig: InvitationConfig = { ...config };

//   //     // 提取排序後的區塊與最新 Props 屬性
//   //     const orderKeys: typeof config.sectionOrder = [];

//   //     for (const item of data.content) {
//   //       if (item.type === "Cover") {
//   //         orderKeys.push("cover");
//   //         const p = item.props as CoverProps;
//   //         nextConfig.groomName = p.groomName;
//   //         nextConfig.brideName = p.brideName;
//   //         nextConfig.coverQuote = p.coverQuote;
//   //         nextConfig.coverPhotoUrl = p.coverPhotoUrl;
//   //         nextConfig.weddingDate = p.weddingDate;
//   //         nextConfig.weddingTime = p.weddingTime;
//   //       } else if (item.type === "Venue") {
//   //         orderKeys.push("venue");
//   //         const p = item.props as VenueProps;
//   //         nextConfig.weddingVenue = p.weddingVenue;
//   //         nextConfig.banquetHall = p.banquetHall;
//   //         nextConfig.address = p.address;
//   //         nextConfig.googleMapUrl = p.googleMapUrl;
//   //       } else if (item.type === "Story") {
//   //         orderKeys.push("story");
//   //         const p = item.props as StoryProps;
//   //         nextConfig.storyTitle = p.storyTitle;
//   //         nextConfig.storyDescription = p.storyDescription;
//   //       } else if (item.type === "Gallery") {
//   //         orderKeys.push("gallery");
//   //         const p = item.props as GalleryProps;
//   //         nextConfig.gallery = (p.images || []).map((img, i) => ({
//   //           id: `g-${i}`,
//   //           url: img.url,
//   //           caption: img.caption,
//   //         }));
//   //       } else if (item.type === "Rsvp") {
//   //         orderKeys.push("rsvp");
//   //         const p = item.props as RsvpProps;
//   //         nextConfig.rsvpDeadline = p.deadline;
//   //         nextConfig.rsvpNotice = p.notice;
//   //       }
//   //     }

//   //     nextConfig.sectionOrder = orderKeys;
//   //     onUpdateConfig(nextConfig);
//   //     onSave();
//   //   },
//   //   [config, onUpdateConfig, onSave],
//   // );

//   const initialPuckData: Data = {
//     // 頁面上拖入的區塊列表
//     content: [
//       {
//         type: "HeroCover", // 對應你 Config 裡的 Component 名稱
//         props: {
//           id: "hero-cover-1",
//           title: "bfdb & bfd",
//           subtitle: "在浩瀚宇宙中，我們於此相遇，許下永恆諾言。",
//           date: "2026-12-10 • 12:00",
//           bgImage:
//             "https://images.unsplash.com/photo-1519741497674-611481863552",
//         },
//       },
//       {
//         type: "LoveStory",
//         props: {
//           id: "love-story-1",
//           title: "我們的故事",
//           storyText: "從相識到相知，走過無數個四季...",
//         },
//       },
//       {
//         type: "RSVPForm",
//         props: {
//           id: "rsvp-form-1",
//           title: "出席回覆",
//         },
//       },
//     ],
//     // 全域頁面設定 (可選)
//     root: {
//       props: {
//         title: "Vowify 電子喜帖",
//       },
//     },
//   };

//   const handlePuckPublish = async (data: Data) => {
//     try {
//       console.log("準備儲存的喜帖 JSON 資料：", data);
//     } catch (error) {
//       console.error("發布喜帖時發生錯誤：", error);
//       alert("❌ 儲存失敗，請重試");
//     } finally {
//     }
//   };

//   return (
//     // <Puck
//     //   config={config}
//     //   data={initialPuckData}
//     //   onPublish={handlePuckPublish}
//     //   headerTitle="Vowify 喜帖視覺編輯器"
//     //   renderHeaderActions={() =>
//     //     onExit ? (
//     //       <button
//     //         onClick={onExit}
//     //         className="group inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all duration-200 active:scale-[0.98]"
//     //       >
//     //         <svg
//     //           className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:-translate-x-0.5 transition-all duration-200"
//     //           fill="none"
//     //           viewBox="0 0 24 24"
//     //           stroke="currentColor"
//     //           strokeWidth={2}
//     //         >
//     //           <path
//     //             strokeLinecap="round"
//     //             strokeLinejoin="round"
//     //             d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
//     //           />
//     //         </svg>
//     //         <span>離開編輯器</span>
//     //       </button>
//     //     ) : (
//     //       <></> // 改回傳空的 Fragment 代替 null
//     //     )
//     //   }
//     // />

//     <Puck
//       config={config}
//       data={initialPuckData}
//       onPublish={handlePuckPublish}
//       headerTitle="Vowify 喜帖視覺編輯器"
//       renderHeaderActions={() =>
//         onExit ? (
//           <button
//             onClick={onExit}
//             className="group inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all duration-200 active:scale-[0.98]"
//           >
//             <svg
//               className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:-translate-x-0.5 transition-all duration-200"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//               strokeWidth={2}
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
//               />
//             </svg>
//             <span>離開編輯器</span>
//           </button>
//         ) : (
//           <></>
//         )
//       }
//     />
//   );
// }
