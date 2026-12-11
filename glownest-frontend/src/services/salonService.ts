import api from "./api";
import type {
  Salon,
  SalonOffering,
  SalonSearchParams,
} from "../types/salon";

export const getSalons = async (
  params?: SalonSearchParams
) => {
  const response = await api.get("/salons", { params });
  return response.data;
};

export const getSalonById = async (
  salonId: number
): Promise<Salon> => {
  const response = await api.get<Salon>(`/salons/${salonId}`);
  return response.data;
};

export const getSalonServices = async (
  salonId: number
): Promise<SalonOffering[]> => {
  const response = await api.get<SalonOffering[]>(
    `/salons/${salonId}/services`
  );

  return response.data;
};