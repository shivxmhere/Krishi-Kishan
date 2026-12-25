export type ProduceCategory =
  | 'cereals'
  | 'pulses'
  | 'vegetables'
  | 'fruits'
  | 'oilseeds'
  | 'other';

export type ListingStatus = 'available' | 'unavailable';

export type MarketplaceSort =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'availability';

export const DEMO_FARMER_IDENTITY = {
  ownerKey: 'demo-farmer-1',
  displayName: 'Ramesh Patel (Demo Farmer)',
} as const;

export const PRODUCE_CATEGORY_OPTIONS: Array<{
  value: ProduceCategory;
  label: string;
}> = [
  { value: 'cereals', label: 'Cereals' },
  { value: 'pulses', label: 'Pulses' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'oilseeds', label: 'Oilseeds' },
  { value: 'other', label: 'Other Crops' },
];

export const QUANTITY_UNITS = ['quintal', 'kg', 'ton', 'bag', 'crate'] as const;
export const PRICE_UNITS = [
  '₹/quintal',
  '₹/kg',
  '₹/ton',
  '₹/bag',
  '₹/crate',
] as const;

export interface ProduceListing {
  id: number;
  crop_name: string;
  category: ProduceCategory;
  variety: string | null;
  quantity: number;
  quantity_unit: string;
  expected_price: number;
  price_unit: string;
  quality_grade: string | null;
  village: string;
  district: string;
  state: string;
  availability_date: string;
  description: string | null;
  contact_preference: string | null;
  farmer_display_name: string;
  owner_key: string;
  is_demo: boolean;
  status: ListingStatus;
  enquiry_count: number;
  created_at: string;
  updated_at: string;
}

export interface ListingListResponse {
  total: number;
  persistence_mode: 'sqlite_backend';
  listings: ProduceListing[];
}

export interface ListingCreatePayload {
  crop_name: string;
  category: ProduceCategory;
  variety?: string;
  quantity: number;
  quantity_unit: string;
  expected_price: number;
  price_unit: string;
  quality_grade?: string;
  village: string;
  district: string;
  state: string;
  availability_date: string;
  description?: string;
  contact_preference?: string;
  farmer_display_name: string;
  owner_key: string;
}

export interface ListingUpdatePayload {
  crop_name?: string;
  category?: ProduceCategory;
  variety?: string;
  quantity?: number;
  quantity_unit?: string;
  expected_price?: number;
  price_unit?: string;
  quality_grade?: string;
  village?: string;
  district?: string;
  state?: string;
  availability_date?: string;
  description?: string;
  contact_preference?: string;
  status?: ListingStatus;
}

export interface EnquiryCreatePayload {
  buyer_name: string;
  contact_details: string;
  requested_quantity: number;
  message: string;
}

export interface EnquirySubmitResponse {
  id: number;
  listing_id: number;
  buyer_name: string;
  requested_quantity: number;
  message: string;
  created_at: string;
  delivery_note: string;
}

export interface OwnerEnquiryItem {
  id: number;
  listing_id: number;
  buyer_name: string;
  contact_details: string;
  requested_quantity: number;
  message: string;
  created_at: string;
}
