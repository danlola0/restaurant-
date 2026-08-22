export type Role = 'super_admin' | 'admin' | 'employee';

export type Currency = 'FC' | 'USD' | 'EUR' | 'CNY' | 'RMB';

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logo: string;
  cover_image: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  currency: Currency;
  currency_symbol: string;
  opening_hours: string;
  wifi_name?: string;
  wifi_password?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  restaurant_id: string;
  name: string;
  email: string;
  role: Role;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  image_url?: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  display_order: number;
  tags?: string[];
  allergens?: string[];
  preparation_time_min?: number;
  views_count?: number;
  created_at: string;
  updated_at: string;
}

export interface QRCodeTable {
  id: string;
  restaurant_id: string;
  table_number: string;
  table_label: string;
  location_area: string; // e.g. 'Salle Intérieure', 'Terrasse', 'Espace VIP'
  scans_count: number;
  created_at: string;
}

export interface MenuViewLog {
  id: string;
  restaurant_id: string;
  table_id?: string;
  table_number?: string;
  product_id?: string;
  category_id?: string;
  timestamp: string;
}

export interface DashboardStats {
  total_products: number;
  available_products: number;
  unavailable_products: number;
  total_categories: number;
  total_views: number;
  total_scans: number;
  views_today: number;
  scans_today: number;
  popular_products: {
    id: string;
    name: string;
    category_name: string;
    price: number;
    views: number;
    is_available: boolean;
    image_url: string;
  }[];
  views_by_category: {
    category_name: string;
    count: number;
    percentage: number;
  }[];
  hourly_traffic: {
    hour: string;
    views: number;
    scans: number;
  }[];
  daily_traffic: {
    day: string;
    views: number;
    scans: number;
  }[];
}

export interface PublicMenuResponse {
  restaurant: Restaurant;
  categories: Category[];
  products: Product[];
  tables: QRCodeTable[];
  active_table?: QRCodeTable;
}
