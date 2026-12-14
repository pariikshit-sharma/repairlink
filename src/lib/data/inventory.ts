import { InventoryWheelchair, TemporarySupportRequest } from "@/lib/supabase/types";

export interface ParticipatingInstitution {
  id: string;
  name: string;
  category: "hospital" | "rehabilitation_centre" | "ngo";
  address: string;
  area: string;
  phone: string;
  email: string;
  counterHours: string;
  leadCoordinator: string;
  totalPoolCount: number;
  availableCount: number;
  latitude: number;
  longitude: number;
  badgeText: string;
  guidelinesSummary: string;
}

export const PARTICIPATING_INSTITUTIONS: ParticipatingInstitution[] = [];

export const INITIAL_INVENTORY_WHEELCHAIRS: InventoryWheelchair[] = [];

export const INITIAL_TEMPORARY_REQUESTS: TemporarySupportRequest[] = [];
