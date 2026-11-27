import { TextStyles } from "../../block.type";

export type ScheduleEventItem = {
  id: string;
  time: string;
  title: string;
  note: string;
};

export type TimeLineConfig = {
  mainTitleStyles?: TextStyles; // 預設 "Vintage Calendar"
  targetDate: string; // 例: "September 14, 2024"
  items: ScheduleEventItem[];
};

export type VintageScheduleModuleProps = {
  timeLineConfig: TimeLineConfig;
};
