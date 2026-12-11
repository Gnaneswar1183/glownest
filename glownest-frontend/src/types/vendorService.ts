export interface VendorService {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  category: string;
  active: boolean;
  salonId: number;
}

export interface VendorServiceRequest {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  category: string;
}