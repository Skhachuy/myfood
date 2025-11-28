import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Input, useSnackbar } from "zmp-ui";
import VoucherCard from "@/components/common/voucher-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { voucherService } from "@/services/voucher.service";
import { Voucher, VoucherDiscountType } from "@/types";

type VoucherTab = "all" | "percent" | "fixed" | "freeship";

const VouchersPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [filteredVouchers, setFilteredVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<VoucherTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadVouchers();
  }, []);

  useEffect(() => {
    filterVouchers();
  }, [vouchers, activeTab, searchQuery]);

  const loadVouchers = async () => {
    setLoading(true);
    try {
      const data = await voucherService.getAllVouchers();
      setVouchers(data);
    } catch (error) {
      console.error("Error loading vouchers:", error);
      openSnackbar({ type: "error", text: "Không thể tải danh sách voucher" });
    } finally {
      setLoading(false);
    }
  };

  const filterVouchers = () => {
    let filtered = [...vouchers];

    // Filter by tab
    if (activeTab !== "all") {
      const typeMap: { [key in VoucherTab]: VoucherDiscountType | null } = {
        all: null,
        percent: VoucherDiscountType.PERCENT,
        fixed: VoucherDiscountType.FIXED,
        freeship: VoucherDiscountType.FREESHIP,
      };

      const type = typeMap[activeTab];
      if (type) {
        filtered = filtered.filter((v) => v.discountType === type);
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((v) => v.code.toLowerCase().includes(query));
    }

    setFilteredVouchers(filtered);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    openSnackbar({
      type: "success",
      text: `Đã sao chép mã "${code}"`,
      duration: 2000,
    });
  };

  const handleRefresh = () => {
    loadVouchers();
  };

  const getTabCount = (tab: VoucherTab): number => {
    if (tab === "all") return vouchers.length;

    const typeMap: { [key in VoucherTab]: VoucherDiscountType | null } = {
      all: null,
      percent: VoucherDiscountType.PERCENT,
      fixed: VoucherDiscountType.FIXED,
      freeship: VoucherDiscountType.FREESHIP,
    };

    const type = typeMap[tab];
    return type ? vouchers.filter((v) => v.discountType === type).length : 0;
  };

  const tabs: Array<{ key: VoucherTab; label: string; icon: string }> = [
    { key: "all", label: "Tất cả", icon: "zi-star" },
    { key: "percent", label: "Giảm %", icon: "zi-star" },
    { key: "fixed", label: "Giảm tiền", icon: "zi-coin" },
    { key: "freeship", label: "Free Ship", icon: "zi-call-forwarding" },
  ];

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-white sticky top-0 z-10 shadow-sm">
        <Box className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <Box className="flex items-center">
            <Icon
              icon="zi-chevron-left"
              size={24}
              className="cursor-pointer mr-3"
              onClick={() => navigate(-1)}
            />
            <Text.Title size="large">Ưu đãi của tôi</Text.Title>
          </Box>
          <Icon
            icon="zi-redo"
            size={24}
            className="cursor-pointer text-gray-600"
            onClick={handleRefresh}
          />
        </Box>

        {/* Search */}
        <Box className="px-4 py-3 border-b border-gray-100">
          <Input
            type="search"
            placeholder="Tìm mã voucher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            clearable
            onClear={() => setSearchQuery("")}
          />
        </Box>

        {/* Tabs */}
        <Box className="flex overflow-x-auto hide-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = getTabCount(tab.key);

            return (
              <Box
                key={tab.key}
                className={`flex-shrink-0 px-4 py-3 cursor-pointer border-b-2 transition-colors ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600"
                }`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Box className="flex items-center whitespace-nowrap">
                  <Icon icon={tab.icon} size={18} className="mr-1" />
                  <Text
                    size="small"
                    className={isActive ? "font-semibold" : ""}
                  >
                    {tab.label}
                    {count > 0 && ` (${count})`}
                  </Text>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {loading ? (
          <Loading />
        ) : filteredVouchers.length > 0 ? (
          <Box>
            {/* Stats Card */}
            <Box className="bg-gradient-to-r from-orange-400 to-pink-500 rounded-lg p-4 mb-4 text-white">
              <Box className="flex items-center justify-between">
                <Box className="flex items-center">
                  <Box className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-3">
                    <Icon
                      icon="zi-star-solid"
                      size={24}
                      className="text-white"
                    />
                  </Box>
                  <Box>
                    <Text size="large" className="font-bold text-white">
                      {filteredVouchers.length} ưu đãi
                    </Text>
                    <Text size="xSmall" className="text-white/90">
                      Đang có thể sử dụng
                    </Text>
                  </Box>
                </Box>
                <Icon icon="zi-gift" size={40} className="text-white/30" />
              </Box>
            </Box>

            {/* Voucher List */}
            <Box className="space-y-3">
              {filteredVouchers.map((voucher) => (
                <VoucherCard
                  key={voucher.id}
                  voucher={voucher}
                  showCopyButton
                  onCopy={handleCopyCode}
                />
              ))}
            </Box>
          </Box>
        ) : (
          <Box>
            <EmptyState
              icon="zi-star"
              title={
                searchQuery
                  ? "Không tìm thấy voucher"
                  : activeTab === "all"
                  ? "Chưa có voucher nào"
                  : "Không có voucher loại này"
              }
              description={
                searchQuery
                  ? "Thử tìm kiếm với từ khóa khác"
                  : "Các ưu đãi sẽ xuất hiện ở đây"
              }
            />

            {!searchQuery && (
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
                      Cách sử dụng voucher
                    </Text>
                    <Text size="xSmall" className="text-blue-700 mb-2">
                      • Sao chép mã voucher từ danh sách
                    </Text>
                    <Text size="xSmall" className="text-blue-700 mb-2">
                      • Thêm món vào giỏ hàng
                    </Text>
                    <Text size="xSmall" className="text-blue-700 mb-2">
                      • Nhập mã ở trang thanh toán
                    </Text>
                    <Text size="xSmall" className="text-blue-700">
                      • Hoàn thành đặt hàng để nhận ưu đãi
                    </Text>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Floating Info */}
      {!loading && filteredVouchers.length > 0 && (
        <Box className="px-4 pb-4">
          <Box className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
            <Box className="flex items-start">
              <Icon
                icon="zi-clock-1"
                size={20}
                className="text-purple-600 mr-3 mt-0.5"
              />
              <Box className="flex-1">
                <Text
                  size="small"
                  className="text-purple-800 font-semibold mb-1"
                >
                  Lưu ý thời hạn
                </Text>
                <Text size="xSmall" className="text-purple-700">
                  Một số voucher có thời hạn sử dụng ngắn. Hãy kiểm tra thời
                  gian hết hạn trước khi sử dụng để không bỏ lỡ ưu đãi nhé!
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Page>
  );
};

export default VouchersPage;
