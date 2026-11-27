import { TimeLineConfig } from '../timeline.types';

export const MOCK_WEDDING_SCHEDULE_DATA: TimeLineConfig = {
  targetDate: 'September 14, 2024',
  items: [
    {
      id: 'ceremony',
      time: '15:00',
      title: '證婚',
      note: '14:40 開放迎賓入座，備有冰涼花果茶',
    },
    {
      id: 'cocktail',
      time: '16:30',
      title: '雞尾酒',
      note: '自由交流、拍立得紀念留影與精緻茶點',
    },
    {
      id: 'banquet',
      time: '19:00',
      title: '晚宴',
      note: '18:45 開放入席，敬備佳餚與現場爵士演奏',
    },
  ],
};