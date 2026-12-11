import api from "./api";

import type {
  Booking,
  BookingRequest,
} from "../types/booking";

export const createBooking = async (
  data: BookingRequest
): Promise<Booking> => {
  const response = await api.post<Booking>(
    "/customer/bookings",
    data
  );

  return response.data;
};

export const getCustomerBookings = async (): Promise<Booking[]> => {
  const response = await api.get<Booking[]>(
    "/customer/bookings"
  );

  return response.data;
};

export const cancelBooking = async (
  bookingId: number
): Promise<void> => {
  await api.patch(
    `/customer/bookings/${bookingId}/cancel`
  );
};