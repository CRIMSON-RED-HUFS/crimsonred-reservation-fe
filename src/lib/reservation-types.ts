export const reservationTypes = {
  TEAM_REHEARSAL: "팀 합주",
  PERSONAL_PRACTICE: "개인 연습",
  LESSON: "레슨",
} as const;

export type ReservationType = keyof typeof reservationTypes;
