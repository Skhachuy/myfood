import React, { useState, useEffect } from "react";
import { Box, Text, Icon, Button, Sheet, Input } from "zmp-ui";
import { UserAddress } from "@/types";

interface AddressPickerProps {
  visible: boolean;
  onClose: () => void;
  addresses: UserAddress[];
  selectedAddressId?: number;
  onSelect: (address: UserAddress) => void;
  onAddNew: () => void;
}

const AddressPicker: React.FC<AddressPickerProps> = ({
  visible,
  onClose,
  addresses,
  selectedAddressId,
  onSelect,
  onAddNew,
}) => {
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      autoHeight
      title="Chọn địa chỉ giao hàng"
    >
      <Box className="p-4 max-h-96 overflow-y-auto">
        {/* Add new address button */}
        <Box
          className="flex items-center p-4 mb-3 rounded-lg border-2 border-dashed border-primary bg-primary/5 cursor-pointer"
          onClick={onAddNew}
        >
          <Icon icon="zi-plus-circle" size={24} className="text-primary mr-3" />
          <Text size="small" className="text-primary font-medium">
            Thêm địa chỉ mới
          </Text>
        </Box>

        {/* Address list */}
        {addresses.length > 0 ? (
          <Box className="space-y-3">
            {addresses.map((address) => {
              const isSelected = selectedAddressId === address.id;
              return (
                <Box
                  key={address.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    isSelected
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 bg-white"
                  }`}
                  onClick={() => onSelect(address)}
                >
                  <Box className="flex items-start justify-between mb-2">
                    <Box className="flex-1">
                      <Box className="flex items-center mb-1">
                        {address.label && (
                          <Box className="px-2 py-0.5 bg-gray-100 rounded mr-2">
                            <Text
                              size="xSmall"
                              className="text-gray-700 font-medium"
                            >
                              {address.label}
                            </Text>
                          </Box>
                        )}
                        {address.isDefault && (
                          <Box className="px-2 py-0.5 bg-blue-100 rounded">
                            <Text
                              size="xSmall"
                              className="text-blue-600 font-medium"
                            >
                              Mặc định
                            </Text>
                          </Box>
                        )}
                      </Box>
                      <Text size="small" className="font-semibold mb-1">
                        {address.recipientName} | {address.recipientPhone}
                      </Text>
                      <Text size="small" className="text-gray-600">
                        {address.addressLine}
                      </Text>
                      {address.ward && (
                        <Text size="xSmall" className="text-gray-500 mt-0.5">
                          {address.ward}, {address.district}, {address.province}
                        </Text>
                      )}
                    </Box>

                    {/* Radio button */}
                    <Box
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ml-2 ${
                        isSelected
                          ? "border-blue-600 bg-blue-600"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {isSelected && (
                        <Box className="w-3 h-3 rounded-full bg-white" />
                      )}
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        ) : (
          <Box className="text-center py-8">
            <Icon icon="zi-location" size={48} className="text-gray-300 mb-2" />
            <Text size="small" className="text-gray-500">
              Chưa có địa chỉ nào
            </Text>
          </Box>
        )}

        {/* Confirm button */}
        {selectedAddressId && (
          <Box className="mt-4">
            <Button fullWidth onClick={onClose}>
              Xác nhận
            </Button>
          </Box>
        )}
      </Box>
    </Sheet>
  );
};

export default AddressPicker;
