import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, useSnackbar } from "zmp-ui";
import OrderTracking from "@/components/order/order-tracking";
import OrderActions from "@/components/order/order-actions";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { orderService } from "@/services/order.service";
import { storeService } from "@/services/store.service";
import { Order, OrderItem, Store } from "@/types";
import { formatCurrency } from "@/utils/format";

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      console.log("Loading order detail for ID:", id);
      loadOrderDetail(parseInt(id));
    } else {
      setError("Order ID is missing");
      setLoading(false);
    }
  }, [id]);

  const loadOrderDetail = async (orderId: number) => {
    setLoading(true);
    setError(null);

    try {
      console.log("Fetching order:", orderId);
      const data = await orderService.getOrderById(orderId);

      console.log("Order data received:", data);

      if (data) {
        setOrder(data.order);
        setOrderItems(data.items);

        // Load store info
        console.log("Loading store:", data.order.storeId);
        const storeData = await storeService.getStoreById(data.order.storeId);
        console.log("Store data:", storeData);
        setStore(storeData);
      } else {
        setError("Không tìm thấy đơn hàng");
      }
    } catch (error) {
      console.error("Error loading order:", error);
      setError("Không thể tải đơn hàng");
      openSnackbar({ type: "error", text: "Không thể tải đơn hàng" });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = () => {
    openSnackbar({ type: "success", text: "Đã hủy đơn hàng" });
    if (id) {
      loadOrderDetail(parseInt(id));
    }
  };

  const handleRequestRefund = () => {
    openSnackbar({ type: "success", text: "Đã gửi yêu cầu hoàn tiền" });
    if (id) {
      loadOrderDetail(parseInt(id));
    }
  };

  const handleReorder = () => {
    // Navigate to store or add items to cart
    if (order) {
      navigate(`/store/${order.storeId}`);
    }
  };

  const handleCopyOrderCode = () => {
    if (order) {
      navigator.clipboard.writeText(order.code);
      openSnackbar({ type: "success", text: "Đã sao chép mã đơn hàng" });
    }
  };

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  if (error || !order) {
    return (
      <Page className="bg-gray-50">
        <Box className="bg-white px-4 py-3 flex items-center border-b border-gray-200">
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer mr-3"
            onClick={() => navigate(-1)}
          />
          <Text.Title size="large">Chi tiết đơn hàng</Text.Title>
        </Box>

        <EmptyState
          icon="zi-close-circle"
          title={error || "Không tìm thấy đơn hàng"}
          description="Đơn hàng không tồn tại hoặc đã bị xóa"
        />

        <Box className="px-4 mt-4 space-y-2">
          <Button fullWidth onClick={() => navigate("/orders")}>
            Xem đơn hàng khác
          </Button>
          <Button fullWidth variant="secondary" onClick={() => navigate("/")}>
            Về trang chủ
          </Button>
        </Box>
      </Page>
    );
  }

  const statusInfo = orderService.getOrderStatusInfo(order.orderStatus);

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10">
        <Box className="flex items-center">
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer mr-3"
            onClick={() => navigate(-1)}
          />
          <Text.Title size="large">Chi tiết đơn hàng</Text.Title>
        </Box>
      </Box>

      <Box className="px-4 py-4 pb-20">
        {/* Order Status Card */}
        <Box className={`${statusInfo.bgColor} rounded-lg p-4 mb-4`}>
          <Box className="flex items-center mb-2">
            <Icon
              icon={statusInfo.icon}
              size={24}
              className={`${statusInfo.color} mr-2`}
            />
            <Text.Title size="small" className={statusInfo.color}>
              {statusInfo.label}
            </Text.Title>
          </Box>
          <Box className="flex items-center justify-between">
            <Text size="small" className="text-gray-600">
              Mã đơn hàng: <span className="font-semibold">{order.code}</span>
            </Text>
            <Icon
              icon="zi-copy"
              size={20}
              className="text-gray-600 cursor-pointer"
              onClick={handleCopyOrderCode}
            />
          </Box>
          <Text size="xSmall" className="text-gray-500 mt-1">
            Đặt lúc: {new Date(order.createdAt).toLocaleString("vi-VN")}
          </Text>
        </Box>

        {/* Order Tracking */}
        <Box className="mb-4">
          <OrderTracking
            currentStatus={order.orderStatus}
            createdAt={order.createdAt}
            confirmedAt={order.updatedAt}
            completedAt={
              order.orderStatus === "COMPLETED" ? order.updatedAt : undefined
            }
            cancelledAt={
              order.orderStatus === "CANCELLED" ? order.updatedAt : undefined
            }
          />
        </Box>

        {/* Store Info */}
        {store && (
          <Box className="bg-white rounded-lg p-4 mb-4">
            <Text.Title size="small" className="mb-3">
              Thông tin cửa hàng
            </Text.Title>
            <Box
              className="flex items-center cursor-pointer"
              onClick={() => navigate(`/store/${store.id}`)}
            >
              {store.logoUrl && (
                <img
                  src={store.logoUrl}
                  alt=""
                  className="w-12 h-12 rounded-full mr-3 object-cover"
                />
              )}
              <Box className="flex-1">
                <Text size="small" className="font-semibold">
                  {store.name}
                </Text>
                <Text size="xSmall" className="text-gray-500">
                  {store.addressLine}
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

        {/* Delivery Info */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Thông tin{" "}
            {order.deliveryMethod === "DELIVERY" ? "giao hàng" : "nhận hàng"}
          </Text.Title>

          {order.deliveryMethod === "DELIVERY" ? (
            <Box>
              <Box className="flex items-start mb-2">
                <Icon
                  icon="zi-user"
                  size={18}
                  className="text-gray-500 mr-2 mt-0.5"
                />
                <Box className="flex-1">
                  <Text size="small" className="font-medium">
                    {order.shippingName}
                  </Text>
                  <Text size="small" className="text-gray-600">
                    {order.shippingPhone}
                  </Text>
                </Box>
              </Box>
              <Box className="flex items-start">
                <Icon
                  icon="zi-location"
                  size={18}
                  className="text-gray-500 mr-2 mt-0.5"
                />
                <Text size="small" className="text-gray-600 flex-1">
                  {order.shippingAddr}
                </Text>
              </Box>
            </Box>
          ) : (
            <Box className="flex items-start">
              <Icon
                icon="zi-location"
                size={18}
                className="text-gray-500 mr-2 mt-0.5"
              />
              <Box className="flex-1">
                <Text size="small" className="font-medium mb-1">
                  Tự đến lấy tại cửa hàng
                </Text>
                {store && (
                  <Text size="small" className="text-gray-600">
                    {store.addressLine}
                  </Text>
                )}
              </Box>
            </Box>
          )}
        </Box>

        {/* Order Items */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Chi tiết đơn hàng
          </Text.Title>

          {orderItems.map((item) => (
            <Box
              key={item.id}
              className="flex items-start py-3 border-b border-gray-100 last:border-0"
            >
              <Box className="flex-1">
                <Text size="small" className="font-medium mb-1">
                  {item.productName}
                </Text>
                {item.variantName && (
                  <Text size="xSmall" className="text-gray-500 mb-1">
                    {item.variantName}
                  </Text>
                )}
                {item.addonsJson && item.addonsJson.length > 0 && (
                  <Box className="mb-1">
                    {item.addonsJson.map((addon: any, idx: number) => (
                      <Text key={idx} size="xSmall" className="text-gray-600">
                        + {addon.name}
                        {addon.priceDelta > 0 &&
                          ` (+${formatCurrency(addon.priceDelta)})`}
                      </Text>
                    ))}
                  </Box>
                )}
                <Text size="small" className="text-gray-600">
                  {formatCurrency(item.unitPrice)} x {item.quantity}
                </Text>
              </Box>
              <Text size="small" className="font-semibold">
                {formatCurrency(item.lineTotal)}
              </Text>
            </Box>
          ))}
        </Box>

        {/* Order Note */}
        {order.noteUser && (
          <Box className="bg-white rounded-lg p-4 mb-4">
            <Text.Title size="small" className="mb-2">
              Ghi chú
            </Text.Title>
            <Text size="small" className="text-gray-600">
              {order.noteUser}
            </Text>
          </Box>
        )}

        {/* Payment Info */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Thông tin thanh toán
          </Text.Title>

          <Box className="space-y-2">
            <Box className="flex items-center justify-between">
              <Text size="small" className="text-gray-600">
                Tạm tính
              </Text>
              <Text size="small">{formatCurrency(order.subtotal)}</Text>
            </Box>

            {order.discountTotal > 0 && (
              <Box className="flex items-center justify-between">
                <Text size="small" className="text-gray-600">
                  Giảm giá
                  {order.voucherCode && (
                    <Text size="xSmall" className="text-blue-600 ml-1">
                      ({order.voucherCode})
                    </Text>
                  )}
                </Text>
                <Text size="small" className="text-green-600">
                  -{formatCurrency(order.discountTotal)}
                </Text>
              </Box>
            )}

            <Box className="flex items-center justify-between">
              <Text size="small" className="text-gray-600">
                Phí giao hàng
              </Text>
              <Text size="small">
                {order.shippingFee > 0
                  ? formatCurrency(order.shippingFee)
                  : "Miễn phí"}
              </Text>
            </Box>

            <Box className="flex items-center justify-between pt-2 border-t border-gray-200">
              <Text size="large" className="font-semibold">
                Tổng cộng
              </Text>
              <Text size="large" className="font-bold text-blue-600">
                {formatCurrency(order.totalAmount)}
              </Text>
            </Box>
          </Box>

          <Box className="mt-3 pt-3 border-t border-gray-100">
            <Box className="flex items-center justify-between">
              <Text size="small" className="text-gray-600">
                Phương thức thanh toán
              </Text>
              <Text size="small" className="font-medium">
                {order.paymentMethod === "COD" ? "Tiền mặt" : "ZaloPay"}
              </Text>
            </Box>
            <Box className="flex items-center justify-between mt-2">
              <Text size="small" className="text-gray-600">
                Trạng thái thanh toán
              </Text>
              <Text
                size="small"
                className={`font-medium ${
                  order.paymentStatus === "PAID"
                    ? "text-green-600"
                    : order.paymentStatus === "FAILED"
                    ? "text-red-600"
                    : "text-yellow-600"
                }`}
              >
                {order.paymentStatus === "PAID"
                  ? "Đã thanh toán"
                  : order.paymentStatus === "FAILED"
                  ? "Thanh toán thất bại"
                  : "Chưa thanh toán"}
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Actions */}
        <OrderActions
          order={order}
          onCancel={handleCancelOrder}
          onRefund={handleRequestRefund}
          onReorder={handleReorder}
        />
      </Box>
    </Page>
  );
};

export default OrderDetailPage;
