import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, Page, Text, Icon } from "zmp-ui";
import OrderCard from "@/components/order/order-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { orderService } from "@/services/order.service";
import { Order, OrderStatus } from "@/types";

type OrderTab = "all" | "pending" | "shipping" | "completed" | "cancelled";

interface TabItem {
  key: OrderTab;
  label: string;
  statuses: OrderStatus[];
}

const TABS: TabItem[] = [
  {
    key: "all",
    label: "Tất cả",
    statuses: [],
  },
  {
    key: "pending",
    label: "Chờ xác nhận",
    statuses: ["PENDING", "CONFIRMED"],
  },
  {
    key: "shipping",
    label: "Đang giao",
    statuses: ["PREPARING", "SHIPPING"],
  },
  {
    key: "completed",
    label: "Hoàn thành",
    statuses: ["COMPLETED"],
  },
  {
    key: "cancelled",
    label: "Đã hủy",
    statuses: ["CANCELLED", "REFUND_REQUESTED", "REFUNDED"],
  },
];

const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OrderTab>(
    (searchParams.get("tab") as OrderTab) || "all"
  );

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, activeTab]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const userId = 1; // Mock user ID
      const data = await orderService.getOrdersByUser(userId);
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    const tab = TABS.find((t) => t.key === activeTab);

    if (!tab || tab.statuses.length === 0) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter((order) =>
      tab.statuses.includes(order.orderStatus)
    );

    setFilteredOrders(filtered);
  };

  const handleTabChange = (tab: OrderTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleOrderClick = (order: Order) => {
    navigate(`/order/${order.id}`);
  };

  const handleRefresh = () => {
    loadOrders();
  };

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
            <Text.Title size="large">Đơn hàng của tôi</Text.Title>
          </Box>
          <Icon
            icon="zi-redo"
            size={24}
            className="cursor-pointer text-gray-600"
            onClick={handleRefresh}
          />
        </Box>

        {/* Tabs */}
        <Box className="flex overflow-x-auto hide-scrollbar">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count =
              tab.statuses.length === 0
                ? orders.length
                : orders.filter((o) => tab.statuses.includes(o.orderStatus))
                    .length;

            return (
              <Box
                key={tab.key}
                className={`flex-shrink-0 px-4 py-3 cursor-pointer border-b-2 transition-colors ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600"
                }`}
                onClick={() => handleTabChange(tab.key)}
              >
                <Text
                  size="small"
                  className={`whitespace-nowrap ${
                    isActive ? "font-semibold" : ""
                  }`}
                >
                  {tab.label}
                  {count > 0 && ` (${count})`}
                </Text>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {loading ? (
          <Loading />
        ) : filteredOrders.length > 0 ? (
          <Box>
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onClick={handleOrderClick}
              />
            ))}
          </Box>
        ) : (
          <EmptyState
            icon="zi-note"
            title={
              activeTab === "all"
                ? "Chưa có đơn hàng nào"
                : `Chưa có đơn hàng ${TABS.find(
                    (t) => t.key === activeTab
                  )?.label.toLowerCase()}`
            }
            description="Các đơn hàng của bạn sẽ hiển thị ở đây"
          />
        )}

        {/* Quick actions when empty */}
        {!loading && orders.length === 0 && (
          <Box className="mt-6 space-y-3">
            <Box
              className="bg-white rounded-lg p-4 flex items-center cursor-pointer active:opacity-80"
              onClick={() => navigate("/")}
            >
              <Box className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mr-3">
                <Icon icon="zi-home" size={24} className="text-blue-600" />
              </Box>
              <Box className="flex-1">
                <Text size="small" className="font-semibold text-gray-800 mb-1">
                  Khám phá cửa hàng
                </Text>
                <Text size="xSmall" className="text-gray-500">
                  Tìm món ngon gần bạn
                </Text>
              </Box>
              <Icon
                icon="zi-chevron-right"
                size={20}
                className="text-gray-400"
              />
            </Box>

            <Box
              className="bg-white rounded-lg p-4 flex items-center cursor-pointer active:opacity-80"
              onClick={() => navigate("/search")}
            >
              <Box className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mr-3">
                <Icon icon="zi-search" size={24} className="text-orange-600" />
              </Box>
              <Box className="flex-1">
                <Text size="small" className="font-semibold text-gray-800 mb-1">
                  Tìm kiếm món ăn
                </Text>
                <Text size="xSmall" className="text-gray-500">
                  Tìm theo tên món hoặc cửa hàng
                </Text>
              </Box>
              <Icon
                icon="zi-chevron-right"
                size={20}
                className="text-gray-400"
              />
            </Box>
          </Box>
        )}
      </Box>

      {/* Floating tips when has orders */}
      {!loading && orders.length > 0 && (
        <Box className="px-4 py-4">
          <Box className="bg-blue-50 rounded-lg p-4 flex items-start">
            <Icon
              icon="zi-info-circle"
              size={20}
              className="text-blue-600 mr-3 mt-0.5"
            />
            <Box className="flex-1">
              <Text size="small" className="text-blue-800 font-semibold mb-1">
                Mẹo nhỏ
              </Text>
              <Text size="xSmall" className="text-blue-700">
                Bạn có thể theo dõi trạng thái đơn hàng theo thời gian thực.
                Click vào đơn để xem chi tiết!
              </Text>
            </Box>
          </Box>
        </Box>
      )}
    </Page>
  );
};

export default OrdersPage;
