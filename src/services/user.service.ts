import { apiService } from "./api";
import { UserAddress, CreateAddressPayload, Store } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import {
  MOCK_ADDRESSES,
  addMockAddress,
  getMockAddressesByUser,
  getMockDefaultAddress,
} from "@/mock/addresses.mock";
import { MOCK_STORES } from "@/mock/stores.mock";

class UserService {
  private favoriteStores = new Set<number>();

  async toggleFavoriteStore(storeId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      if (this.favoriteStores.has(storeId)) {
        this.favoriteStores.delete(storeId);
        return false;
      } else {
        this.favoriteStores.add(storeId);
        return true;
      }
    }

    const response = await apiService.post<{ isFavorite: boolean }>(
      `/user/favorite-stores/${storeId}`
    );
    return response.success && response.data ? response.data.isFavorite : false;
  }

  async isFavoriteStore(storeId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return this.favoriteStores.has(storeId);
    }

    const response = await apiService.get<{ isFavorite: boolean }>(
      `/user/favorite-stores/${storeId}`
    );
    return response.success && response.data ? response.data.isFavorite : false;
  }

  async getFavoriteStores(): Promise<Store[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const favoriteIds = Array.from(this.favoriteStores);
      return MOCK_STORES.filter((store) => favoriteIds.includes(store.id));
    }

    const response = await apiService.get<Store[]>("/user/favorite-stores");
    return response.success && response.data ? response.data : [];
  }

  async removeFavoriteStore(storeId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      this.favoriteStores.delete(storeId);
      return true;
    }

    const response = await apiService.delete(
      `/user/favorite-stores/${storeId}`
    );
    return response.success;
  }

  // Address methods
  async getAddresses(userId: number): Promise<UserAddress[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getMockAddressesByUser(userId);
    }

    const response = await apiService.get<UserAddress[]>(
      `/users/${userId}/addresses`
    );
    return response.success && response.data ? response.data : [];
  }

  async getDefaultAddress(userId: number): Promise<UserAddress | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return getMockDefaultAddress(userId) || null;
    }

    const response = await apiService.get<UserAddress>(
      `/users/${userId}/addresses/default`
    );
    return response.success && response.data ? response.data : null;
  }

  async createAddress(
    userId: number,
    payload: CreateAddressPayload
  ): Promise<UserAddress | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return addMockAddress({
        userId,
        ...payload,
      });
    }

    const response = await apiService.post<UserAddress>(
      `/users/${userId}/addresses`,
      payload
    );
    return response.success && response.data ? response.data : null;
  }

  async updateAddress(
    addressId: number,
    payload: Partial<CreateAddressPayload>
  ): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const address = MOCK_ADDRESSES.find((addr) => addr.id === addressId);
      if (address) {
        Object.assign(address, payload);

        if (payload.isDefault) {
          MOCK_ADDRESSES.forEach((addr) => {
            if (addr.userId === address.userId && addr.id !== addressId) {
              addr.isDefault = false;
            }
          });
        }

        return true;
      }
      return false;
    }

    const response = await apiService.put(`/addresses/${addressId}`, payload);
    return response.success;
  }

  async deleteAddress(addressId: number): Promise<boolean> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const index = MOCK_ADDRESSES.findIndex((addr) => addr.id === addressId);
      if (index > -1) {
        MOCK_ADDRESSES.splice(index, 1);
        return true;
      }
      return false;
    }

    const response = await apiService.delete(`/addresses/${addressId}`);
    return response.success;
  }
}

export const userService = new UserService();
