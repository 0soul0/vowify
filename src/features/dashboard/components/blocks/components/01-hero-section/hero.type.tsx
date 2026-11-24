export type HeroProps = {
  heroConfig: HeroConfig;
};

export type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type HeroConfig = {
  groomName: string;
  brideName: string;
  photoUrl?: string;
  invitationMessage?: string;
  targetDate?: string;
};
