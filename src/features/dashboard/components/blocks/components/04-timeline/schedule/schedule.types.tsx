export type PaperTheme = 'parchment' | 'kraft' | 'ivory';

export interface ScheduleEventItem {
  id: string;
  time: string;
  title: string;
  enTitle: string;
  calendarDayNum: string;
  rowDates: string[];
  locationDetail: string;
  note: string;
}

export interface WeddingScheduleConfig {
  slug: string;
  couple: string;
  sectionLabel?: string;       // 預設 "SCHEDULE"
  mainTitle?: string;          // 預設 "Vintage Calendar"
  dateDisplay: string;         // 例: "September 14, 2024"
  lunarOrZhDate: string;       // 例: "九月十四日 | SAT"
  stampText?: [string, string]; // 印章文字，預設 ['百年', '好合']
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  eventStartISO: string;       // 供 Node.js 生成 .ics 使用
  eventEndISO: string;
  items: ScheduleEventItem[];
}

export interface VintageScheduleModuleProps {
  /** 婚禮唯一識別碼（若未傳入 initialData，模組會自動向 Node.js API 請求） */
  weddingSlug?: string;
  /** 支援 SSR / 靜態頁直接注入資料，零等待渲染 */
  initialData?: WeddingScheduleConfig;
  /** 紙張主題切換：羊皮紙 | 牛皮紙 | 象牙白 */
  theme?: PaperTheme;
  /** 是否啟用打字機開啟動畫 */
  enableTypewriter?: boolean;
  /** 自訂外層容器 className，方便融入不同落地頁區塊 */
  className?: string;
  /** 外部事件鉤子（如追蹤 GA4 點擊事件） */
  onEventSelect?: (item: ScheduleEventItem) => void;
  onRsvpSuccess?: (guestName: string) => void;
}