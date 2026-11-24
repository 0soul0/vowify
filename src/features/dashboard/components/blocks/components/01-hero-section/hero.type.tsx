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
  displayCouple: string;
  displayCoupleTextSize: number;
  photoUrl?: string;
  invitationMessage?: string;
  invitationMessageTextSize: number;
  targetDate?: string;
};
