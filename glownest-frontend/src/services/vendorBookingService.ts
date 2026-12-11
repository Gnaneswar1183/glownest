import api from "./api";
import type { VendorBooking } from "../types/vendorBooking";

export const getVendorBookings = async (): Promise<unknown> => {
  const response = await api.get("/vendor/bookings");
  return response.data;
};

export const acceptVendorBooking = async (
  bookingId: number
): Promise<void> => {
  await api.patch(`/vendor/bookings/${bookingId}/accept`);
};

export const rejectVendorBooking = async (
  bookingId: number
): Promise<void> => {
  await api.patch(`/vendor/bookings/${bookingId}/reject`);
};