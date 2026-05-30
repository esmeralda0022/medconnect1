import { Role, AppointmentStatus, AppointmentType, UrgencyLevel } from "@prisma/client";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export type { Role };

export interface AuthUser {
  id: string;
  supabaseId: string;
  email?: string;
  phone?: string;
  name: string;
  avatar?: string;
  role: Role;
  isVerified: boolean;
}

// ─── AI Engine ───────────────────────────────────────────────────────────────

export interface SymptomAnalysis {
  symptoms: string[];
  urgency: UrgencyLevel;
  specializations: string[];
  bodySystem: string;
  redFlags: string[];
  followUpQuestions?: string[];
}

// ─── Doctor ──────────────────────────────────────────────────────────────────

export interface DoctorSearchResult {
  id: string;
  name: string;
  avatar?: string;
  specializations: string[];
  qualifications: string[];
  experience: number;
  rating: number;
  totalReviews: number;
  consultationFee: number;
  city?: string;
  isVerified: boolean;
  nextSlot?: SlotInfo;
  distanceKm?: number;
  compositeScore?: number;
}

export interface SlotInfo {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
}

// ─── Appointment ─────────────────────────────────────────────────────────────

export type { AppointmentStatus, AppointmentType, UrgencyLevel };

export interface BookingPayload {
  doctorId: string;
  slotId: string;
  symptoms?: string;
  urgency?: UrgencyLevel;
  type?: AppointmentType;
  aiAnalysis?: SymptomAnalysis;
}

// ─── API Responses ───────────────────────────────────────────────────────────

export interface ApiSuccess<T = unknown> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  code?: string;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  hasNext: boolean;
}
