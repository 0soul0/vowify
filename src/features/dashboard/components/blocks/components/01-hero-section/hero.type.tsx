import { backgroundStyles, TextStyles } from "../../block.type";

export type HeroProps = {
  heroConfig?: HeroConfig;
};

export type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type HeroConfig = {
  displayCoupleStyles: TextStyles;
  invitationMessageStyles?: TextStyles;
  photoUrl?: string;
  targetDate?: string;
  heroCoupleEngText?: string;
  // displayCoupleTextSize: number;
  // invitationMessageTextSize: number;
};
