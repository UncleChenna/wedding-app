/** Plain values without Zod, for browser code. */
export const invitationVoices = ["warm", "playful", "formal"] as const;
export const defaultInvitationVoice = "warm" as const;
export type InvitationVoice = (typeof invitationVoices)[number];
