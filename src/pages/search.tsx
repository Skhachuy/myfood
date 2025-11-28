import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, Page, Text, Icon, Input } from "zmp-ui";
import StoreCard from "@/components/store/store-card";
import ProductCard from "@/components/product/product-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { searchService } from "@/services/search.service";
import { storeService } from "@/services/store.service";
import { Store, Product, SearchHistory } from "@/types";
import { debounce } from "@/utils/helpers";

const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [searchResults, setSearchResults] = useState<{
    stores: Store[];
    products: Product[];
  }>({
    stores: [],
    products: [],
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "stores" | "products">(
    "all"
  );

  useEffect(() => {
    // Load search history
    loadSearchHistory();

    // Auto focus input
    inputRef.current?.focus();

    // If has query param, search immediately
    const initialQuery = searchParams.get("q");
    if (initialQuery) {
      setQuery(initialQuery);
      handleSearch(initialQuery);
    }
  }, []);

  const loadSearchHistory = () => {
    const history = searchService.getHistory();
    setSearchHistory(history);
  };

  const handleSearch = async (searchQuery: string) => {
    const trimmed = searchQuery.trim();

    if (!trimmed) {
      setSearchResults({ stores: [], products: [] });
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      // Search stores
      const stores = await searchService.searchStores(trimmed);

      // Search products
      const products = await searchService.searchProducts(trimmed);

      setSearchResults({ stores, products });

      // Update URL
      setSearchParams({ q: trimmed });

      // Reload history
      loadSearchHistory();
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  const debouncedSearch = useRef(
    debounce((value: string) => {
      handleSearch(value);
    }, 500)
  ).current;

  const handleQueryChange = (value: string) => {
    setQuery(value);

    if (value.trim()) {
      debouncedSearch(value);
    } else {
      setSearchResults({ stores: [], products: [] });
      setSearchParams({});
    }
  };

  const handleHistoryClick = (historyQuery: string) => {
    setQuery(historyQuery);
    handleSearch(historyQuery);
  };

  const handleClearHistory = () => {
    searchService.clearHistory();
    loadSearchHistory();
  };

  const handleRemoveHistoryItem = (id: string) => {
    searchService.removeHistoryItem(id);
    loadSearchHistory();
  };

  const handleStoreClick = (store: Store) => {
    navigate(`/store/${store.id}`);
  };

  const handleProductClick = (product: Product) => {
    navigate(`/product/${product.id}`);
  };

  const hasResults =
    searchResults.stores.length > 0 || searchResults.products.length > 0;
  const showHistory = !query.trim() && searchHistory.length > 0;
  const showEmptyState = query.trim() && !loading && !hasResults;

  // Filter results by active tab
  const filteredStores = activeTab === "products" ? [] : searchResults.stores;
  const filteredProducts = activeTab === "stores" ? [] : searchResults.products;

  return (
    <Page className="bg-gray-50">
      {/* Header with Search */}
      <Box className="bg-white sticky top-0 z-10 shadow-sm">
        <Box className="flex items-center p-4 gap-3">
          {/* Back button */}
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer flex-shrink-0"
            onClick={() => navigate(-1)}
          />

          {/* Search input */}
          <Box className="flex-1">
            <Input
              ref={inputRef}
              type="search"
              placeholder="Tìm cửa hàng, món ăn..."
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              clearable
              onClear={() => {
                setQuery("");
                setSearchResults({ stores: [], products: [] });
                setSearchParams({});
              }}
            />
          </Box>
        </Box>

        {/* Tabs - only show when has results */}
        {hasResults && (
          <Box className="flex border-t border-gray-100">
            <Box
              className={`flex-1 text-center py-3 cursor-pointer border-b-2 transition-colors ${
                activeTab === "all"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600"
              }`}
              onClick={() => setActiveTab("all")}
            >
              <Text
                size="small"
                className={activeTab === "all" ? "font-semibold" : ""}
              >
                Tất cả (
                {searchResults.stores.length + searchResults.products.length})
              </Text>
            </Box>
            <Box
              className={`flex-1 text-center py-3 cursor-pointer border-b-2 transition-colors ${
                activeTab === "stores"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600"
              }`}
              onClick={() => setActiveTab("stores")}
            >
              <Text
                size="small"
                className={activeTab === "stores" ? "font-semibold" : ""}
              >
                Cửa hàng ({searchResults.stores.length})
              </Text>
            </Box>
            <Box
              className={`flex-1 text-center py-3 cursor-pointer border-b-2 transition-colors ${
                activeTab === "products"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600"
              }`}
              onClick={() => setActiveTab("products")}
            >
              <Text
                size="small"
                className={activeTab === "products" ? "font-semibold" : ""}
              >
                Món ăn ({searchResults.products.length})
              </Text>
            </Box>
          </Box>
        )}
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {/* Loading */}
        {loading && <Loading />}

        {/* Search History */}
        {showHistory && (
          <Box className="bg-white rounded-lg p-4">
            <Box className="flex items-center justify-between mb-3">
              <Text size="small" className="font-semibold text-gray-700">
                Tìm kiếm gần đây
              </Text>
              <Text
                size="xSmall"
                className="text-blue-600 cursor-pointer"
                onClick={handleClearHistory}
              >
                Xóa tất cả
              </Text>
            </Box>

            <Box className="space-y-2">
              {searchHistory.map((item) => (
                <Box
                  key={item.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => handleHistoryClick(item.query)}
                >
                  <Box className="flex items-center flex-1">
                    <Icon
                      icon="zi-clock-1"
                      size={18}
                      className="text-gray-400 mr-3"
                    />
                    <Text size="small" className="text-gray-700">
                      {item.query}
                    </Text>
                  </Box>
                  <Icon
                    icon="zi-close"
                    size={18}
                    className="text-gray-400 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveHistoryItem(item.id);
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Empty State */}
        {showEmptyState && (
          <EmptyState
            icon="zi-search"
            title="Không tìm thấy kết quả"
            description={`Không có kết quả cho "${query}"`}
          />
        )}

        {/* Search Results */}
        {!loading && hasResults && (
          <Box>
            {/* Stores */}
            {filteredStores.length > 0 && (
              <Box className="mb-6">
                <Text.Title size="small" className="mb-3">
                  Cửa hàng ({filteredStores.length})
                </Text.Title>
                {filteredStores.map((store) => (
                  <StoreCard
                    key={store.id}
                    store={store}
                    onClick={handleStoreClick}
                  />
                ))}
              </Box>
            )}

            {/* Products */}
            {filteredProducts.length > 0 && (
              <Box>
                <Text.Title size="small" className="mb-3">
                  Món ăn ({filteredProducts.length})
                </Text.Title>
                <Box className="grid grid-cols-1 gap-3">
                  {filteredProducts.map((product) => (
                    <Box
                      key={product.id}
                      className="bg-white rounded-lg overflow-hidden shadow-sm cursor-pointer active:opacity-80 border border-gray-100"
                      onClick={() => handleProductClick(product)}
                    >
                      <Box className="flex items-start p-3">
                        {/* Product Image */}
                        <Box className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0 mr-3">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <Box className="w-full h-full flex items-center justify-center">
                              <Icon
                                icon="zi-food"
                                size={32}
                                className="text-gray-400"
                              />
                            </Box>
                          )}
                        </Box>

                        {/* Product Info */}
                        <Box className="flex-1">
                          <Text
                            size="small"
                            className="font-medium line-clamp-1 mb-1"
                          >
                            {product.name}
                          </Text>
                          {product.description && (
                            <Text
                              size="xSmall"
                              className="text-gray-500 line-clamp-2 mb-2"
                            >
                              {product.description}
                            </Text>
                          )}

                          {/* Store info */}
                          <Box className="flex items-center">
                            <Icon
                              icon="zi-location"
                              size={14}
                              className="text-gray-400 mr-1"
                            />
                            <Text size="xSmall" className="text-gray-600">
                              {MOCK_STORES.find((s) => s.id === product.storeId)
                                ?.name || "Unknown"}
                            </Text>
                          </Box>
                        </Box>

                        {/* Price */}
                        <Box className="text-right ml-2">
                          <Text
                            size="small"
                            className="font-semibold text-blue-600"
                          >
                            {product.basePrice.toLocaleString()}đ
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Popular searches / suggestions */}
      {!query.trim() && !showHistory && (
        <Box className="px-4">
          <Box className="bg-white rounded-lg p-4">
            <Text size="small" className="font-semibold text-gray-700 mb-3">
              Tìm kiếm phổ biến
            </Text>
            <Box className="flex flex-wrap gap-2">
              {[
                "Cà phê",
                "Trà sữa",
                "Bánh mì",
                "Cơm tấm",
                "Pizza",
                "Burger",
              ].map((keyword) => (
                <Box
                  key={keyword}
                  className="px-3 py-2 bg-gray-100 rounded-full cursor-pointer hover:bg-gray-200"
                  onClick={() => {
                    setQuery(keyword);
                    handleSearch(keyword);
                  }}
                >
                  <Text size="xSmall" className="text-gray-700">
                    {keyword}
                  </Text>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Page>
  );
};

export default SearchPage;
