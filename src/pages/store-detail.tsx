import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Page, Text, Input, Button } from "zmp-ui";
import StoreDetailHeader from "@/components/store/store-detail-header";
import ProductCard from "@/components/product/product-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { storeService } from "@/services/store.service";
import { productService } from "@/services/product.service";
import { userService } from "@/services/user.service";
import { Store, Product, ProductCategory } from "@/types";

const StoreDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  const categoryRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  useEffect(() => {
    if (id) {
      loadStoreData(parseInt(id));
    }
  }, [id]);

  const loadStoreData = async (storeId: number) => {
    setLoading(true);
    try {
      const [storeData, productsData, categoriesData, favoriteStatus] =
        await Promise.all([
          storeService.getStoreById(storeId),
          productService.getProductsByStore(storeId),
          productService.getCategoriesByStore(storeId),
          userService.isFavoriteStore(storeId),
        ]);

      setStore(storeData);
      setProducts(productsData);
      setCategories(categoriesData);
      setIsFavorite(favoriteStatus);
    } catch (error) {
      console.error("Error loading store:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!store) return;
    try {
      const newStatus = await userService.toggleFavoriteStore(store.id);
      setIsFavorite(newStatus);
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const handleProductClick = (product: Product) => {
    navigate(`/product/${product.id}`);
  };

  const handleCategoryClick = (categoryId: number) => {
    setActiveCategory(categoryId);
    categoryRefs.current[categoryId]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!store) return;

    if (query.trim()) {
      const results = await productService.searchProducts(store.id, query);
      setProducts(results);
      setActiveCategory(null);
    } else {
      // Reset to all products
      const allProducts = await productService.getProductsByStore(store.id);
      setProducts(allProducts);
    }
  };

  // Filter products by category
  const getProductsByCategory = (categoryId: number) => {
    return products.filter((p) => p.categoryId === categoryId);
  };

  // Products without category
  const uncategorizedProducts = products.filter((p) => !p.categoryId);

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  if (!store) {
    return (
      <Page>
        <EmptyState
          icon="zi-close-circle"
          title="Không tìm thấy cửa hàng"
          description="Cửa hàng không tồn tại hoặc đã bị xóa"
        />
        <Box className="px-4 mt-4">
          <Button fullWidth onClick={() => navigate(-1)}>
            Quay lại
          </Button>
        </Box>
      </Page>
    );
  }

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <StoreDetailHeader
        store={store}
        isFavorite={isFavorite}
        onToggleFavorite={handleToggleFavorite}
        onBack={() => navigate(-1)}
      />

      {/* Search & Categories */}
      <Box className="bg-white sticky top-0 z-10 shadow-sm">
        <Box className="p-4 pb-2">
          <Input.Search
            placeholder="Tìm món ăn..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => {
              // Optional: Navigate to search page with store filter
              // navigate(`/search?store=${store.id}`);
            }}
          />
        </Box>

        {/* Category tabs */}
        {categories.length > 0 && !searchQuery && (
          <Box className="px-4 pb-3 overflow-x-auto">
            <Box className="flex space-x-2">
              {categories.map((category) => (
                <Box
                  key={category.id}
                  className={`px-4 py-2 rounded-full cursor-pointer whitespace-nowrap transition-colors ${
                    activeCategory === category.id
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                  onClick={() => handleCategoryClick(category.id)}
                >
                  <Text size="small">{category.name}</Text>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>

      {/* Products */}
      <Box className="px-4 py-4">
        {searchQuery ? (
          // Search results
          products.length > 0 ? (
            <Box>
              <Text.Title size="small" className="mb-3">
                Kết quả tìm kiếm ({products.length})
              </Text.Title>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={handleProductClick}
                />
              ))}
            </Box>
          ) : (
            <EmptyState
              icon="zi-search"
              title="Không tìm thấy món nào"
              description="Thử tìm kiếm với từ khóa khác"
            />
          )
        ) : (
          // Products by category
          <Box>
            {categories.map((category) => {
              const categoryProducts = getProductsByCategory(category.id);
              if (categoryProducts.length === 0) return null;

              return (
                <Box
                  key={category.id}
                  ref={(el) => (categoryRefs.current[category.id] = el)}
                  className="mb-6"
                >
                  <Text.Title size="small" className="mb-3">
                    {category.name}
                  </Text.Title>
                  {categoryProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={handleProductClick}
                    />
                  ))}
                </Box>
              );
            })}

            {/* Uncategorized products */}
            {uncategorizedProducts.length > 0 && (
              <Box className="mb-6">
                <Text.Title size="small" className="mb-3">
                  Món khác
                </Text.Title>
                {uncategorizedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={handleProductClick}
                  />
                ))}
              </Box>
            )}

            {products.length === 0 && (
              <EmptyState
                icon="zi-food"
                title="Chưa có món nào"
                description="Cửa hàng chưa cập nhật menu"
              />
            )}
          </Box>
        )}
      </Box>
    </Page>
  );
};

export default StoreDetailPage;
