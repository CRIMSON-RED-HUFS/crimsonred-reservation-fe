import type { ReservationType } from "./reservation-types";
export type Member = {
  id: number;
  email: string;
  name: string;
  emailVerified: boolean;
  membership: string;
  role: string;
  rejectionReason: string | null;
};
export type Slot = {
  id: number | null;
  startAt: string;
  endAt: string;
  status: "AVAILABLE" | "BOOKED" | "UNAVAILABLE";
  blockReason: string | null;
  reservationId: number | null;
  memberName: string | null;
  rehearsalName: string | null;
  reservationType: ReservationType | null;
  mine: boolean;
};
export type Timetable = {
  weekStart: string;
  bookingWeekStart: string;
  published: boolean;
  opensAt: string | null;
  closesAt: string | null;
  serverTime: string;
  slots: Slot[];
};
export type Reservation = {
  id: number;
  memberId: number;
  memberName: string | null;
  weekId: number;
  startAt: string;
  endAt: string;
  rehearsalName: string;
  reservationType: ReservationType;
  status: string;
  createdAt: string;
  cancelledAt: string | null;
  cancelReason: string | null;
};
export type Page<T> = {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
  last: boolean;
};
