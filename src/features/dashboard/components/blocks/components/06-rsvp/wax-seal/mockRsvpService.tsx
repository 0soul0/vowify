import { RsvpFormData, RsvpRecord } from './types';

// 預設假資料清單（模擬已有賓客回覆）
const INITIAL_MOCK_RECORDS: RsvpRecord[] = [
  {
    id: 'rsvp-mock-001',
    guestName: 'Mr. & Mrs. Lin',
    status: 'accept',
    guestCount: 2,
    submittedAt: '2026-10-15T10:30:00.000Z',
  },
  {
    id: 'rsvp-mock-002',
    guestName: 'Miss Chen',
    status: 'accept',
    guestCount: 1,
    submittedAt: '2026-10-18T14:20:00.000Z',
  },
  {
    id: 'rsvp-mock-003',
    guestName: 'Mr. Wang',
    status: 'decline',
    guestCount: 0,
    submittedAt: '2026-10-20T09:15:00.000Z',
  },
];

const STORAGE_KEY = 'wedding_rsvp_mock_db';

/** 取得目前所有 Mock RSVP 紀錄 */
export function getMockRsvpList(): RsvpRecord[] {
  if (typeof window === 'undefined') return INITIAL_MOCK_RECORDS;

  const cached = window.localStorage.getItem(STORAGE_KEY);
  if (!cached) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_RECORDS));
    return INITIAL_MOCK_RECORDS;
  }

  try {
    return JSON.parse(cached) as RsvpRecord[];
  } catch {
    return INITIAL_MOCK_RECORDS;
  }
}

/** 模擬送出 RSVP 表單（含 600ms 延遲與資料寫入） */
export async function submitMockRsvp(payload: RsvpFormData): Promise<RsvpRecord> {
  // 模擬網路延遲
  await new Promise((resolve) => setTimeout(resolve, 600));

  const newRecord: RsvpRecord = {
    id: `rsvp-mock-${Date.now()}`,
    ...payload,
    submittedAt: new Date().toISOString(),
  };

  const currentList = getMockRsvpList();
  const updatedList = [newRecord, ...currentList];

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  }

  console.info('[Mock RSVP Submitted]:', newRecord);
  return newRecord;
}

/** 重置假資料回初始狀態（方便反覆測試） */
export function resetMockRsvpList(): RsvpRecord[] {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_RECORDS));
  }
  return INITIAL_MOCK_RECORDS;
}