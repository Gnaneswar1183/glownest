import api from "./api";
import type {
  RegisterRequest,
  LoginRequest,
  UserResponse,
  AuthResponse,
} from "../types/auth";

export const registerCustomer = async (
  data: RegisterRequest
): Promise<UserResponse> => {
  const response = await api.post<UserResponse>(
    "/auth/register/customer",
    data
  );

  return response.data;
};

export const registerVendor = async (
  data: RegisterRequest
): Promise<UserResponse> => {
  const response = await api.post<UserResponse>(
    "/auth/register/vendor",
    data
  );

  return response.data;
};

export const login = async (
  data: LoginRequest
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    data
  );



  return response.data;
};