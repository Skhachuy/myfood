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
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import Dialog from "@/components/common/dialog";
import { userService } from "@/services/user.service";
import { UserAddress, CreateAddressPayload } from "@/types";

const AddressesPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<CreateAddressPayload>({
    label: "",
    recipientName: "",
    recipientPhone: "",
    addressLine: "",
    ward: "",
    district: "",
    province: "",
    isDefault: false,
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const userId = 1; // Mock user ID
      const data = await userService.getAddresses(userId);
      setAddresses(data);
    } catch (error) {
      console.error("Error loading addresses:", error);
      openSnackbar({ type: "error", text: "Không thể tải danh sách địa chỉ" });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      label: "",
      recipientName: "",
      recipientPhone: "",
      addressLine: "",
      ward: "",
      district: "",
      province: "",
      isDefault: false,
    });
  };

  const handleAddAddress = () => {
    resetForm();
    setShowAddSheet(true);
  };

  const handleEditAddress = (address: UserAddress) => {
    setSelectedAddress(address);
    setFormData({
      label: address.label || "",
      recipientName: address.recipientName,
      recipientPhone: address.recipientPhone,
      addressLine: address.addressLine,
      ward: address.ward || "",
      district: address.district || "",
      province: address.province || "",
      isDefault: address.isDefault,
    });
    setShowEditSheet(true);
  };

  const handleDeleteAddress = (address: UserAddress) => {
    setSelectedAddress(address);
    setShowDeleteDialog(true);
  };

  const handleSetDefault = async (address: UserAddress) => {
    try {
      await userService.updateAddress(address.id, { isDefault: true });
      openSnackbar({ type: "success", text: "Đã đặt làm địa chỉ mặc định" });
      loadAddresses();
    } catch (error) {
      console.error("Error setting default:", error);
      openSnackbar({ type: "error", text: "Không thể đặt làm mặc định" });
    }
  };

  const handleSaveAddress = async () => {
    // Validate
    if (!formData.recipientName.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập tên người nhận" });
      return;
    }
    if (!formData.recipientPhone.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập số điện thoại" });
      return;
    }
    if (!formData.addressLine.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập địa chỉ" });
      return;
    }

    setSubmitting(true);
    try {
      const userId = 1; // Mock user ID
      await userService.createAddress(userId, formData);
      openSnackbar({ type: "success", text: "Đã thêm địa chỉ mới" });
      setShowAddSheet(false);
      resetForm();
      loadAddresses();
    } catch (error) {
      console.error("Error creating address:", error);
      openSnackbar({ type: "error", text: "Không thể thêm địa chỉ" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAddress = async () => {
    if (!selectedAddress) return;

    // Validate
    if (!formData.recipientName.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập tên người nhận" });
      return;
    }
    if (!formData.recipientPhone.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập số điện thoại" });
      return;
    }
    if (!formData.addressLine.trim()) {
      openSnackbar({ type: "error", text: "Vui lòng nhập địa chỉ" });
      return;
    }

    setSubmitting(true);
    try {
      await userService.updateAddress(selectedAddress.id, formData);
      openSnackbar({ type: "success", text: "Đã cập nhật địa chỉ" });
      setShowEditSheet(false);
      setSelectedAddress(null);
      resetForm();
      loadAddresses();
    } catch (error) {
      console.error("Error updating address:", error);
      openSnackbar({ type: "error", text: "Không thể cập nhật địa chỉ" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedAddress) return;

    try {
      await userService.deleteAddress(selectedAddress.id);
      openSnackbar({ type: "success", text: "Đã xóa địa chỉ" });
      setShowDeleteDialog(false);
      setSelectedAddress(null);
      loadAddresses();
    } catch (error) {
      console.error("Error deleting address:", error);
      openSnackbar({ type: "error", text: "Không thể xóa địa chỉ" });
    }
  };

  const renderAddressCard = (address: UserAddress) => (
    <Box
      key={address.id}
      className={`bg-white rounded-lg p-4 mb-3 border-2 transition-all ${
        address.isDefault ? "border-blue-600" : "border-gray-100"
      }`}
    >
      {/* Header */}
      <Box className="flex items-start justify-between mb-3">
        <Box className="flex-1">
          <Box className="flex items-center mb-2">
            {address.label && (
              <Box className="px-2 py-1 bg-gray-100 rounded mr-2">
                <Text size="xSmall" className="font-medium text-gray-700">
                  {address.label}
                </Text>
              </Box>
            )}
            {address.isDefault && (
              <Box className="px-2 py-1 bg-blue-100 rounded">
                <Text size="xSmall" className="font-medium text-blue-600">
                  Mặc định
                </Text>
              </Box>
            )}
          </Box>

          <Text size="small" className="font-semibold text-gray-800 mb-1">
            {address.recipientName}
          </Text>
          <Text size="small" className="text-gray-600 mb-2">
            {address.recipientPhone}
          </Text>
        </Box>

        {/* Action buttons */}
        <Box className="flex items-center gap-2">
          <Box
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer active:bg-gray-200"
            onClick={() => handleEditAddress(address)}
          >
            <Icon icon="zi-edit" size={16} className="text-gray-700" />
          </Box>
          {!address.isDefault && (
            <Box
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer active:bg-red-100"
              onClick={() => handleDeleteAddress(address)}
            >
              <Icon icon="zi-delete" size={16} className="text-gray-700" />
            </Box>
          )}
        </Box>
      </Box>

      {/* Address */}
      <Box className="mb-3">
        <Box className="flex items-start">
          <Icon
            icon="zi-location"
            size={16}
            className="text-gray-400 mr-2 mt-0.5 flex-shrink-0"
          />
          <Box className="flex-1">
            <Text size="small" className="text-gray-700">
              {address.addressLine}
            </Text>
            {address.ward && (
              <Text size="xSmall" className="text-gray-500 mt-1">
                {address.ward}, {address.district}, {address.province}
              </Text>
            )}
          </Box>
        </Box>
      </Box>

      {/* Set default button */}
      {!address.isDefault && (
        <Box className="pt-3 border-t border-gray-100">
          <Button
            size="small"
            variant="tertiary"
            fullWidth
            onClick={() => handleSetDefault(address)}
          >
            Đặt làm mặc định
          </Button>
        </Box>
      )}
    </Box>
  );

  const renderAddressForm = () => (
    <Box className="p-4 space-y-4">
      {/* Label */}
      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Nhãn địa chỉ
        </Text>
        <Box className="flex gap-2">
          {["Nhà riêng", "Công ty", "Khác"].map((label) => (
            <Box
              key={label}
              className={`flex-1 px-3 py-2 rounded-lg border-2 cursor-pointer text-center transition-colors ${
                formData.label === label
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
              onClick={() => setFormData({ ...formData, label })}
            >
              <Text
                size="small"
                className={
                  formData.label === label
                    ? "text-blue-600 font-medium"
                    : "text-gray-700"
                }
              >
                {label}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Recipient Name */}
      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Tên người nhận <span className="text-red-500">*</span>
        </Text>
        <Input
          placeholder="Họ và tên"
          value={formData.recipientName}
          onChange={(e) =>
            setFormData({ ...formData, recipientName: e.target.value })
          }
        />
      </Box>

      {/* Recipient Phone */}
      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Số điện thoại <span className="text-red-500">*</span>
        </Text>
        <Input
          type="tel"
          placeholder="0901234567"
          value={formData.recipientPhone}
          onChange={(e) =>
            setFormData({ ...formData, recipientPhone: e.target.value })
          }
        />
      </Box>

      {/* Province, District, Ward */}
      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Tỉnh/Thành phố
        </Text>
        <Input
          placeholder="TP. Hồ Chí Minh"
          value={formData.province}
          onChange={(e) =>
            setFormData({ ...formData, province: e.target.value })
          }
        />
      </Box>

      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Quận/Huyện
        </Text>
        <Input
          placeholder="Quận 1"
          value={formData.district}
          onChange={(e) =>
            setFormData({ ...formData, district: e.target.value })
          }
        />
      </Box>

      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Phường/Xã
        </Text>
        <Input
          placeholder="Phường Bến Nghé"
          value={formData.ward}
          onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
        />
      </Box>

      {/* Address Line */}
      <Box>
        <Text size="small" className="mb-2 font-medium text-gray-700">
          Địa chỉ cụ thể <span className="text-red-500">*</span>
        </Text>
        <Input.TextArea
          placeholder="Số nhà, tên đường..."
          value={formData.addressLine}
          onChange={(e) =>
            setFormData({ ...formData, addressLine: e.target.value })
          }
          rows={3}
        />
      </Box>

      {/* Set as default */}
      <Box className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <Text size="small" className="font-medium text-gray-700">
          Đặt làm địa chỉ mặc định
        </Text>
        <Box
          className={`w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors ${
            formData.isDefault ? "bg-blue-600" : "bg-gray-300"
          }`}
          onClick={() =>
            setFormData({ ...formData, isDefault: !formData.isDefault })
          }
        >
          <Box
            className={`w-4 h-4 rounded-full bg-white transition-transform ${
              formData.isDefault ? "translate-x-6" : ""
            }`}
          />
        </Box>
      </Box>
    </Box>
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
            <Text.Title size="large">Địa chỉ nhận hàng</Text.Title>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box className="px-4 py-4">
        {loading ? (
          <Loading />
        ) : addresses.length > 0 ? (
          <Box>
            {/* Info card */}
            <Box className="bg-blue-50 rounded-lg p-4 mb-4 flex items-start">
              <Icon
                icon="zi-info-circle"
                size={20}
                className="text-blue-600 mr-3 mt-0.5 flex-shrink-0"
              />
              <Text size="xSmall" className="text-blue-700">
                Địa chỉ mặc định sẽ được tự động chọn khi đặt hàng. Bạn có thể
                thay đổi trong quá trình thanh toán.
              </Text>
            </Box>

            {/* Address list */}
            {addresses.map(renderAddressCard)}

            {/* Add button */}
            <Button fullWidth variant="secondary" onClick={handleAddAddress}>
              <Icon icon="zi-plus-circle" size={20} className="mr-2" />
              Thêm địa chỉ mới
            </Button>
          </Box>
        ) : (
          <Box>
            <EmptyState
              icon="zi-location"
              title="Chưa có địa chỉ nào"
              description="Thêm địa chỉ nhận hàng để tiện cho lần đặt hàng tiếp theo"
            />

            <Box className="mt-6">
              <Button fullWidth onClick={handleAddAddress}>
                <Icon icon="zi-plus-circle" size={20} className="mr-2" />
                Thêm địa chỉ mới
              </Button>
            </Box>
          </Box>
        )}
      </Box>

      {/* Add Address Sheet */}
      <Sheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        autoHeight
        title="Thêm địa chỉ mới"
      >
        {renderAddressForm()}
        <Box className="flex gap-2 px-4 pb-4">
          <Button
            fullWidth
            variant="secondary"
            onClick={() => setShowAddSheet(false)}
          >
            Huỷ
          </Button>
          <Button
            fullWidth
            onClick={handleSaveAddress}
            loading={submitting}
            disabled={submitting}
          >
            Lưu địa chỉ
          </Button>
        </Box>
      </Sheet>

      {/* Edit Address Sheet */}
      <Sheet
        visible={showEditSheet}
        onClose={() => setShowEditSheet(false)}
        autoHeight
        title="Chỉnh sửa địa chỉ"
      >
        {renderAddressForm()}
        <Box className="flex gap-2 px-4 pb-4">
          <Button
            fullWidth
            variant="secondary"
            onClick={() => setShowEditSheet(false)}
          >
            Huỷ
          </Button>
          <Button
            fullWidth
            onClick={handleUpdateAddress}
            loading={submitting}
            disabled={submitting}
          >
            Cập nhật
          </Button>
        </Box>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog
        visible={showDeleteDialog}
        title="Xóa địa chỉ"
        message={`Bạn có chắc chắn muốn xóa địa chỉ "${
          selectedAddress?.label || selectedAddress?.recipientName
        }"?`}
        confirmText="Xóa"
        cancelText="Huỷ"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
        type="error"
      />
    </Page>
  );
};

export default AddressesPage;
