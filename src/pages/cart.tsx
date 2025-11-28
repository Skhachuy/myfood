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
import CartItem from "@/components/cart/cart-item";
import CartSummary from "@/components/cart/cart-summary";
import VoucherCard from "@/components/common/voucher-card";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { cartService } from "@/services/cart.service";
import { productService } from "@/services/product.service";
import { storeService } from "@/services/store.service";
import { voucherService } from "@/services/voucher.service";
import {
  Cart as CartType,
  CartItem as CartItemType,
  Product,
  Store,
  Voucher,
} from "@/types";
import { MOCK_PRODUCT_VARIANTS } from "@/mock/products.mock";
import { formatCurrency } from "@/utils/format";

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [cart, setCart] = useState<CartType | null>(null);
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [products, setProducts] = useState<{ [key: number]: Product }>({});
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Voucher states
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | undefined>();
  const [showVoucherSheet, setShowVoucherSheet] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");

  // Delivery method
  const [deliveryMethod, setDeliveryMethod] = useState<"DELIVERY" | "PICKUP">(
    "DELIVERY"
  );

  // Note
  const [note, setNote] = useState("");

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    try {
      const userId = 1;
      const cartData = await cartService.getCurrentCart(userId);

      if (cartData.cart && cartData.items.length > 0) {
        setCart(cartData.cart);
        setCartItems(cartData.items);
        setDeliveryMethod(cartData.cart.deliveryMethod);
        setNote(cartData.cart.note || "");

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

        const storeData = await storeService.getStoreById(
          cartData.cart.storeId
        );
        setStore(storeData);

        const vouchersData = await voucherService.getAvailableVouchers(
          cartData.cart.storeId
        );
        setVouchers(vouchersData);

        if (cartData.cart.voucherId) {
          const voucher = vouchersData.find(
            (v) => v.id === cartData.cart.voucherId
          );
          setSelectedVoucher(voucher);
          setVoucherCode(voucher?.code || "");
        }
      }
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    setUpdating(true);
    try {
      const updated = await cartService.updateItemQuantity(itemId, quantity);
      if (updated) {
        setCartItems((prev) =>
          prev.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          )
        );
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      openSnackbar({ type: "error", text: "Không thể cập nhật số lượng" });
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    setUpdating(true);
    try {
      const success = await cartService.removeItem(itemId);
      if (success) {
        setCartItems((prev) => prev.filter((item) => item.id !== itemId));
        openSnackbar({ type: "success", text: "Đã xóa món khỏi giỏ hàng" });
      }
    } catch (error) {
      console.error("Error removing item:", error);
      openSnackbar({ type: "error", text: "Không thể xóa món" });
    } finally {
      setUpdating(false);
    }
  };

  const handleApplyVoucher = async (voucher?: Voucher) => {
    if (!cart) return;

    try {
      if (voucher) {
        const result = await voucherService.validateVoucher(
          voucher.code,
          cart.storeId,
          calculateSubtotal()
        );

        if (!result.valid) {
          openSnackbar({
            type: "error",
            text: result.message || "Mã giảm giá không hợp lệ",
          });
          return;
        }

        await cartService.applyVoucher(cart.id, voucher.id);
        setSelectedVoucher(voucher);
        setVoucherCode(voucher.code);
        openSnackbar({ type: "success", text: "Đã áp dụng mã giảm giá" });
      } else {
        const result = await voucherService.validateVoucher(
          voucherCode,
          cart.storeId,
          calculateSubtotal()
        );

        if (!result.valid) {
          openSnackbar({
            type: "error",
            text: result.message || "Mã giảm giá không hợp lệ",
          });
          return;
        }

        if (result.voucher) {
          await cartService.applyVoucher(cart.id, result.voucher.id);
          setSelectedVoucher(result.voucher);
          openSnackbar({ type: "success", text: "Đã áp dụng mã giảm giá" });
        }
      }

      setShowVoucherSheet(false);
    } catch (error) {
      console.error("Error applying voucher:", error);
      openSnackbar({ type: "error", text: "Không thể áp dụng mã giảm giá" });
    }
  };

  const handleRemoveVoucher = async () => {
    if (!cart) return;

    try {
      await cartService.removeVoucher(cart.id);
      setSelectedVoucher(undefined);
      setVoucherCode("");
      openSnackbar({ type: "success", text: "Đã xóa mã giảm giá" });
    } catch (error) {
      console.error("Error removing voucher:", error);
    }
  };

  const handleUpdateNote = async () => {
    if (!cart) return;
    await cartService.updateNote(cart.id, note);
  };

  const handleChangeDeliveryMethod = async (method: "DELIVERY" | "PICKUP") => {
    if (!cart) return;

    try {
      await cartService.updateDeliveryMethod(cart.id, method);
      setDeliveryMethod(method);
      openSnackbar({
        type: "success",
        text:
          method === "DELIVERY"
            ? "Chuyển sang giao hàng"
            : "Chuyển sang tự lấy",
      });
    } catch (error) {
      console.error("Error updating delivery method:", error);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      openSnackbar({ type: "error", text: "Giỏ hàng trống" });
      return;
    }

    if (cart) {
      handleUpdateNote();
    }

    navigate("/checkout");
  };

  // Calculate totals
  const calculateSubtotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
  };

  const calculateShippingFee = () => {
    return deliveryMethod === "DELIVERY" ? 20000 : 0;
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
        {/* Header */}
        <Box className="bg-white px-4 py-3 flex items-center border-b border-gray-200">
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer mr-3"
            onClick={() => navigate(-1)}
          />
          <Text.Title size="large">Giỏ hàng</Text.Title>
        </Box>

        <EmptyState
          icon="zi-cart"
          title="Giỏ hàng trống"
          description="Thêm món vào giỏ hàng để tiếp tục"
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
      <Box className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10">
        <Box className="flex items-center">
          <Icon
            icon="zi-chevron-left"
            size={24}
            className="cursor-pointer mr-3"
            onClick={() => navigate(-1)}
          />
          <Text.Title size="large">Giỏ hàng</Text.Title>
        </Box>
        <Text size="small" className="text-gray-500">
          {cartItems.length} món
        </Text>
      </Box>

      <Box className="px-4 py-4 pb-48">
        {/* Store Info */}
        {store && (
          <Box
            className="flex items-center bg-white rounded-lg p-3 mb-4 cursor-pointer"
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
              <Text.Title size="small">{store.name}</Text.Title>
              <Text size="xSmall" className="text-gray-500">
                {store.addressLine}
              </Text>
            </Box>
            <Icon icon="zi-chevron-right" size={20} className="text-gray-400" />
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
                deliveryMethod === "DELIVERY"
                  ? "border-primary bg-primary/5"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => handleChangeDeliveryMethod("DELIVERY")}
            >
              <Icon
                icon="zi-call-forwarding"
                size={20}
                className={
                  deliveryMethod === "DELIVERY"
                    ? "text-primary"
                    : "text-gray-600"
                }
              />
              <Text
                size="small"
                className={`ml-2 ${
                  deliveryMethod === "DELIVERY"
                    ? "text-primary font-medium"
                    : "text-gray-700"
                }`}
              >
                Giao hàng
              </Text>
            </Box>
            <Box
              className={`flex-1 flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer ${
                deliveryMethod === "PICKUP"
                  ? "border-primary bg-primary/5"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => handleChangeDeliveryMethod("PICKUP")}
            >
              <Icon
                icon="zi-location"
                size={20}
                className={
                  deliveryMethod === "PICKUP" ? "text-primary" : "text-gray-600"
                }
              />
              <Text
                size="small"
                className={`ml-2 ${
                  deliveryMethod === "PICKUP"
                    ? "text-primary font-medium"
                    : "text-gray-700"
                }`}
              >
                Tự lấy
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Cart Items */}
        <Box className="mb-4">
          <Text.Title size="small" className="mb-3">
            Món đã chọn
          </Text.Title>
          {cartItems.map((item) => {
            const product = products[item.productId];
            const variantName = item.variantId
              ? MOCK_PRODUCT_VARIANTS.find((v) => v.id === item.variantId)
                  ?.variantName
              : undefined;

            return (
              <CartItem
                key={item.id}
                item={item}
                product={product}
                variantName={variantName}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
              />
            );
          })}
        </Box>

        {/* Voucher */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Box className="flex items-center justify-between mb-3">
            <Text.Title size="small">Mã giảm giá</Text.Title>
            <Text
              size="small"
              className="text-primary cursor-pointer"
              onClick={() => setShowVoucherSheet(true)}
            >
              Chọn voucher
            </Text>
          </Box>

          <Box className="flex gap-2">
            <Input
              placeholder="Nhập mã giảm giá"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              className="flex-1"
            />
            <Button
              size="small"
              onClick={() => handleApplyVoucher()}
              disabled={!voucherCode.trim()}
            >
              Áp dụng
            </Button>
          </Box>

          {selectedVoucher && (
            <Box className="mt-3 p-2 bg-green-50 rounded border border-green-200">
              <Text size="xSmall" className="text-green-700">
                ✓ Đã áp dụng mã {selectedVoucher.code}
              </Text>
            </Box>
          )}
        </Box>

        {/* Note */}
        <Box className="bg-white rounded-lg p-4 mb-4">
          <Text.Title size="small" className="mb-3">
            Ghi chú cho cửa hàng
          </Text.Title>
          <Input.TextArea
            placeholder="Ví dụ: Giao trước 12h, không gọi chuông..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={handleUpdateNote}
            maxLength={500}
            showCount
            rows={3}
          />
        </Box>

        {/* Summary */}
        <CartSummary
          subtotal={subtotal}
          discount={discount}
          shippingFee={shippingFee}
          total={total}
          voucherCode={selectedVoucher?.code}
          onRemoveVoucher={handleRemoveVoucher}
        />
      </Box>

      {/* Bottom Action Bar - ABOVE bottom nav */}
      <Box className="fixed bottom-16 left-0 right-0 bg-white border-t-2 border-gray-200 px-4 py-3 z-40 shadow-lg">
        <Box className="flex items-center justify-between gap-3">
          <Box>
            <Text size="xSmall" className="text-gray-500">
              Tổng thanh toán
            </Text>
            <Text size="xLarge" className="font-bold text-primary">
              {formatCurrency(total)}
            </Text>
          </Box>
          <Button
            size="large"
            onClick={handleCheckout}
            disabled={updating || cartItems.length === 0}
            className="flex-1"
          >
            Đặt hàng ({cartItems.length})
          </Button>
        </Box>
      </Box>

      {/* Voucher Sheet */}
      <Sheet
        visible={showVoucherSheet}
        onClose={() => setShowVoucherSheet(false)}
        autoHeight
        title="Chọn mã giảm giá"
      >
        <Box className="p-4 max-h-96 overflow-y-auto">
          {vouchers.length > 0 ? (
            <Box className="space-y-3">
              {vouchers.map((voucher) => (
                <VoucherCard
                  key={voucher.id}
                  voucher={voucher}
                  selected={selectedVoucher?.id === voucher.id}
                  onSelect={handleApplyVoucher}
                />
              ))}
            </Box>
          ) : (
            <EmptyState
              icon="zi-star"
              title="Không có voucher"
              description="Chưa có mã giảm giá khả dụng"
            />
          )}
        </Box>
      </Sheet>
    </Page>
  );
};

export default CartPage;
