import { User, PreferredPayment } from "@/types";

export let MOCK_USER: User = {
  id: 1,
  zaloUserId: "zalo_123456789",
  displayName: "Nguyễn Văn A",
  avatarUrl: "https://i.pravatar.cc/150?img=1",
  phone: "0901234567",
  email: "nguyenvana@example.com",
  preferredPay: PreferredPayment.COD,
  isActive: true,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

export const updateMockUser = (updates: Partial<User>): User => {
  MOCK_USER = {
    ...MOCK_USER,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return MOCK_USER;
};

export const getMockUser = (): User => {
  return MOCK_USER;
};
