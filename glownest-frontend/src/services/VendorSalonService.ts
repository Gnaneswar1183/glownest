import api from "./api";
import type { Salon, SalonRequest } from "../types/salon";

export const createSalon = async (
  data: SalonRequest
): Promise<Salon> => {
  const response = await api.post<Salon>("/vendor/salons", data);
  return response.data;
};

export const getMySalon = async (): Promise<Salon> => {
  const response = await api.get<Salon>("/vendor/salons/my-salon");
  return response.data;
};

export const updateMySalon = async (
  data: SalonRequest
): Promise<Salon> => {
  const response = await api.put<Salon>(
    "/vendor/salons/my-salon",
    data
  );

  return response.data;
};

export const uploadSalonImage = async (
  file: File
): Promise<string> => {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post<{ imageUrl: string }>(
    "/vendor/salons/my-salon/image",
    formData
  );

  return response.data.imageUrl;
};

export const deleteSalonImage = async (): Promise<void> => {
  await api.delete("/vendor/salons/my-salon/image");
};