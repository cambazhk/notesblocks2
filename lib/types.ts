export interface Plan {
  id: string;
  name: string;
  storage_limit_mb: number;
  max_documents: number | null;
  features: {
    export_pdf?: boolean;
    export_txt?: boolean;
    shapes?: boolean;
    images?: boolean;
    audio?: boolean;
    video?: boolean;
    priority_support?: boolean;
    custom_branding?: boolean;
    api_access?: boolean;
    trial_days?: number;
  };
  price_monthly: number;
  stripe_price_id: string | null;
  created_at: string;
}

export interface UserProfile {
  id: string;
  plan_id: string;
  plan?: Plan;
  storage_used_mb: number;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  last_accessed_at: string;
  created_at: string;
  updated_at: string;
  sheets?: Sheet[];
}

export type PageSize = 'A4' | 'Letter' | '16:9' | 'Custom';

export interface Sheet {
  id: string;
  document_id: string;
  title: string;
  content: SheetContent;
  page_size: PageSize;
  page_width: number;
  page_height: number;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface SheetContent {
  version: string;
  text?: string;
  objects?: any[];
}

export type AssetType = 'image' | 'audio' | 'video';

export interface Asset {
  id: string;
  user_id: string;
  document_id: string | null;
  sheet_id: string | null;
  filename: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  asset_type: AssetType;
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    thumbnail_url?: string;
  };
  created_at: string;
}

export interface PageSizePreset {
  name: PageSize;
  width: number;
  height: number;
  label: string;
}

export const PAGE_SIZE_PRESETS: PageSizePreset[] = [
  { name: 'A4', width: 794, height: 1123, label: 'A4 (794 × 1123)' },
  { name: 'Letter', width: 816, height: 1056, label: 'Letter (816 × 1056)' },
  { name: '16:9', width: 1920, height: 1080, label: '16:9 Slide (1920 × 1080)' },
  { name: 'Custom', width: 800, height: 600, label: 'Custom' },
];
