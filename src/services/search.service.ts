import { Store, Product, SearchResult } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import { MOCK_STORES } from "@/mock/stores.mock";
import { MOCK_PRODUCTS } from "@/mock/products.mock";
import {
  addSearchHistory,
  getSearchHistory,
  clearSearchHistory,
  removeSearchHistory,
} from "@/mock/search.mock";
import { apiService } from "./api";

class SearchService {
  async search(query: string): Promise<SearchResult> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const trimmedQuery = query.trim().toLowerCase();

      if (!trimmedQuery) {
        return { stores: [], products: [] };
      }

      // Search stores
      const stores = MOCK_STORES.filter(
        (store) =>
          store.name.toLowerCase().includes(trimmedQuery) ||
          store.addressLine.toLowerCase().includes(trimmedQuery)
      )
        .slice(0, 10)
        .map((store) => ({
          id: store.id,
          name: store.name,
          type: "store" as const,
        }));

      // Search products
      const products = MOCK_PRODUCTS.filter(
        (product) =>
          product.name.toLowerCase().includes(trimmedQuery) ||
          (product.description &&
            product.description.toLowerCase().includes(trimmedQuery))
      )
        .slice(0, 10)
        .map((product) => {
          const store = MOCK_STORES.find((s) => s.id === product.storeId);
          return {
            id: product.id,
            name: product.name,
            storeId: product.storeId,
            storeName: store?.name || "Unknown Store",
            type: "product" as const,
          };
        });

      // Save to history
      if (trimmedQuery) {
        addSearchHistory(trimmedQuery);
      }

      return { stores, products };
    }

    // Real API call
    const response = await apiService.get<SearchResult>("/search", {
      q: query,
    });

    if (response.success && response.data) {
      // Save to history
      if (query.trim()) {
        addSearchHistory(query.trim());
      }
      return response.data;
    }

    return { stores: [], products: [] };
  }

  async searchStores(query: string): Promise<Store[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const trimmedQuery = query.trim().toLowerCase();

      if (!trimmedQuery) {
        return [];
      }

      return MOCK_STORES.filter(
        (store) =>
          store.name.toLowerCase().includes(trimmedQuery) ||
          store.addressLine.toLowerCase().includes(trimmedQuery) ||
          store.district?.toLowerCase().includes(trimmedQuery)
      );
    }

    const response = await apiService.get<Store[]>("/search/stores", {
      q: query,
    });
    return response.success && response.data ? response.data : [];
  }

  async searchProducts(query: string): Promise<Product[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const trimmedQuery = query.trim().toLowerCase();

      if (!trimmedQuery) {
        return [];
      }

      return MOCK_PRODUCTS.filter(
        (product) =>
          product.name.toLowerCase().includes(trimmedQuery) ||
          (product.description &&
            product.description.toLowerCase().includes(trimmedQuery))
      );
    }

    const response = await apiService.get<Product[]>("/search/products", {
      q: query,
    });
    return response.success && response.data ? response.data : [];
  }

  // Search history methods
  getHistory() {
    return getSearchHistory();
  }

  clearHistory() {
    clearSearchHistory();
  }

  removeHistoryItem(id: string) {
    removeSearchHistory(id);
  }
}

export const searchService = new SearchService();
