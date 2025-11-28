import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, Input, useSnackbar } from "zmp-ui";
import ProductOptions from "@/components/product/product-options";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import { productService } from "@/services/product.service";
import { cartService } from "@/services/cart.service";
import { storeService } from "@/services/store.service";
import { ProductWithDetails, Store, CartItemAddon } from "@/types";
import { formatCurrency } from "@/utils/format";

// Inline Quantity Selector Component
const QuantitySelector: React.FC<{
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}> = ({ value, min = 1, max = 99, onChange }) => {
  const handleDecrease = () => {
    if (value > min) onChange(value - 1);
  };

  const handleIncrease = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <Box className="flex items-center space-x-3">
      <Box
        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 cursor-pointer ${
          value <= min
            ? "border-gray-200 bg-gray-100"
            : "border-primary bg-white active:bg-primary/10"
        }`}
        onClick={handleDecrease}
      >
        <Icon
          icon="zi-minus-circle"
          size={20}
          className={value <= min ? "text-gray-400" : "text-primary"}
        />
      </Box>

      <Text size="large" className="font-semibold min-w-[40px] text-center">
        {value}
      </Text>

      <Box
        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 cursor-pointer ${
          value >= max
            ? "border-gray-200 bg-gray-100"
            : "border-primary bg-white active:bg-primary/10"
        }`}
        onClick={handleIncrease}
      >
        <Icon
          icon="zi-plus-circle"
          size={20}
          className={value >= max ? "text-gray-400" : "text-primary"}
        />
      </Box>
    </Box>
  );
};

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [product, setProduct] = useState<ProductWithDetails | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Selection states
  const [selectedVariantId, setSelectedVariantId] = useState<
    number | undefined
  >();
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (id) {
      loadProductData(parseInt(id));
    }
  }, [id]);

  const loadProductData = async (productId: number) => {
    setLoading(true);
    try {
      const productData = await productService.getProductById(productId);
      if (productData) {
        setProduct(productData);

        const storeData = await storeService.getStoreById(productData.storeId);
        setStore(storeData);

        const defaultVariant = productData.variants.find((v) => v.isDefault);
        if (defaultVariant) {
          setSelectedVariantId(defaultVariant.id);
        } else if (productData.variants.length > 0) {
          setSelectedVariantId(productData.variants[0].id);
        }
      }
    } catch (error) {
      console.error("Error loading product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVariantChange = (variantId: number) => {
    setSelectedVariantId(variantId);
  };

  const handleAddonToggle = (addonId: number) => {
    if (selectedAddonIds.includes(addonId)) {
      setSelectedAddonIds(selectedAddonIds.filter((id) => id !== addonId));
    } else {
      setSelectedAddonIds([...selectedAddonIds, addonId]);
    }
  };

  const calculateTotalPrice = (): number => {
    if (!product) return 0;

    let price = product.basePrice;

    if (selectedVariantId) {
      const variant = product.variants.find((v) => v.id === selectedVariantId);
      if (variant) {
        price = variant.price;
      }
    }

    const addonsTotal = product.addons
      .filter((addon) => selectedAddonIds.includes(addon.id))
      .reduce((sum, addon) => sum + addon.priceDelta, 0);

    return (price + addonsTotal) * quantity;
  };

  const handleAddToCart = async () => {
    if (!product || !store) return;

    if (product.variants.length > 0 && !selectedVariantId) {
      openSnackbar({
        type: "error",
        text: "Vui lòng chọn size",
      });
      return;
    }

    setAdding(true);
    try {
      const userId = 1;
      const { cart } = await cartService.getOrCreateCart(userId, store.id);

      let unitPrice = product.basePrice;
      if (selectedVariantId) {
        const variant = product.variants.find(
          (v) => v.id === selectedVariantId
        );
        if (variant) {
          unitPrice = variant.price;
        }
      }

      const selectedAddons: CartItemAddon[] = product.addons
        .filter((addon) => selectedAddonIds.includes(addon.id))
        .map((addon) => ({
          addonId: addon.id,
          addonName: addon.addonName,
          priceDelta: addon.priceDelta,
        }));

      const addonsTotalPrice = selectedAddons.reduce(
        (sum, addon) => sum + addon.priceDelta,
        0
      );
      unitPrice += addonsTotalPrice;

      await cartService.addItem(cart.id, {
        productId: product.id,
        variantId: selectedVariantId,
        quantity,
        unitPrice,
        note: note.trim() || undefined,
        addons: selectedAddons.length > 0 ? selectedAddons : undefined,
      });

      openSnackbar({
        type: "success",
        text: `Đã thêm ${quantity} món vào giỏ hàng`,
        action: {
          text: "Xem giỏ",
          onClick: () => navigate("/cart"),
        },
      });

      setTimeout(() => navigate(-1), 1000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      openSnackbar({
        type: "error",
        text: "Có lỗi xảy ra, vui lòng thử lại",
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  if (!product) {
    return (
      <Page>
        <EmptyState
          icon="zi-close-circle"
          title="Không tìm thấy món ăn"
          description="Món ăn không tồn tại hoặc đã bị xóa"
        />
        <Box className="px-4 mt-4">
          <Button fullWidth onClick={() => navigate(-1)}>
            Quay lại
          </Button>
        </Box>
      </Page>
    );
  }

  const totalPrice = calculateTotalPrice();

  return (
    <Page className="bg-gray-50">
      {/* Header with Back button */}
      <Box className="relative">
        {/* Product Image */}
        <Box className="relative h-80 bg-gray-200">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Box className="w-full h-full flex items-center justify-center">
              <Icon icon="zi-food" size={80} className="text-gray-400" />
            </Box>
          )}

          {/* Back button */}
          <Box
            className="absolute top-4 left-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center cursor-pointer shadow-md"
            onClick={() => navigate(-1)}
          >
            <Icon icon="zi-chevron-left" size={24} />
          </Box>

          {/* Cart button */}
          <Box
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center cursor-pointer shadow-md"
            onClick={() => navigate("/cart")}
          >
            <Icon icon="zi-cart" size={24} />
          </Box>

          {/* Availability badge */}
          {!product.isAvailable && (
            <Box className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-red-500 text-white text-sm font-medium">
              Hết hàng
            </Box>
          )}
        </Box>

        {/* Product Info */}
        <Box className="bg-white px-4 py-4 rounded-t-3xl -mt-6 relative z-10">
          {/* Store info */}
          {store && (
            <Box
              className="flex items-center mb-3 pb-3 border-b border-gray-100 cursor-pointer"
              onClick={() => navigate(`/store/${store.id}`)}
            >
              {store.logoUrl && (
                <img
                  src={store.logoUrl}
                  alt=""
                  className="w-10 h-10 rounded-full mr-2 object-cover"
                />
              )}
              <Box className="flex-1">
                <Text size="small" className="font-medium text-gray-800">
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
          )}

          {/* Product name & description */}
          <Text.Title size="large" className="mb-2">
            {product.name}
          </Text.Title>
          {product.description && (
            <Text size="small" className="text-gray-600 mb-4">
              {product.description}
            </Text>
          )}

          {/* Base price (if no variants) */}
          {product.variants.length === 0 && (
            <Text size="large" className="font-bold text-primary mb-4">
              {formatCurrency(product.basePrice)}
            </Text>
          )}
        </Box>
      </Box>

      {/* Options Section */}
      <Box className="bg-white mt-2 px-4 py-4 pb-28">
        <ProductOptions
          variants={product.variants}
          addons={product.addons}
          selectedVariantId={selectedVariantId}
          selectedAddonIds={selectedAddonIds}
          onVariantChange={handleVariantChange}
          onAddonToggle={handleAddonToggle}
        />

        {/* Quantity */}
        <Box className="mb-6">
          <Text.Title size="small" className="mb-3">
            Số lượng
          </Text.Title>
          <QuantitySelector value={quantity} onChange={setQuantity} />
        </Box>

        {/* Note */}
        <Box className="mb-4">
          <Text.Title size="small" className="mb-3">
            Ghi chú
          </Text.Title>
          <Input.TextArea
            placeholder="Ví dụ: Ít đá, nhiều đường..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            showCount
            rows={3}
          />
        </Box>
      </Box>

      {/* Bottom Action Bar - ABOVE bottom nav */}
      <Box className="fixed bottom-16 left-0 right-0 bg-white border-t-2 border-gray-200 px-4 py-3 z-40 shadow-lg">
        <Box className="flex items-center gap-3">
          <Box className="flex-1">
            <Text size="xSmall" className="text-gray-500">
              Tổng cộng
            </Text>
            <Text size="large" className="font-bold text-primary">
              {formatCurrency(totalPrice)}
            </Text>
          </Box>
          <Button
            size="large"
            onClick={handleAddToCart}
            disabled={!product.isAvailable || adding}
            loading={adding}
            className="flex-1"
          >
            <Icon icon="zi-plus-circle" size={20} className="mr-1" />
            {product.isAvailable ? "Thêm vào giỏ" : "Hết hàng"}
          </Button>
        </Box>
      </Box>
    </Page>
  );
};

export default ProductDetailPage;
