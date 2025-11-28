import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, useSnackbar } from "zmp-ui";
import StoreCard from "@/components/store/store-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { userService } from "@/services/user.service";
import { Store } from "@/types";

const FavoritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const data = await userService.getFavoriteStores();
      setStores(data);
    } catch (error) {
      console.error("Error loading favorites:", error);
      openSnackbar({
        type: "error",
        text: "Không thể tải danh sách yêu thích",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStoreClick = (store: Store) => {
    navigate(`/store/${store.id}`);
  };

  const handleRemoveFavorite = async (
    storeId: number,
    event: React.MouseEvent
  ) => {
    event.stopPropagation(); // Prevent store card click

    // Optimistic update
    setRemovingIds((prev) => new Set(prev).add(storeId));

    try {
      const success = await userService.removeFavoriteStore(storeId);

      if (success) {
        setStores((prev) => prev.filter((store) => store.id !== storeId));
        openSnackbar({
          type: "success",
          text: "Đã xóa khỏi yêu thích",
          action: {
            text: "Hoàn tác",
            onClick: async () => {
              await userService.toggleFavoriteStore(storeId);
              loadFavorites();
            },
          },
        });
      }
    } catch (error) {
      console.error("Error removing favorite:", error);
      openSnackbar({ type: "error", text: "Không thể xóa khỏi yêu thích" });
    } finally {
      setRemovingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(storeId);
        return newSet;
      });
    }
  };

  const handleRefresh = () => {
    loadFavorites();
  };

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-white sticky top-0 z-10 shadow-sm">
        <Box className="flex items-center justify-between px-4 py-3">
          <Box className="flex items-center">
            <Icon
              icon="zi-chevron-left"
              size={24}
              className="cursor-pointer mr-3"
              onClick={() => navigate(-1)}
            />
            <Text.Title size="large">Yêu thích</Text.Title>
          </Box>
          <Icon
            icon="zi-redo"
            size={24}
            className="cursor-pointer text-gray-600"
            onClick={handleRefresh}
          />
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {loading ? (
          <Loading />
        ) : stores.length > 0 ? (
          <Box>
            {/* Stats */}
            <Box className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-4 mb-4">
              <Box className="flex items-center justify-between">
                <Box className="flex items-center">
                  <Box className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-3">
                    <Icon
                      icon="zi-heart-solid"
                      size={24}
                      className="text-red-500"
                    />
                  </Box>
                  <Box>
                    <Text size="large" className="font-bold text-gray-800">
                      {stores.length} cửa hàng
                    </Text>
                    <Text size="xSmall" className="text-gray-600">
                      Đang theo dõi
                    </Text>
                  </Box>
                </Box>
                <Icon
                  icon="zi-star-solid"
                  size={32}
                  className="text-yellow-400"
                />
              </Box>
            </Box>

            {/* Store List */}
            {stores.map((store) => (
              <Box key={store.id} className="relative mb-3">
                <StoreCard store={store} onClick={handleStoreClick} />

                {/* Remove button overlay */}
                <Box
                  className={`absolute top-2 right-2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shadow-md transition-all ${
                    removingIds.has(store.id)
                      ? "bg-gray-300"
                      : "bg-white hover:bg-red-50"
                  }`}
                  onClick={(e) => handleRemoveFavorite(store.id, e)}
                >
                  {removingIds.has(store.id) ? (
                    <Icon
                      icon="zi-loading"
                      size={20}
                      className="text-gray-500"
                    />
                  ) : (
                    <Icon
                      icon="zi-heart-solid"
                      size={20}
                      className="text-red-500"
                    />
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Box>
            <EmptyState
              icon="zi-heart"
              title="Chưa có cửa hàng yêu thích"
              description="Bấm vào biểu tượng trái tim ở trang chi tiết cửa hàng để lưu vào danh sách yêu thích"
            />

            {/* Quick actions */}
            <Box className="mt-6 space-y-3">
              <Button fullWidth onClick={() => navigate("/")}>
                <Icon icon="zi-home" size={20} className="mr-2" />
                Khám phá cửa hàng
              </Button>

              <Button
                fullWidth
                variant="secondary"
                onClick={() => navigate("/search")}
              >
                <Icon icon="zi-search" size={20} className="mr-2" />
                Tìm kiếm cửa hàng
              </Button>
            </Box>

            {/* Info box */}
            <Box className="mt-6 bg-blue-50 rounded-lg p-4">
              <Box className="flex items-start">
                <Icon
                  icon="zi-info-circle"
                  size={20}
                  className="text-blue-600 mr-3 mt-0.5"
                />
                <Box className="flex-1">
                  <Text
                    size="small"
                    className="text-blue-800 font-semibold mb-2"
                  >
                    Mẹo nhỏ
                  </Text>
                  <Text size="xSmall" className="text-blue-700 mb-2">
                    • Lưu cửa hàng yêu thích để dễ dàng đặt hàng lần sau
                  </Text>
                  <Text size="xSmall" className="text-blue-700 mb-2">
                    • Nhận thông báo khi có khuyến mãi từ cửa hàng
                  </Text>
                  <Text size="xSmall" className="text-blue-700">
                    • Truy cập nhanh từ trang Yêu thích
                  </Text>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Floating tips when has favorites */}
      {!loading && stores.length > 0 && (
        <Box className="px-4 pb-4">
          <Box className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
            <Box className="flex items-start">
              <Icon
                icon="zi-star"
                size={20}
                className="text-purple-600 mr-3 mt-0.5"
              />
              <Box className="flex-1">
                <Text
                  size="small"
                  className="text-purple-800 font-semibold mb-1"
                >
                  Ưu đãi độc quyền
                </Text>
                <Text size="xSmall" className="text-purple-700">
                  Các cửa hàng yêu thích của bạn thường xuyên có ưu đãi đặc
                  biệt. Theo dõi để không bỏ lỡ!
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Page>
  );
};

export default FavoritesPage;
