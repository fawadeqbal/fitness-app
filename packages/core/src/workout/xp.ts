/**
 * XP the client predicts for instant feedback. The server grants the real amount
 * (rulebook: value-granting rules run in Edge Functions).
 *
 * Rewards showing up over intensity: any session earns the base, sets add a little, capped.
 */
export const XP_SESSION_BASE = 50;
export const XP_PER_SET = 5;
export const XP_SESSION_CAP = 150;

export const predictSessionXp = (setsLogged: number): number =>
  setsLogged <= 0 ? 0 : Math.min(XP_SESSION_CAP, XP_SESSION_BASE + setsLogged * XP_PER_SET);
