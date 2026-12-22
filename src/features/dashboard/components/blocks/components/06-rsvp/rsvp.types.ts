import { TextStyles } from "../../block.type";

export const RSVP_STATUS = {
  IDLE: "IDLE",
  ACCEPT: "ACCEPT",
  DECLINE: "DECLINE",
} as const;

export type RsvpStatus = (typeof RSVP_STATUS)[keyof typeof RSVP_STATUS];

// export type RsvpRecord = {
//   id: string;
//   guestName: string;
//   status: RsvpStatus;
//   guestCount: number;
//   create_at: string;
// };

export type RsvpProps = {
  rsvpConfig: RsvpConfig;
};

export type RsvpConfig = {
  /** 火漆印章中央的單一英文字母，預設 'A' */
  monogram: string;
  /** 回覆截止日期文案 */
  replyByTextStyle: TextStyles;
  // onSubmit?: (data: RsvpFormData) => Promise<void>;
  // /** 送出成功後的回呼（方便父層更新假資料列表） */
  // onSuccess?: (record: RsvpRecord) => void;
  /** 最大可攜伴人數上限，預設 6 */
  maxGuests?: number;
  rsvpIsOpen: boolean;
};
