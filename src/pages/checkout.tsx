import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Page,
  Text,
  Icon,
  Button,
  Input,
  Sheet,
  useSnackbar,
} from "zmp-ui";
import AddressPicker from "@/components/common/address-picker";
import Dialog from "@/components/common/dialog";
import CartSummary from "@/components/cart/cart-summary";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { cartService } from "@/services/cart.service";
import { orderService } from "@/services/order.service";
import { userService } from "@/services/user.service";
import { voucherService } from "@/services/voucher.service";
import { productService } from "@/services/product.service";
import { storeService } from "@/services/store.service";
import {
  Cart,
  CartItem,
  UserAddress,
  Store,
  Product,
  PaymentMethod,
  DeliveryMethod,
  CreateAddressPayload,
} from "@/types";
import { MOCK_PRODUCT_VARIANTS } from "@/mock/products.mock";
import { formatCurrency } from "@/utils/format";

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [cart, setCart] = useState<Cart | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<{ [key: number]: Product }>({});
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Delivery & Address
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    DeliveryMethod.DELIVERY
  );
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(
    null
  );
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.COD
  );

  // Voucher
  const [selectedVoucher, setSelectedVoucher] = useState<any>(undefined);

  // Note
  const [note, setNote] = useState("");

  // Dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // New address form
  const [newAddress, setNewAddress] = useState<CreateAddressPayload>({
    recipientName: "",
    recipientPhone: "",
    addressLine: "",
    label: "",
    isDefault: false,
  });

  useEffect(() => {
    loadCheckoutData();
  }, []);

  const loadCheckoutData = async () => {
    setLoading(true);
    try {
      const userId = 1; // Mock user ID

      // Load cart
      const cartData = await cartService.getCurrentCart(userId);

      if (!cartData.cart || cartData.items.length === 0) {
        openSnackbar({ type: "error", text: "Giỏ hàng trống" });
        navigate("/cart");
        return;
      }

      setCart(cartData.cart);
      setCartItems(cartData.items);
      setDeliveryMethod(cartData.cart.deliveryMethod);
      setNote(cartData.cart.note || "");

      // Load products
      const productIds = [
        ...new Set(cartData.items.map((item) => item.productId)),
      ];
      const productsMap: { [key: number]: Product } = {};

      for (const productId of productIds) {
        const product = await productService.getProductById(productId);
        if (product) {
          productsMap[productId] = product;
        }
      }
      setProducts(productsMap);

      // Load store
      const storeData = await storeService.getStoreById(cartData.cart.storeId);
      setStore(storeData);

      // Load addresses
      const addressesData = await userService.getAddresses(userId);
      setAddresses(addressesData);

      // Set default address
      const defaultAddr = addressesData.find((addr) => addr.isDefault);
      setSelectedAddress(defaultAddr || addressesData[0] || null);

      // Load voucher if applied
      if (cartData.cart.voucherId) {
        // Load voucher details
        const vouchers = await voucherService.getAvailableVouchers(
          cartData.cart.storeId
        );
        const voucher = vouchers.find((v) => v.id === cartData.cart.voucherId);
        setSelectedVoucher(voucher);
      }
    } catch (error) {
      console.error("Error loading checkout data:", error);
      openSnackbar({ type: "error", text: "Không thể tải dữ liệu" });
    } finally {
      setLoading(false);
    }
  };

  const handleChangeDeliveryMethod = async (method: DeliveryMethod) => {
    if (!cart) return;

    try {
      await cartService.updateDeliveryMethod(cart.id, method);
      setDeliveryMethod(method);
    } catch (error) {
      console.error("Error updating delivery method:", error);
    }
  };

  const handleSelectAddress = (address: UserAddress) => {
    setSelectedAddress(address);
    setShowAddressPicker(false);
  };

  const handleAddNewAddress = () => {
    setShowAddressPicker(false);
    setShowAddressForm(true);
  };

  const handleSaveNewAddress = async () => {
    if (
      !newAddress.recipientName ||
      !newAddress.recipientPhone ||
      !newAddress.addressLine
    ) {
      openSnackbar({ type: "error", text: "Vui lòng nhập đầy đủ thông tin" });
      return;
    }

    try {
      const userId = 1;
      const created = await userService.createAddress(userId, newAddress);

      if (created) {
        openSnackbar({ type: "success", text: "Đã thêm địa chỉ mới" });
        setAddresses([...addresses, created]);
        setSelectedAddress(created);
        setShowAddressForm(false);

        // Reset form
        setNewAddress({
          recipientName: "",
          recipientPhone: "",
          addressLine: "",
          label: "",
          isDefault: false,
        });
      }
    } catch (error) {
      console.error("Error creating address:", error);
      openSnackbar({ type: "error", text: "Không thể thêm địa chỉ" });
    }
  };

  const handlePlaceOrder = () => {
    // Validate
    if (deliveryMethod === DeliveryMethod.DELIVERY && !selectedAddress) {
      openSnackbar({ type: "error", text: "Vui lòng chọn địa chỉ giao hàng" });
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmOrder = async () => {
    if (!cart) return;

    setShowConfirmDialog(false);
    setSubmitting(true);

    try {
      const userId = 1;

      let shippingName, shippingPhone, shippingAddr;

      if (deliveryMethod === DeliveryMethod.DELIVERY && selectedAddress) {
        shippingName = selectedAddress.recipientName;
        shippingPhone = selectedAddress.recipientPhone;
        shippingAddr = `${selectedAddress.addressLine}, ${selectedAddress.ward}, ${selectedAddress.district}, ${selectedAddress.province}`;
      }

      console.log("Creating order with payload:", {
        cartId: cart.id,
        deliveryMethod,
        shippingName,
        shippingPhone,
        shippingAddr,
        paymentMethod,
        noteUser: note.trim() || undefined,
      });

      const order = await orderService.createOrder({
        cartId: cart.id,
        deliveryMethod,
        addressId: selectedAddress?.id,
        shippingName,
        shippingPhone,
        shippingAddr,
        paymentMethod,
        noteUser: note.trim() || undefined,
      });

      console.log("Order created:", order);

      if (order) {
        // Clear cart
        await cartService.clearCart(cart.id);

        openSnackbar({
          type: "success",
          text: `Đặt hàng thành công! Mã đơn: ${order.code}`,
        });

        // Wait a bit before navigation to show snackbar
        setTimeout(() => {
          console.log("Navigating to order detail:", order.id);
          navigate(`/order/${order.id}`, { replace: true });
        }, 500);
      } else {
        throw new Error("Failed to create order");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      openSnackbar({
        type: "error",
        text: "Không thể đặt hàng, vui lòng thử lại",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate totals
  const calculateSubtotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
  };

  const calculateShippingFee = () => {
    return deliveryMethod === DeliveryMethod.DELIVERY ? 20000 : 0;
  };

  const calculateDiscount = () => {
    if (!selectedVoucher) return 0;
    return voucherService.calculateDiscount(
      selectedVoucher,
      calculateSubtotal(),
      calculateShippingFee()
    );
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shippingFee = calculateShippingFee();
    const discount = calculateDiscount();
    return subtotal + shippingFee - discount;
  };

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  if (!cart || cartItems.length === 0) {
    return (
      <Page className="bg-gray-50">
        <Box className="bg-white px-4 py-3 flex items-center border-b border-gray-200">
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer mr-3"
            onClick={() => navigate("/cart")}
          />
          <Text.Title size="large">Thanh toán</Text.Title>
        </Box>

        <EmptyState
          icon="zi-cart"
          title="Giỏ hàng trống"
          description="Vui lòng thêm món vào giỏ hàng"
        />

        <Box className="px-4 mt-4">
          <Button fullWidth onClick={() => navigate("/")}>
            Khám phá món ngon
          </Button>
        </Box>
      </Page>
    );
  }

  const subtotal = calculateSubtotal();
  const shippingFee = calculateShippingFee();
  const discount = calculateDiscount();
  const total = calculateTotal();

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-white px-4 py-3 flex items-center border-b border-gray-200 sticky top-0 z-10">
        <Icon
          icon="zi-chevron-left"
          size={24}
          className="cursor-pointer mr-3"
          onClick={() => navigate("/cart")}
        />
        <Text.Title size="large">Thanh toán</Text.Title>
      </Box>

      <Box className="px-4 py-4 pb-48">
        {/* Store Info */}
        {store && (
          <Box className="flex items-center bg-white rounded-lg p-3 mb-4">
            {store.logoUrl && (
              <img
                src={store.logoUrl}
                alt=""
                className="w-12 h-12 rounded-full mr-3 object-cover"
              />
            )}
            <Box className="flex-1">
              <Text.Title size="small">{store.name}</Text.Title>
              <Text size="xSmall" className="text-gray-500">
                {store.addressLine}
              </Text>
            </Box>
          </Box>
        )}

        {/* Delivery Method */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Phương thức nhận hàng
          </Text.Title>
          <Box className="flex gap-2">
            <Box
              className={`flex-1 flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer ${
                deliveryMethod === DeliveryMethod.DELIVERY
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() =>
                handleChangeDeliveryMethod(DeliveryMethod.DELIVERY)
              }
            >
              <Icon
                icon="zi-call-forwarding"
                size={20}
                className={
                  deliveryMethod === DeliveryMethod.DELIVERY
                    ? "text-blue-600"
                    : "text-gray-600"
                }
              />
              <Text
                size="small"
                className={`ml-2 ${
                  deliveryMethod === DeliveryMethod.DELIVERY
                    ? "text-blue-600 font-medium"
                    : "text-gray-700"
                }`}
              >
                Giao hàng
              </Text>
            </Box>
            <Box
              className={`flex-1 flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer ${
                deliveryMethod === DeliveryMethod.PICKUP
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => handleChangeDeliveryMethod(DeliveryMethod.PICKUP)}
            >
              <Icon
                icon="zi-location"
                size={20}
                className={
                  deliveryMethod === DeliveryMethod.PICKUP
                    ? "text-blue-600"
                    : "text-gray-600"
                }
              />
              <Text
                size="small"
                className={`ml-2 ${
                  deliveryMethod === DeliveryMethod.PICKUP
                    ? "text-blue-600 font-medium"
                    : "text-gray-700"
                }`}
              >
                Tự lấy
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Delivery Address */}
        {deliveryMethod === DeliveryMethod.DELIVERY && (
          <Box className="bg-white rounded-lg p-4 mb-4">
            <Box className="flex items-center justify-between mb-3">
              <Text.Title size="small">Địa chỉ giao hàng</Text.Title>
              <Text
                size="small"
                className="text-blue-600 cursor-pointer"
                onClick={() => setShowAddressPicker(true)}
              >
                Thay đổi
              </Text>
            </Box>

            {selectedAddress ? (
              <Box className="p-3 bg-gray-50 rounded-lg">
                <Box className="flex items-center mb-2">
                  {selectedAddress.label && (
                    <Box className="px-2 py-0.5 bg-blue-100 rounded mr-2">
                      <Text size="xSmall" className="text-blue-600 font-medium">
                        {selectedAddress.label}
                      </Text>
                    </Box>
                  )}
                  {selectedAddress.isDefault && (
                    <Box className="px-2 py-0.5 bg-gray-200 rounded">
                      <Text size="xSmall" className="text-gray-700 font-medium">
                        Mặc định
                      </Text>
                    </Box>
                  )}
                </Box>
                <Text size="small" className="font-semibold mb-1">
                  {selectedAddress.recipientName} |{" "}
                  {selectedAddress.recipientPhone}
                </Text>
                <Text size="small" className="text-gray-600">
                  {selectedAddress.addressLine}
                </Text>
                {selectedAddress.ward && (
                  <Text size="xSmall" className="text-gray-500 mt-0.5">
                    {selectedAddress.ward}, {selectedAddress.district},{" "}
                    {selectedAddress.province}
                  </Text>
                )}
              </Box>
            ) : (
              <Box
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center cursor-pointer"
                onClick={() => setShowAddressPicker(true)}
              >
                <Icon
                  icon="zi-plus-circle"
                  size={32}
                  className="text-gray-400 mb-2"
                />
                <Text size="small" className="text-gray-500">
                  Thêm địa chỉ giao hàng
                </Text>
              </Box>
            )}
          </Box>
        )}

        {/* Pickup Address */}
        {deliveryMethod === DeliveryMethod.PICKUP && store && (
          <Box className="bg-white rounded-lg p-4 mb-4">
            <Text.Title size="small" className="mb-3">
              Địa chỉ lấy hàng
            </Text.Title>
            <Box className="flex items-start p-3 bg-gray-50 rounded-lg">
              <Icon
                icon="zi-location"
                size={20}
                className="text-blue-600 mr-2 mt-0.5"
              />
              <Box className="flex-1">
                <Text size="small" className="font-semibold mb-1">
                  {store.name}
                </Text>
                <Text size="small" className="text-gray-600">
                  {store.addressLine}
                </Text>
                {store.ward && (
                  <Text size="xSmall" className="text-gray-500 mt-0.5">
                    {store.ward}, {store.district}, {store.province}
                  </Text>
                )}
              </Box>
            </Box>
          </Box>
        )}

        {/* Payment Method */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Phương thức thanh toán
          </Text.Title>
          <Box className="space-y-2">
            <Box
              className={`flex items-center p-3 rounded-lg border-2 cursor-pointer ${
                paymentMethod === PaymentMethod.COD
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => setPaymentMethod(PaymentMethod.COD)}
            >
              <Icon
                icon="zi-invoice"
                size={24}
                className={
                  paymentMethod === PaymentMethod.COD
                    ? "text-blue-600"
                    : "text-gray-600"
                }
              />
              <Box className="flex-1 ml-3">
                <Text size="small" className="font-medium">
                  Thanh toán khi nhận hàng (COD)
                </Text>
              </Box>
              <Box
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === PaymentMethod.COD
                    ? "border-blue-600 bg-blue-600"
                    : "border-gray-300 bg-white"
                }`}
              >
                {paymentMethod === PaymentMethod.COD && (
                  <Box className="w-3 h-3 rounded-full bg-white" />
                )}
              </Box>
            </Box>

            <Box
              className={`flex items-center p-3 rounded-lg border-2 cursor-pointer ${
                paymentMethod === PaymentMethod.ZALOPAY
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => setPaymentMethod(PaymentMethod.ZALOPAY)}
            >
              <Icon
                icon="zi-wallet"
                size={24}
                className={
                  paymentMethod === PaymentMethod.ZALOPAY
                    ? "text-blue-600"
                    : "text-gray-600"
                }
              />
              <Box className="flex-1 ml-3">
                <Text size="small" className="font-medium">
                  Ví ZaloPay
                </Text>
                <Text size="xSmall" className="text-gray-500">
                  Thanh toán nhanh, an toàn
                </Text>
              </Box>
              <Box
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === PaymentMethod.ZALOPAY
                    ? "border-blue-600 bg-blue-600"
                    : "border-gray-300 bg-white"
                }`}
              >
                {paymentMethod === PaymentMethod.ZALOPAY && (
                  <Box className="w-3 h-3 rounded-full bg-white" />
                )}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Order Note */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Ghi chú đơn hàng
          </Text.Title>
          <Input.TextArea
            placeholder="Ví dụ: Giao trước 12h, không gọi chuông..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            showCount
            rows={3}
          />
        </Box>

        {/* Order Items Summary */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Sản phẩm ({cartItems.length} món)
          </Text.Title>
          {cartItems.slice(0, 3).map((item) => {
            const product = products[item.productId];
            const variantName = item.variantId
              ? MOCK_PRODUCT_VARIANTS.find((v) => v.id === item.variantId)
                  ?.variantName
              : undefined;

            return (
              <Box
                key={item.id}
                className="flex items-center py-2 border-b border-gray-100 last:border-0"
              >
                <Box className="w-12 h-12 bg-gray-200 rounded flex-shrink-0 mr-3">
                  {product?.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt=""
                      className="w-full h-full object-cover rounded"
                    />
                  )}
                </Box>
                <Box className="flex-1">
                  <Text size="small" className="font-medium line-clamp-1">
                    {product?.name}
                  </Text>
                  {variantName && (
                    <Text size="xSmall" className="text-gray-500">
                      {variantName}
                    </Text>
                  )}
                </Box>
                <Text size="small" className="text-gray-600">
                  x{item.quantity}
                </Text>
              </Box>
            );
          })}
          {cartItems.length > 3 && (
            <Text size="xSmall" className="text-blue-600 text-center mt-2">
              +{cartItems.length - 3} món khác
            </Text>
          )}
        </Box>

        {/* Summary */}
        <CartSummary
          subtotal={subtotal}
          discount={discount}
          shippingFee={shippingFee}
          total={total}
          voucherCode={selectedVoucher?.code}
        />
      </Box>

      {/* Bottom Action Bar */}
      <Box className="fixed bottom-16 left-0 right-0 bg-white border-t-2 border-gray-200 px-4 py-3 z-40 shadow-lg">
        <Box className="flex items-center justify-between gap-3">
          <Box>
            <Text size="xSmall" className="text-gray-500">
              Tổng thanh toán
            </Text>
            <Text size="xLarge" className="font-bold text-blue-600">
              {formatCurrency(total)}
            </Text>
          </Box>
          <Button
            size="large"
            onClick={handlePlaceOrder}
            disabled={submitting}
            loading={submitting}
            className="flex-1"
          >
            Đặt hàng
          </Button>
        </Box>
      </Box>

      {/* Address Picker Sheet */}
      <AddressPicker
        visible={showAddressPicker}
        onClose={() => setShowAddressPicker(false)}
        addresses={addresses}
        selectedAddressId={selectedAddress?.id}
        onSelect={handleSelectAddress}
        onAddNew={handleAddNewAddress}
      />

      {/* Add New Address Sheet */}
      <Sheet
        visible={showAddressForm}
        onClose={() => setShowAddressForm(false)}
        autoHeight
        title="Thêm địa chỉ mới"
      >
        <Box className="p-4">
          <Box className="space-y-3">
            <Box>
              <Text size="small" className="mb-2 font-medium">
                Người nhận <span className="text-red-500">*</span>
              </Text>
              <Input
                placeholder="Họ và tên"
                value={newAddress.recipientName}
                onChange={(e) =>
                  setNewAddress({
                    ...newAddress,
                    recipientName: e.target.value,
                  })
                }
              />
            </Box>

            <Box>
              <Text size="small" className="mb-2 font-medium">
                Số điện thoại <span className="text-red-500">*</span>
              </Text>
              <Input
                type="tel"
                placeholder="0901234567"
                value={newAddress.recipientPhone}
                onChange={(e) =>
                  setNewAddress({
                    ...newAddress,
                    recipientPhone: e.target.value,
                  })
                }
              />
            </Box>

            <Box>
              <Text size="small" className="mb-2 font-medium">
                Địa chỉ <span className="text-red-500">*</span>
              </Text>
              <Input.TextArea
                placeholder="Số nhà, tên đường..."
                value={newAddress.addressLine}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, addressLine: e.target.value })
                }
                rows={2}
              />
            </Box>

            <Box>
              <Text size="small" className="mb-2 font-medium">
                Nhãn địa chỉ (tùy chọn)
              </Text>
              <Box className="flex gap-2">
                {["Nhà riêng", "Công ty", "Khác"].map((label) => (
                  <Box
                    key={label}
                    className={`px-4 py-2 rounded-lg cursor-pointer border ${
                      newAddress.label === label
                        ? "border-blue-600 bg-blue-50 text-blue-600"
                        : "border-gray-300 bg-white text-gray-700"
                    }`}
                    onClick={() => setNewAddress({ ...newAddress, label })}
                  >
                    <Text size="small">{label}</Text>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <Text size="small" className="font-medium">
                Đặt làm địa chỉ mặc định
              </Text>
              <Box
                className={`w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors ${
                  newAddress.isDefault ? "bg-blue-600" : "bg-gray-300"
                }`}
                onClick={() =>
                  setNewAddress({
                    ...newAddress,
                    isDefault: !newAddress.isDefault,
                  })
                }
              >
                <Box
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    newAddress.isDefault ? "translate-x-6" : ""
                  }`}
                />
              </Box>
            </Box>
          </Box>

          <Box className="flex gap-3 mt-6">
            <Button
              fullWidth
              variant="secondary"
              onClick={() => setShowAddressForm(false)}
            >
              Huỷ
            </Button>
            <Button fullWidth onClick={handleSaveNewAddress}>
              Lưu địa chỉ
            </Button>
          </Box>
        </Box>
      </Sheet>

      {/* Confirm Order Dialog */}
      <Dialog
        visible={showConfirmDialog}
        title="Xác nhận đặt hàng"
        message={`Bạn có chắc chắn muốn đặt ${
          cartItems.length
        } món với tổng tiền ${formatCurrency(total)}?`}
        confirmText="Đặt hàng"
        cancelText="Kiểm tra lại"
        onConfirm={handleConfirmOrder}
        onCancel={() => setShowConfirmDialog(false)}
        type="info"
      />
    </Page>
  );
};

export default CheckoutPage;
