import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, useSnackbar } from "zmp-ui";
import Loading from "@/components/common/loading";
import Dialog from "@/components/common/dialog";
import { authService } from "@/services/auth.service";
import { User, PreferredPayment } from "@/types";

interface PaymentMethod {
  type: PreferredPayment;
  name: string;
  description: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  features: string[];
  isAvailable: boolean;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    type: PreferredPayment.ZALOPAY,
    name: "Ví ZaloPay",
    description: "Thanh toán nhanh chóng, an toàn",
    icon: "zi-retry",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    features: [
      "Thanh toán trong 1 chạm",
      "Bảo mật cao với mã PIN/vân tay",
      "Tích điểm, hoàn tiền",
      "Không mất phí giao dịch",
    ],
    isAvailable: true,
  },
  {
    type: PreferredPayment.COD,
    name: "Tiền mặt (COD)",
    description: "Thanh toán khi nhận hàng",
    icon: "zi-auto",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    features: [
      "Thanh toán trực tiếp cho tài xế",
      "Không cần tài khoản ngân hàng",
      "Kiểm tra hàng trước khi trả tiền",
      "Phù hợp mọi đối tượng",
    ],
    isAvailable: true,
  },
];

const PaymentMethodsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PreferredPayment | null>(
    null
  );

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user data:", error);
      openSnackbar({
        type: "error",
        text: "Không thể tải thông tin tài khoản",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMethod = (method: PreferredPayment) => {
    if (user?.preferredPay === method) {
      openSnackbar({
        type: "info",
        text: "Phương thức này đã được đặt làm mặc định",
      });
      return;
    }

    setSelectedMethod(method);
    setShowConfirmDialog(true);
  };

  const handleConfirmChange = async () => {
    if (!selectedMethod) return;

    setShowConfirmDialog(false);
    setUpdating(true);

    try {
      const updated = await authService.updateProfile({
        preferredPay: selectedMethod,
      });

      if (updated) {
        setUser(updated);
        openSnackbar({
          type: "success",
          text: "Đã cập nhật phương thức thanh toán mặc định",
        });
      }
    } catch (error) {
      console.error("Error updating payment method:", error);
      openSnackbar({
        type: "error",
        text: "Không thể cập nhật phương thức thanh toán",
      });
    } finally {
      setUpdating(false);
      setSelectedMethod(null);
    }
  };

  const renderPaymentMethodCard = (method: PaymentMethod) => {
    const isSelected = user?.preferredPay === method.type;
    const isDisabled = !method.isAvailable || updating;

    return (
      <Box
        key={method.type}
        className={`bg-white rounded-lg p-4 mb-3 border-2 transition-all ${
          isSelected
            ? "border-blue-600 shadow-md"
            : isDisabled
            ? "border-gray-200 opacity-50"
            : "border-gray-200 cursor-pointer active:scale-[0.98]"
        }`}
        onClick={() => !isDisabled && handleSelectMethod(method.type)}
      >
        {/* Header */}
        <Box className="flex items-start justify-between mb-3">
          <Box className="flex items-center flex-1">
            {/* Icon */}
            <Box
              className={`w-14 h-14 rounded-full ${method.iconBg} flex items-center justify-center mr-3 flex-shrink-0`}
            >
              <Icon icon={method.icon} size={28} className={method.iconColor} />
            </Box>

            {/* Info */}
            <Box className="flex-1">
              <Box className="flex items-center mb-1">
                <Text size="small" className="font-semibold text-gray-800 mr-2">
                  {method.name}
                </Text>
                {isSelected && (
                  <Box className="px-2 py-0.5 bg-blue-100 rounded">
                    <Text size="xSmall" className="font-medium text-blue-600">
                      Mặc định
                    </Text>
                  </Box>
                )}
              </Box>
              <Text size="xSmall" className="text-gray-500">
                {method.description}
              </Text>
            </Box>
          </Box>

          {/* Radio */}
          <Box className="flex-shrink-0 ml-3">
            <Box
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                isSelected
                  ? "border-blue-600 bg-blue-600"
                  : "border-gray-300 bg-white"
              }`}
            >
              {isSelected && <Box className="w-3 h-3 rounded-full bg-white" />}
            </Box>
          </Box>
        </Box>

        {/* Features */}
        <Box className="pt-3 border-t border-gray-100">
          <Text size="xSmall" className="font-semibold text-gray-700 mb-2">
            Ưu điểm:
          </Text>
          <Box className="space-y-1">
            {method.features.map((feature, index) => (
              <Box key={index} className="flex items-start">
                <Icon
                  icon="zi-check"
                  size={14}
                  className="text-green-600 mr-2 mt-0.5 flex-shrink-0"
                />
                <Text size="xSmall" className="text-gray-600">
                  {feature}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Action hint for non-selected */}
        {!isSelected && method.isAvailable && (
          <Box className="mt-3 pt-3 border-t border-gray-100">
            <Text size="xSmall" className="text-blue-600 text-center">
              Nhấn để đặt làm mặc định
            </Text>
          </Box>
        )}
      </Box>
    );
  };

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  const selectedMethodInfo = PAYMENT_METHODS.find(
    (m) => m.type === selectedMethod
  );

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
            <Text.Title size="large">Phương thức thanh toán</Text.Title>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {/* Info Banner */}
        <Box className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
          <Box className="flex items-start">
            <Icon
              icon="zi-info-circle"
              size={20}
              className="text-blue-600 mr-3 mt-0.5 flex-shrink-0"
            />
            <Box className="flex-1">
              <Text size="small" className="text-blue-800 font-semibold mb-2">
                Phương thức mặc định
              </Text>
              <Text size="xSmall" className="text-blue-700">
                Phương thức được chọn sẽ tự động áp dụng khi bạn đặt hàng. Bạn
                vẫn có thể thay đổi ở trang thanh toán.
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Current Method */}
        {user && (
          <Box className="mb-4">
            <Text size="small" className="font-semibold text-gray-700 mb-3">
              Phương thức hiện tại
            </Text>
            <Box className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
              <Box className="flex items-center justify-between">
                <Box className="flex items-center flex-1">
                  <Box className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-3">
                    <Icon
                      icon={
                        PAYMENT_METHODS.find(
                          (m) => m.type === user.preferredPay
                        )?.icon || "zi-wallet"
                      }
                      size={24}
                      className="text-white"
                    />
                  </Box>
                  <Box>
                    <Text size="large" className="font-bold text-white">
                      {PAYMENT_METHODS.find((m) => m.type === user.preferredPay)
                        ?.name || "Chưa đặt"}
                    </Text>
                    <Text size="xSmall" className="text-white/80 mt-0.5">
                      {
                        PAYMENT_METHODS.find(
                          (m) => m.type === user.preferredPay
                        )?.description
                      }
                    </Text>
                  </Box>
                </Box>
                <Icon
                  icon="zi-check-circle-solid"
                  size={28}
                  className="text-white"
                />
              </Box>
            </Box>
          </Box>
        )}

        {/* Available Methods */}
        <Box className="mb-4">
          <Text size="small" className="font-semibold text-gray-700 mb-3">
            Chọn phương thức khác
          </Text>
          {PAYMENT_METHODS.map(renderPaymentMethodCard)}
        </Box>

        {/* Help Section */}
        <Box className="bg-white rounded-lg p-4">
          <Box className="flex items-center mb-3">
            <Icon
              icon="zi-help-circle"
              size={20}
              className="text-orange-600 mr-2"
            />
            <Text size="small" className="font-semibold text-gray-800">
              Câu hỏi thường gặp
            </Text>
          </Box>

          <Box className="space-y-3">
            {/* FAQ 1 */}
            <Box className="pb-3 border-b border-gray-100">
              <Text size="small" className="font-medium text-gray-800 mb-1">
                Tôi có thể đổi phương thức khi đặt hàng không?
              </Text>
              <Text size="xSmall" className="text-gray-600">
                Có, bạn có thể chọn phương thức khác ở trang thanh toán trước
                khi xác nhận đơn hàng.
              </Text>
            </Box>

            {/* FAQ 2 */}
            <Box className="pb-3 border-b border-gray-100">
              <Text size="small" className="font-medium text-gray-800 mb-1">
                ZaloPay có an toàn không?
              </Text>
              <Text size="xSmall" className="text-gray-600">
                ZaloPay sử dụng công nghệ mã hóa hiện đại và xác thực 2 lớp để
                bảo vệ giao dịch của bạn.
              </Text>
            </Box>

            {/* FAQ 3 */}
            <Box className="pb-3 border-b border-gray-100">
              <Text size="small" className="font-medium text-gray-800 mb-1">
                Thanh toán COD có mất phí không?
              </Text>
              <Text size="xSmall" className="text-gray-600">
                Không, thanh toán khi nhận hàng hoàn toàn miễn phí. Bạn chỉ cần
                trả đúng số tiền đơn hàng.
              </Text>
            </Box>

            {/* FAQ 4 */}
            <Box>
              <Text size="small" className="font-medium text-gray-800 mb-1">
                Nếu tôi hủy đơn đã thanh toán ZaloPay?
              </Text>
              <Text size="xSmall" className="text-gray-600">
                Tiền sẽ được hoàn lại vào ví ZaloPay của bạn trong vòng 3-5 ngày
                làm việc.
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Contact Support */}
        <Box className="mt-4">
          <Button
            fullWidth
            variant="tertiary"
            onClick={() => {
              // Navigate to support or show contact info
              openSnackbar({
                type: "info",
                text: "Hotline: 1900-xxxx (8:00 - 22:00)",
              });
            }}
          >
            <Icon icon="zi-call" size={20} className="mr-2" />
            Liên hệ hỗ trợ
          </Button>
        </Box>
      </Box>

      {/* Confirm Dialog */}
      <Dialog
        visible={showConfirmDialog}
        title="Đổi phương thức thanh toán"
        message={`Bạn muốn đổi sang "${selectedMethodInfo?.name}" làm phương thức mặc định?`}
        confirmText="Xác nhận"
        cancelText="Huỷ"
        onConfirm={handleConfirmChange}
        onCancel={() => {
          setShowConfirmDialog(false);
          setSelectedMethod(null);
        }}
        type="info"
      />
    </Page>
  );
};

export default PaymentMethodsPage;
