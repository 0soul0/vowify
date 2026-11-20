import { WeddingScheduleConfig } from "./schedule.types";


const MOCK_DB: Record<string, WeddingScheduleConfig> = {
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
  },
};

export class ScheduleService {
  static async getBySlug(slug: string): Promise<WeddingScheduleConfig | null> {
    return MOCK_DB[slug] || MOCK_DB['lin-chen-2024'] || null;
  }

  static generateICS(config: WeddingScheduleConfig): string {
    const timelineSummary = config.items
      .map((i) => `${i.time} ${i.title}`)
      .join(' | ');

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vintage Wedding Module//ZH',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `SUMMARY:${config.couple} 婚禮邀請（${config.venueName}）`,
      `DTSTART:${config.eventStartISO}`,
      `DTEND:${config.eventEndISO}`,
      `LOCATION:${config.venueName} (${config.venueAddress})`,
      `DESCRIPTION:${timelineSummary}。期待您的蒞臨！`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
  }
}