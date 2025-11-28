import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, Input } from "zmp-ui";
import BannerSlider from "@/components/common/banner-slider";
import CategoryTabs from "@/components/common/category-tabs";
import StoreCard from "@/components/store/store-card";
import StoreFilter from "@/components/store/store-filter";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { useLocation } from "@/hooks/use-location";
import { storeService } from "@/services/store.service";
import { Store, StoreType, StoreFilterParams } from "@/types";
import { STORE_CATEGORIES, BANNER_DATA } from "@/utils/constants";
import { calculateDistance } from "@/utils/helpers";

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { location, loading: locationLoading } = useLocation();

  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<StoreType | undefined>();
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<StoreFilterParams>({});
  const [searchQuery, setSearchQuery] = useState("");

  // Load stores
  const loadStores = async () => {
    setLoading(true);
    try {
      const params: StoreFilterParams = {
        ...filters,
        storeType: activeCategory,
        lat: location?.lat,
        lng: location?.lng,
        maxDistance: 10,
        sortBy: "distance",
      };

      const response = await storeService.getStores(params);

      // Calculate distance if location available (chỉ khi chưa có distance)
      let storesWithDistance = response.items;
      if (location) {
        storesWithDistance = response.items.map((store) => {
          // Nếu đã có distance từ mock thì giữ nguyên
          if (store.distance !== undefined) {
            return store;
          }
          // Tính distance nếu chưa có
          return {
            ...store,
            distance:
              store.lat && store.lng
                ? calculateDistance(location, {
                    lat: store.lat,
                    lng: store.lng,
                  })
                : undefined,
          };
        });
      }

      setStores(storesWithDistance);
    } catch (error) {
      console.error("Error loading stores:", error);
      setStores([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStores();
  }, [activeCategory, filters, location]);

  // Filter stores by search query
  const filteredStores = searchQuery
    ? stores.filter((store) =>
        store.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : stores;

  const handleStoreClick = (store: Store) => {
    navigate(`/store/${store.id}`);
  };

  const handleBannerClick = (banner: any) => {
    if (banner.link) {
      navigate(banner.link);
    }
  };

  const handleCategoryChange = (type: StoreType) => {
    setActiveCategory(activeCategory === type ? undefined : type);
  };

  const handleApplyFilter = (newFilters: StoreFilterParams) => {
    setFilters(newFilters);
  };

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-white sticky top-0 z-10 shadow-sm">
        <Box className="p-4">
          {/* Location */}
          <Box className="flex items-center justify-between mb-3">
            <Box className="flex items-center flex-1">
              <Icon
                icon="zi-location-solid"
                size={20}
                className="text-primary mr-2"
              />
              {locationLoading ? (
                <Text size="small" className="text-gray-500">
                  Đang lấy vị trí...
                </Text>
              ) : location ? (
                <Box className="flex flex-col">
                  <Text size="small" className="text-gray-700 font-medium">
                    Vị trí hiện tại
                  </Text>
                  <Text size="xSmall" className="text-gray-500">
                    Quận 1, TP.HCM
                  </Text>
                </Box>
              ) : (
                <Text size="small" className="text-red-500">
                  Không thể lấy vị trí
                </Text>
              )}
              <Icon
                icon="zi-chevron-down"
                size={16}
                className="ml-1 text-gray-400"
              />
            </Box>
            <Icon
              icon="zi-notif"
              size={24}
              className="text-gray-700 cursor-pointer"
            />
          </Box>

          {/* Search */}
          <Box className="flex gap-2">
            <Box
              className="flex-1 bg-gray-100 rounded-lg px-4 py-2 cursor-pointer"
              onClick={() => navigate("/search")}
            >
              <Box className="flex items-center">
                <Icon
                  icon="zi-search"
                  size={18}
                  className="text-gray-400 mr-2"
                />
                <Text size="small" className="text-gray-500">
                  Tìm cửa hàng, món ăn...
                </Text>
              </Box>
            </Box>
            <Button
              icon={<Icon icon="zi-filter" />}
              onClick={() => setShowFilter(true)}
              variant="secondary"
            />
          </Box>
        </Box>

        {/* Categories */}
        <Box className="px-4 pb-3">
          <CategoryTabs
            categories={STORE_CATEGORIES}
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
          />
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {/* Banner */}
        <BannerSlider banners={BANNER_DATA} onBannerClick={handleBannerClick} />

        {/* Section title */}
        <Box className="flex items-center justify-between mb-3">
          <Text.Title size="small">
            {activeCategory
              ? STORE_CATEGORIES.find((c) => c.type === activeCategory)?.label
              : "Cửa hàng gần bạn"}
          </Text.Title>
          {!loading && filteredStores.length > 0 && (
            <Text size="xSmall" className="text-gray-500">
              {filteredStores.length} cửa hàng
            </Text>
          )}
        </Box>

        {/* Store list */}
        {loading ? (
          <Loading />
        ) : filteredStores.length > 0 ? (
          <Box>
            {filteredStores.map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                onClick={handleStoreClick}
              />
            ))}
          </Box>
        ) : (
          <EmptyState
            icon="zi-restaurant"
            title="Không tìm thấy cửa hàng"
            description={
              searchQuery
                ? "Thử tìm kiếm với từ khóa khác"
                : activeCategory
                ? "Không có cửa hàng nào trong danh mục này"
                : "Không có cửa hàng nào trong khu vực này"
            }
          />
        )}
      </Box>

      {/* Filter sheet */}
      <StoreFilter
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        filters={filters}
        onApply={handleApplyFilter}
      />
    </Page>
  );
};

export default HomePage;
