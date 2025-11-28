import { apiService } from "./api";
import { User, UpdateUserPayload } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import { MOCK_USER, updateMockUser, getMockUser } from "@/mock/user.mock";

class AuthService {
  async getCurrentUser(): Promise<User | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getMockUser();
    }

    const response = await apiService.get<User>("/auth/me");
    return response.success && response.data ? response.data : null;
  }

  async updateProfile(payload: UpdateUserPayload): Promise<User | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return updateMockUser(payload);
    }

    const response = await apiService.put<User>("/auth/profile", payload);
    return response.success && response.data ? response.data : null;
  }

  async uploadAvatar(file: File): Promise<string | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      // Simulate upload
      const fakeUrl = URL.createObjectURL(file);
      updateMockUser({ avatarUrl: fakeUrl });
      return fakeUrl;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    const response = await apiService.post<{ url: string }>(
      "/auth/avatar",
      formData
    );
    return response.success && response.data ? response.data.url : null;
  }

  async logout(): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      // Clear local data
      return true;
    }

    const response = await apiService.post("/auth/logout");
    return response.success;
  }

  async deleteAccount(): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      updateMockUser({ isActive: false });
      return true;
    }

    const response = await apiService.delete("/auth/account");
    return response.success;
  }
}

export const authService = new AuthService();
