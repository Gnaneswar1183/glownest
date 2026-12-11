export interface Salon {
  id?: number;
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  category: string;
  openingTime: string;
  closingTime: string;
  active?: boolean;
  imageUrl?: string | null;
}

export interface SalonRequest {
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  category: string;
  openingTime: string;
  closingTime: string;
}

export interface SalonOffering {
  id: number;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  active?: boolean;
}

export interface SalonSearchParams {
  name?: string;
  city?: string;
  category?: string;
  service?: string;
  page?: number;
  size?: number;
}