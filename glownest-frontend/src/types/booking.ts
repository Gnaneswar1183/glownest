export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface BookingRequest {
  salonId: number;
  serviceId: number;
  bookingDate: string;
  startTime: string;
}

export interface Booking {
  id: number;
  customerName: string;
  customerEmail: string;
  salonName: string;
  serviceName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  price: number;
  status: BookingStatus;
}