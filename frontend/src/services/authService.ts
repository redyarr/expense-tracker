import type { ApiSuccessResponse } from '../types/api';
import type { LoginPayload, LoginResponseData } from '../types/auth';
import { api } from './api';

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponseData> {
    const response = await api.post<ApiSuccessResponse<LoginResponseData>>('/login', payload);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post<ApiSuccessResponse<null>>('/logout');
  },
};
