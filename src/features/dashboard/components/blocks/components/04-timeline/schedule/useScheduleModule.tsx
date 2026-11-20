'use client';

import { useState, useEffect, useCallback } from 'react';
import { ScheduleEventItem, WeddingScheduleConfig } from './schedule.types';


// 內建預設資料：確保即使 API 路徑尚未建立或網路異常，畫面也能秒開不卡死
export const DEFAULT_WEDDING_DATA: WeddingScheduleConfig = {
  slug: 'lin-chen-2024',
  couple: '林先生 & 陳小姐',
  sectionLabel: 'SCHEDULE',
  mainTitle: 'Vintage Calendar',
  dateDisplay: 'September 14, 2024',
  lunarOrZhDate: '九月十四日 | SAT',
  stampText: ['百年', '好合'],
  venueName: '森林莊園',
  venueAddress: '台北市士林區陽明山森林莊園一號',
  mapUrl: 'https://maps.google.com/?q=陽明山森林莊園',
  eventStartISO: '20240914T070000Z',
  eventEndISO: '20240914T133000Z',
  items: [
    {
      id: 'ceremony',
      time: '15:00',
      title: '證婚',
      enTitle: 'Ceremony',
      calendarDayNum: '10',
      rowDates: ['18', '23', '24'],
      locationDetail: '莊園戶外證婚草坪',
      note: '14:40 開放迎賓入座，備有冰涼花果茶',
    },
    {
      id: 'cocktail',
      time: '16:30',
      title: '雞尾酒',
      enTitle: 'Cocktail Hour',
      calendarDayNum: '16',
      rowDates: ['17', '16', '27'],
      locationDetail: '玻璃溫室長廊',
      note: '自由交流、拍立得紀念留影與精緻茶點',
    },
    {
      id: 'banquet',
      time: '19:00',
      title: '晚宴',
      enTitle: 'Wedding Banquet',
      calendarDayNum: '28',
      rowDates: ['27', '23', '24'],
      locationDetail: '主宴會木屋廳',
      note: '18:45 開放入席，敬備佳餚與現場爵士演奏',
    },
  ],
};

export function useScheduleModule(
  slug: string = 'lin-chen-2024',
  initialData?: WeddingScheduleConfig,
  onEventSelect?: (item: ScheduleEventItem) => void
) {
  const [data, setData] = useState<WeddingScheduleConfig | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [activeId, setActiveId] = useState<string>(initialData?.items[0]?.id || 'ceremony');
  const [isRsvpOpen, setIsRsvpOpen] = useState<boolean>(false);

  useEffect(() => {
    if (initialData) return;
    let active = true;
    setLoading(true);

    fetch(`/api/wedding/${slug}/schedule`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`API HTTP ${res.status}`);
        return res.json();
      })
      .then((json: WeddingScheduleConfig) => {
        if (!active) return;
        setData(json);
        if (json.items?.length) setActiveId(json.items[0].id);
      })
      .catch((err) => {
        console.warn('[VintageSchedule] API 載入失敗，自動切換為預設資料:', err);
        if (!active) return;
        setData(DEFAULT_WEDDING_DATA);
        setActiveId(DEFAULT_WEDDING_DATA.items[0].id);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, initialData]);

  const selectEvent = useCallback(
    (id: string) => {
      setActiveId(id);
      const found = data?.items.find((item) => item.id === id);
      if (found && onEventSelect) onEventSelect(found);
    },
    [data, onEventSelect]
  );

  const activeItem = data?.items.find((i) => i.id === activeId) || data?.items[0] || null;

  return {
    data,
    loading,
    activeId,
    activeItem,
    selectEvent,
    isRsvpOpen,
    openRsvp: () => setIsRsvpOpen(true),
    closeRsvp: () => setIsRsvpOpen(false),
  };
}