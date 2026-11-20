export type RsvpStatus = 'accept' | 'decline' | null;

export interface RsvpFormData {
  guestName: string;
  status: 'accept' | 'decline';
  guestCount: number;
}

export interface RsvpRecord extends RsvpFormData {
  id: string;
  submittedAt: string;
}

export interface RsvpCardProps {
  /** 火漆印章中央的單一英文字母，預設 'A' */
  monogram?: string;
  /** 回覆截止日期文案 */
  replyByText?: string;
  /** 可選的外部送出處理函式；未傳入時自動使用內建 Mock 假資料服務 */
  onSubmit?: (data: RsvpFormData) => Promise<void>;
  /** 送出成功後的回呼（方便父層更新假資料列表） */
  onSuccess?: (record: RsvpRecord) => void;
  /** 最大可攜伴人數上限，預設 6 */
  maxGuests?: number;
  /** 自訂樣式擴充 */
  className?: string;
}