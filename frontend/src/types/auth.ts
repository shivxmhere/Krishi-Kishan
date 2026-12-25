export interface FarmerProfile {
  id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  village: string | null;
  district: string | null;
  state: string | null;
  created_at: string;
  updated_at: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  phone_number?: string;
  village?: string;
  district?: string;
  state?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface FarmerProfileUpdatePayload {
  full_name?: string;
  email?: string;
  phone_number?: string;
  village?: string;
  district?: string;
  state?: string;
}

export interface CropRecord {
  id: number;
  farm_id: number;
  crop_name: string;
  variety: string | null;
  sowing_date: string | null;
  expected_harvest_date: string | null;
  growth_stage: string | null;
  area_under_cultivation: number | null;
  area_unit: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface FarmRecord {
  id: number;
  farmer_id: number;
  farm_name: string;
  village: string;
  district: string;
  state: string;
  farm_area: number;
  area_unit: string;
  soil_type: string | null;
  irrigation_source: string | null;
  crops: CropRecord[];
  created_at: string;
  updated_at: string;
}

export interface FarmCreatePayload {
  farm_name: string;
  village: string;
  district: string;
  state: string;
  farm_area: number;
  area_unit: string;
  soil_type?: string;
  irrigation_source?: string;
}

export interface CropCreatePayload {
  crop_name: string;
  variety?: string;
  sowing_date?: string;
  expected_harvest_date?: string;
  growth_stage?: string;
  area_under_cultivation?: number;
  area_unit?: string;
  status?: string;
}
