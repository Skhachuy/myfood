import { apiService } from "./api";
import { Store, StoreFilterParams, PaginatedResponse } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import { MOCK_STORES } from "@/mock/stores.mock";

class StoreService {
  async getStores(
    params: StoreFilterParams = {}
  ): Promise<PaginatedResponse<Store>> {
    // Nếu bật mock data
    if (APP_CONFIG.USE_MOCK_DATA) {
      return this.getMockStores(params);
    }

    const response = await apiService.get<PaginatedResponse<Store>>(
      "/stores",
      params as any
    );

    if (response.success && response.data) {
      return response.data;
    }

    return {
      items: [],
      total: 0,
      page: params.page || 1,
      limit: params.limit || 20,
      totalPages: 0,
    };
  }

  async getStoreById(id: number): Promise<Store | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_STORES.find((store) => store.id === id) || null;
    }

    const response = await apiService.get<Store>(`/stores/${id}`);
    return response.success && response.data ? response.data : null;
  }

  async getNearbyStores(
    lat: number,
    lng: number,
    maxDistance: number = 10
  ): Promise<Store[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_STORES.filter(
        (store) => store.distance && store.distance <= maxDistance
      );
    }

    const response = await apiService.get<PaginatedResponse<Store>>("/stores", {
      lat,
      lng,
      maxDistance,
      sortBy: "distance",
    });

    return response.success && response.data ? response.data.items : [];
  }

  // Mock data helper
  private getMockStores(params: StoreFilterParams): PaginatedResponse<Store> {
    let filtered = [...MOCK_STORES];

    // Filter by store type
    if (params.storeType) {
      filtered = filtered.filter(
        (store) => store.storeType === params.storeType
      );
    }

    // Filter by price level
    if (params.priceLevel) {
      filtered = filtered.filter(
        (store) => store.priceLevel === params.priceLevel
      );
    }

    // Filter by min rating
    if (params.minRating) {
      filtered = filtered.filter(
        (store) => store.avgRating >= params.minRating
      );
    }

    // Filter by isOpen
    if (params.isOpen !== undefined) {
      filtered = filtered.filter((store) => store.isOpen === params.isOpen);
    }

    // Filter by max distance
    if (params.maxDistance && params.lat && params.lng) {
      filtered = filtered.filter(
        (store) =>
          store.distance !== undefined && store.distance <= params.maxDistance!
      );
    }

    // Sort
    if (params.sortBy === "distance") {
      filtered.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    } else if (params.sortBy === "rating") {
      filtered.sort((a, b) => b.avgRating - a.avgRating);
    } else if (params.sortBy === "newest") {
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    // Pagination
    const page = params.page || 1;
    const limit = params.limit || 20;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginated = filtered.slice(start, end);

    return {
      items: paginated,
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    };
  }
}

export const storeService = new StoreService();
