import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, useSnackbar, Avatar } from "zmp-ui";
import Loading from "@/components/common/loading";
import Dialog from "@/components/common/dialog";
import { authService } from "@/services/auth.service";
import { orderService } from "@/services/order.service";
import { userService } from "@/services/user.service";
import { User } from "@/types";

interface MenuItem {
  icon: string;
  label: string;
  description?: string;
  badge?: number | string;
  path?: string;
  onClick?: () => void;
  color?: string;
  showArrow?: boolean;
}

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [stats, setStats] = useState({
    ordersCount: 0,
    favoritesCount: 0,
    addressesCount: 0,
  });

  useEffect(() => {
    loadUserProfile();
    loadUserStats();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error("Error loading profile:", error);
      openSnackbar({
        type: "error",
        text: "Không thể tải thông tin tài khoản",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async () => {
    try {
      const userId = 1; // Mock user ID

      // Load orders count
      const orders = await orderService.getOrdersByUser(userId);

      // Load favorites count
      const favorites = await userService.getFavoriteStores();

      // Load addresses count
      const addresses = await userService.getAddresses(userId);

      setStats({
        ordersCount: orders.length,
        favoritesCount: favorites.length,
        addressesCount: addresses.length,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      openSnackbar({ type: "success", text: "Đã đăng xuất" });
      // Navigate to login or home
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
      openSnackbar({ type: "error", text: "Không thể đăng xuất" });
    }
  };

  const accountMenuItems: MenuItem[] = [
    {
      icon: "zi-user",
      label: "Thông tin cá nhân",
      description: "Cập nhật tên, email, số điện thoại",
      path: "/profile/edit",
      showArrow: true,
    },
    {
      icon: "zi-location",
      label: "Địa chỉ nhận hàng",
      description: "Quản lý địa chỉ giao hàng",
      badge: stats.addressesCount > 0 ? stats.addressesCount : undefined,
      path: "/addresses",
      showArrow: true,
    },
    {
      icon: "zi-check-circle",
      label: "Phương thức thanh toán",
      description: "Cài đặt thanh toán mặc định",
      path: "/payment-methods",
      showArrow: true,
    },
  ];

  const activityMenuItems: MenuItem[] = [
    {
      icon: "zi-note",
      label: "Đơn hàng của tôi",
      badge: stats.ordersCount > 0 ? stats.ordersCount : undefined,
      path: "/orders",
      showArrow: true,
    },
    {
      icon: "zi-heart",
      label: "Cửa hàng yêu thích",
      badge: stats.favoritesCount > 0 ? stats.favoritesCount : undefined,
      path: "/favorites",
      showArrow: true,
    },
    {
      icon: "zi-star",
      label: "Ưu đãi của tôi",
      path: "/vouchers",
      showArrow: true,
    },
  ];

  const supportMenuItems: MenuItem[] = [
    {
      icon: "zi-notif",
      label: "Thông báo",
      path: "/notifications",
      showArrow: true,
    },
    {
      icon: "zi-setting",
      label: "Cài đặt",
      path: "/settings",
      showArrow: true,
    },
    {
      icon: "zi-call",
      label: "Liên hệ hỗ trợ",
      description: "Hotline: 1900-xxxx",
      showArrow: true,
    },
  ];

  const actionMenuItems: MenuItem[] = [
    {
      icon: "zi-leave",
      label: "Đăng xuất",
      color: "text-red-600",
      onClick: () => setShowLogoutDialog(true),
    },
  ];

  const renderMenuItem = (item: MenuItem) => (
    <Box
      key={item.label}
      className="flex items-center p-4 bg-white cursor-pointer active:bg-gray-50 transition-colors"
      onClick={() => {
        if (item.onClick) {
          item.onClick();
        } else if (item.path) {
          navigate(item.path);
        }
      }}
    >
      <Box
        className={`w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mr-3 ${
          item.color || "text-gray-700"
        }`}
      >
        <Icon icon={item.icon} size={20} />
      </Box>

      <Box className="flex-1">
        <Box className="flex items-center">
          <Text
            size="small"
            className={`font-medium ${item.color || "text-gray-800"}`}
          >
            {item.label}
          </Text>
          {item.badge && (
            <Box className="ml-2 px-2 py-0.5 bg-red-500 rounded-full min-w-[20px] flex items-center justify-center">
              <Text size="xxSmall" className="text-white font-semibold">
                {item.badge}
              </Text>
            </Box>
          )}
        </Box>
        {item.description && (
          <Text size="xSmall" className="text-gray-500 mt-0.5">
            {item.description}
          </Text>
        )}
      </Box>

      {item.showArrow && (
        <Icon icon="zi-chevron-right" size={20} className="text-gray-400" />
      )}
    </Box>
  );

  if (loading) {
    return (
      <Page>
        <Loading fullScreen />
      </Page>
    );
  }

  return (
    <Page className="bg-gray-50">
      {/* Header */}
      <Box className="bg-gradient-to-r from-blue-500 to-purple-600 pt-4 pb-20">
        <Box className="px-4 py-3 flex items-center justify-between">
          <Text.Title size="large" className="text-white">
            Tài khoản
          </Text.Title>
          <Icon
            icon="zi-setting"
            size={24}
            className="text-white cursor-pointer"
            onClick={() => navigate("/settings")}
          />
        </Box>
      </Box>

      {/* Profile Card */}
      <Box className="px-4 -mt-16">
        <Box className="bg-white rounded-2xl shadow-lg p-4">
          <Box className="flex items-center mb-4">
            {/* Avatar */}
            <Box className="relative">
              <Avatar
                src={user?.avatarUrl}
                size={64}
                className="ring-4 ring-white"
              />
              <Box className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-white" />
            </Box>

            {/* User Info */}
            <Box className="flex-1 ml-4">
              <Text.Title size="large" className="mb-1">
                {user?.displayName || "Người dùng"}
              </Text.Title>
              <Text size="xSmall" className="text-gray-500 mb-2">
                {user?.phone || "Chưa cập nhật số điện thoại"}
              </Text>
              <Box
                className="inline-flex items-center px-3 py-1 bg-blue-50 rounded-full cursor-pointer"
                onClick={() => navigate("/profile/edit")}
              >
                <Icon icon="zi-edit" size={14} className="text-blue-600 mr-1" />
                <Text size="xSmall" className="text-blue-600 font-medium">
                  Chỉnh sửa
                </Text>
              </Box>
            </Box>
          </Box>

          {/* Stats */}
          <Box className="flex items-center justify-around pt-4 border-t border-gray-100">
            <Box
              className="flex-1 text-center cursor-pointer"
              onClick={() => navigate("/orders")}
            >
              <Text size="large" className="font-bold text-blue-600">
                {stats.ordersCount}
              </Text>
              <Text size="xSmall" className="text-gray-500 mt-1">
                Đơn hàng
              </Text>
            </Box>
            <Box className="w-px h-10 bg-gray-200" />
            <Box
              className="flex-1 text-center cursor-pointer"
              onClick={() => navigate("/favorites")}
            >
              <Text size="large" className="font-bold text-red-500">
                {stats.favoritesCount}
              </Text>
              <Text size="xSmall" className="text-gray-500 mt-1">
                Yêu thích
              </Text>
            </Box>
            <Box className="w-px h-10 bg-gray-200" />
            <Box
              className="flex-1 text-center cursor-pointer"
              onClick={() => navigate("/vouchers")}
            >
              <Text size="large" className="font-bold text-orange-500">
                8
              </Text>
              <Text size="xSmall" className="text-gray-500 mt-1">
                Voucher
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Menu Sections */}
      <Box className="px-4 py-4 space-y-4">
        {/* Account Section */}
        <Box className="bg-white rounded-lg overflow-hidden shadow-sm">
          <Box className="px-4 py-3 border-b border-gray-100">
            <Text size="small" className="font-semibold text-gray-700">
              Tài khoản
            </Text>
          </Box>
          {accountMenuItems.map((item, index) => (
            <Box key={item.label}>
              {renderMenuItem(item)}
              {index < accountMenuItems.length - 1 && (
                <Box className="h-px bg-gray-100 ml-16" />
              )}
            </Box>
          ))}
        </Box>

        {/* Activity Section */}
        <Box className="bg-white rounded-lg overflow-hidden shadow-sm">
          <Box className="px-4 py-3 border-b border-gray-100">
            <Text size="small" className="font-semibold text-gray-700">
              Hoạt động
            </Text>
          </Box>
          {activityMenuItems.map((item, index) => (
            <Box key={item.label}>
              {renderMenuItem(item)}
              {index < activityMenuItems.length - 1 && (
                <Box className="h-px bg-gray-100 ml-16" />
              )}
            </Box>
          ))}
        </Box>

        {/* Support Section */}
        <Box className="bg-white rounded-lg overflow-hidden shadow-sm">
          <Box className="px-4 py-3 border-b border-gray-100">
            <Text size="small" className="font-semibold text-gray-700">
              Hỗ trợ
            </Text>
          </Box>
          {supportMenuItems.map((item, index) => (
            <Box key={item.label}>
              {renderMenuItem(item)}
              {index < supportMenuItems.length - 1 && (
                <Box className="h-px bg-gray-100 ml-16" />
              )}
            </Box>
          ))}
        </Box>

        {/* Actions Section */}
        <Box className="bg-white rounded-lg overflow-hidden shadow-sm">
          {actionMenuItems.map((item) => renderMenuItem(item))}
        </Box>

        {/* App Info */}
        <Box className="text-center py-4">
          <Text size="xSmall" className="text-gray-500 mb-1">
            MyFood Delivery
          </Text>
          <Text size="xSmall" className="text-gray-400">
            Version 1.0.0
          </Text>
        </Box>
      </Box>

      {/* Logout Dialog */}
      <Dialog
        visible={showLogoutDialog}
        title="Đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất khỏi tài khoản?"
        confirmText="Đăng xuất"
        cancelText="Huỷ"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutDialog(false)}
        type="warning"
      />
    </Page>
  );
};

export default ProfilePage;
