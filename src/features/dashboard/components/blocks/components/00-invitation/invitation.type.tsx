import { HeroConfig } from "../01-hero-section/hero.type";

export const INVITATION_STATUS = {
  IDLE: "IDLE",
  START: "START",
  TRANSITIONING: "TRANSITIONING",
  COMPLETED: "COMPLETED",
} as const;

export type InvaitationStage = (typeof INVITATION_STATUS)[keyof typeof INVITATION_STATUS];


export type InvitationPros = {
  invitationConfig: InvitationConfig;
  heroConfig:HeroConfig;
};

export type InvitationConfig = {
  onComplete?: () => void;
};
