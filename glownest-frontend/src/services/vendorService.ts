import api from "./api";
import type {
  VendorService,
  VendorServiceRequest,
} from "../types/vendorService";

export const getVendorServices = async (): Promise<VendorService[]> => {
  const response = await api.get<VendorService[]>("/vendor/services");

  return response.data;
};

export const createVendorService = async (
  data: VendorServiceRequest
): Promise<VendorService> => {
  const response = await api.post<VendorService>(
    "/vendor/services",
    data
  );

  return response.data;
};

export const updateVendorService = async (
  serviceId: number,
  data: VendorServiceRequest
): Promise<VendorService> => {
  const response = await api.put<VendorService>(
    `/vendor/services/${serviceId}`,
    data
  );

  return response.data;
};

export const deleteVendorService = async (
  serviceId: number
): Promise<void> => {
  await api.delete(`/vendor/services/${serviceId}`);
};