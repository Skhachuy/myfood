import { apiService } from "./api";
import { Product, ProductWithDetails, ProductCategory } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import {
  MOCK_PRODUCTS,
  MOCK_PRODUCT_CATEGORIES,
  MOCK_PRODUCT_VARIANTS,
  MOCK_PRODUCT_ADDONS,
} from "@/mock/products.mock";

class ProductService {
  async getProductsByStore(storeId: number): Promise<Product[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_PRODUCTS.filter((p) => p.storeId === storeId);
    }

    const response = await apiService.get<Product[]>(
      `/stores/${storeId}/products`
    );
    return response.success && response.data ? response.data : [];
  }

  async getProductById(productId: number): Promise<ProductWithDetails | null> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const product = MOCK_PRODUCTS.find((p) => p.id === productId);
      if (!product) return null;

      return {
        ...product,
        variants: MOCK_PRODUCT_VARIANTS.filter(
          (v) => v.productId === productId
        ),
        addons: MOCK_PRODUCT_ADDONS.filter((a) => a.productId === productId),
      };
    }

    const response = await apiService.get<ProductWithDetails>(
      `/products/${productId}`
    );
    return response.success && response.data ? response.data : null;
  }

  async getCategoriesByStore(storeId: number): Promise<ProductCategory[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_PRODUCT_CATEGORIES.filter((c) => c.storeId === storeId);
    }

    const response = await apiService.get<ProductCategory[]>(
      `/stores/${storeId}/categories`
    );
    return response.success && response.data ? response.data : [];
  }

  async searchProducts(storeId: number, query: string): Promise<Product[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      return MOCK_PRODUCTS.filter(
        (p) =>
          p.storeId === storeId &&
          p.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    const response = await apiService.get<Product[]>(
      `/stores/${storeId}/products`,
      {
        q: query,
      }
    );
    return response.success && response.data ? response.data : [];
  }
}

export const productService = new ProductService();
