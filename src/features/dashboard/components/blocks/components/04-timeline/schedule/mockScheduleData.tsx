import { WeddingScheduleConfig } from "./schedule.types";


export const MOCK_SCHEDULES: Record<string, WeddingScheduleConfig> = {
  'lin-chen-2024': {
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
        calendarDayNum: '01',
        rowDates: ['SEP', '14', 'SAT'],
        locationDetail: '莊園戶外證婚草坪',
        note: '14:40 開放迎賓入座，備有冰涼花果茶',
      },
      {
        id: 'cocktail',
        time: '16:30',
        title: '雞尾酒',
        enTitle: 'Cocktail Hour',
        calendarDayNum: '02',
        rowDates: ['SEP', '14', 'SAT'],
        locationDetail: '玻璃溫室長廊',
        note: '自由交流、拍立得紀念留影與精緻茶點',
      },
      {
        id: 'banquet',
        time: '19:00',
        title: '晚宴',
        enTitle: 'Wedding Banquet',
        calendarDayNum: '03',
        rowDates: ['SEP', '14', 'SAT'],
        locationDetail: '主宴會木屋廳',
        note: '18:45 開放入席，敬備佳餚與現場爵士演奏',
      },
    ],
  },
};

export function getMockSchedule(slug?: string): WeddingScheduleConfig {
  if (slug && MOCK_SCHEDULES[slug]) {
    return MOCK_SCHEDULES[slug];
  }
  return MOCK_SCHEDULES['lin-chen-2024'];
}