import { UserAddress } from "@/types";

export const MOCK_ADDRESSES: UserAddress[] = [
  {
    id: 1,
    userId: 1,
    label: "Nhà riêng",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901234567",
    addressLine: "123 Nguyễn Huệ",
    ward: "Phường Bến Nghé",
    district: "Quận 1",
    province: "TP. Hồ Chí Minh",
    lat: 10.7769,
    lng: 106.7009,
    isDefault: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 2,
    userId: 1,
    label: "Công ty",
    recipientName: "Nguyễn Văn A",
    recipientPhone: "0901234567",
    addressLine: "456 Lê Lợi",
    ward: "Phường Bến Thành",
    district: "Quận 1",
    province: "TP. Hồ Chí Minh",
    lat: 10.7701,
    lng: 106.697,
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export const addMockAddress = (
  address: Omit<UserAddress, "id" | "createdAt" | "updatedAt">
): UserAddress => {
  const newAddress: UserAddress = {
    ...address,
    id: MOCK_ADDRESSES.length + 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // If new address is default, unset others
  if (newAddress.isDefault) {
    MOCK_ADDRESSES.forEach((addr) => {
      if (addr.userId === newAddress.userId) {
        addr.isDefault = false;
      }
    });
  }

  MOCK_ADDRESSES.push(newAddress);
  return newAddress;
};

export const getMockAddressesByUser = (userId: number): UserAddress[] => {
  return MOCK_ADDRESSES.filter((addr) => addr.userId === userId);
};

export const getMockDefaultAddress = (
  userId: number
): UserAddress | undefined => {
  return MOCK_ADDRESSES.find(
    (addr) => addr.userId === userId && addr.isDefault
  );
};
