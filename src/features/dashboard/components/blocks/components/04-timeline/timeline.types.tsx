
export type ScheduleEventItem = {
  id: string;
  time: string;
  title: string;
  enTitle: string;
  calendarDayNum: string;
  rowDates: string[];
  locationDetail: string;
  note: string;
};

export type TimeLineConfig = {
  slug: string;
  couple: string;
  sectionLabel?: string; // 預設 "SCHEDULE"
  mainTitle?: string; // 預設 "Vintage Calendar"
  dateDisplay: string; // 例: "September 14, 2024"
  lunarOrZhDate: string; // 例: "九月十四日 | SAT"
  stampText?: [string, string]; // 印章文字，預設 ['百年', '好合']
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  eventStartISO: string; // 供 Node.js 生成 .ics 使用
  eventEndISO: string;
  items: ScheduleEventItem[];
};

export type VintageScheduleModuleProps = {
  timeLineConfig: TimeLineConfig;
};