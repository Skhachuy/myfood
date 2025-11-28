import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, useSnackbar } from "zmp-ui";
import Dialog from "@/components/common/dialog";
import { authService } from "@/services/auth.service";
import { User } from "@/types";

interface SettingItem {
  icon: string;
  label: string;
  description?: string;
  value?: string | boolean;
  type: "toggle" | "select" | "link" | "action";
  action?: () => void;
  link?: string;
  options?: Array<{ value: string; label: string }>;
}

interface SettingSection {
  title: string;
  items: SettingItem[];
}

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Settings state
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    news: false,
    sound: true,
  });

  const [preferences, setPreferences] = useState({
    language: "vi",
    darkMode: false,
    autoApplyVoucher: true,
  });

  // Dialogs
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    loadUserData();
    loadSettings();
  }, []);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = () => {
    // Load from localStorage or API
    const savedNotifications = localStorage.getItem("notifications");
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }

    const savedPreferences = localStorage.getItem("preferences");
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
  };

  const saveNotificationSettings = (newSettings: typeof notifications) => {
    setNotifications(newSettings);
    localStorage.setItem("notifications", JSON.stringify(newSettings));
    openSnackbar({ type: "success", text: "Đã lưu cài đặt thông báo" });
  };

  const savePreferenceSettings = (newSettings: typeof preferences) => {
    setPreferences(newSettings);
    localStorage.setItem("preferences", JSON.stringify(newSettings));
    openSnackbar({ type: "success", text: "Đã lưu tùy chọn" });
  };

  const handleLanguageChange = (language: string) => {
    savePreferenceSettings({ ...preferences, language });
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      openSnackbar({ type: "success", text: "Đã đăng xuất" });
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
      openSnackbar({ type: "error", text: "Không thể đăng xuất" });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await authService.deleteAccount();
      openSnackbar({
        type: "success",
        text: "Tài khoản đã được xóa. Chúng tôi rất tiếc khi bạn rời đi.",
      });
      setTimeout(() => navigate("/"), 2000);
    } catch (error) {
      console.error("Error deleting account:", error);
      openSnackbar({ type: "error", text: "Không thể xóa tài khoản" });
    }
  };

  const renderToggle = (value: boolean, onChange: (value: boolean) => void) => (
    <Box
      className={`w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors ${
        value ? "bg-blue-600" : "bg-gray-300"
      }`}
      onClick={() => onChange(!value)}
    >
      <Box
        className={`w-4 h-4 rounded-full bg-white transition-transform ${
          value ? "translate-x-6" : ""
        }`}
      />
    </Box>
  );

  const sections: SettingSection[] = [
    {
      title: "Thông báo",
      items: [
        {
          icon: "zi-notif",
          label: "Cập nhật đơn hàng",
          description: "Nhận thông báo về trạng thái đơn hàng",
          value: notifications.orderUpdates,
          type: "toggle",
          action: () =>
            saveNotificationSettings({
              ...notifications,
              orderUpdates: !notifications.orderUpdates,
            }),
        },
        {
          icon: "zi-star",
          label: "Khuyến mãi & ưu đãi",
          description: "Nhận thông báo về chương trình khuyến mãi",
          value: notifications.promotions,
          type: "toggle",
          action: () =>
            saveNotificationSettings({
              ...notifications,
              promotions: !notifications.promotions,
            }),
        },
        {
          icon: "zi-note",
          label: "Tin tức & cập nhật",
          description: "Nhận tin tức về tính năng mới",
          value: notifications.news,
          type: "toggle",
          action: () =>
            saveNotificationSettings({
              ...notifications,
              news: !notifications.news,
            }),
        },
        {
          icon: "zi-mic",
          label: "Âm thanh thông báo",
          description: "Phát âm thanh khi có thông báo mới",
          value: notifications.sound,
          type: "toggle",
          action: () =>
            saveNotificationSettings({
              ...notifications,
              sound: !notifications.sound,
            }),
        },
      ],
    },
    {
      title: "Tùy chọn",
      items: [
        {
          icon: "zi-drag-indicator-solid",
          label: "Ngôn ngữ",
          description: "Thay đổi ngôn ngữ hiển thị",
          value: preferences.language === "vi" ? "Tiếng Việt" : "English",
          type: "link",
          link: "/settings/language",
        },
        {
          icon: "zi-minus-circle",
          label: "Chế độ tối",
          description: "Giao diện tối giúp bảo vệ mắt",
          value: preferences.darkMode,
          type: "toggle",
          action: () => {
            openSnackbar({
              type: "info",
              text: "Tính năng đang phát triển",
            });
          },
        },
        {
          icon: "zi-star",
          label: "Tự động áp dụng voucher",
          description: "Tự động chọn voucher tốt nhất",
          value: preferences.autoApplyVoucher,
          type: "toggle",
          action: () =>
            savePreferenceSettings({
              ...preferences,
              autoApplyVoucher: !preferences.autoApplyVoucher,
            }),
        },
      ],
    },
    {
      title: "Bảo mật & Quyền riêng tư",
      items: [
        {
          icon: "zi-lock",
          label: "Đổi mật khẩu",
          description: "Cập nhật mật khẩu tài khoản",
          type: "link",
          action: () => {
            openSnackbar({
              type: "info",
              text: "Bạn đăng nhập bằng Zalo, không cần mật khẩu",
            });
          },
        },
        {
          icon: "zi-lock",
          label: "Quyền riêng tư",
          description: "Quản lý quyền truy cập dữ liệu",
          type: "link",
          link: "/settings/privacy",
        },
        {
          icon: "zi-info-circle",
          label: "Thiết bị đã đăng nhập",
          description: "Quản lý thiết bị truy cập",
          type: "link",
          action: () => {
            openSnackbar({
              type: "info",
              text: "Hiện tại: 1 thiết bị (Thiết bị này)",
            });
          },
        },
      ],
    },
    {
      title: "Hỗ trợ & Thông tin",
      items: [
        {
          icon: "zi-help-circle",
          label: "Câu hỏi thường gặp",
          type: "link",
          link: "/help/faq",
        },
        {
          icon: "zi-call",
          label: "Liên hệ hỗ trợ",
          description: "Hotline: 1900-xxxx",
          type: "link",
          action: () => {
            openSnackbar({
              type: "info",
              text: "Hotline: 1900-xxxx (8:00 - 22:00)",
            });
          },
        },
        {
          icon: "zi-plus-circle",
          label: "Điều khoản sử dụng",
          type: "link",
          link: "/legal/terms",
        },
        {
          icon: "zi-shield-solid",
          label: "Chính sách bảo mật",
          type: "link",
          link: "/legal/privacy",
        },
        {
          icon: "zi-info-circle",
          label: "Về ứng dụng",
          value: "Version 1.0.0",
          type: "link",
          link: "/about",
        },
      ],
    },
    {
      title: "Tài khoản",
      items: [
        {
          icon: "zi-leave",
          label: "Đăng xuất",
          type: "action",
          action: () => setShowLogoutDialog(true),
        },
        {
          icon: "zi-delete",
          label: "Xóa tài khoản",
          description: "Xóa vĩnh viễn tài khoản và dữ liệu",
          type: "action",
          action: () => setShowDeleteDialog(true),
        },
      ],
    },
  ];

  const renderSettingItem = (item: SettingItem) => {
    const isDestructive =
      item.label === "Đăng xuất" || item.label === "Xóa tài khoản";
    const textColor = isDestructive ? "text-red-600" : "text-gray-800";

    return (
      <Box
        key={item.label}
        className="flex items-center p-4 bg-white cursor-pointer active:bg-gray-50 transition-colors"
        onClick={() => {
          if (item.action) {
            item.action();
          } else if (item.link) {
            navigate(item.link);
          }
        }}
      >
        {/* Icon */}
        <Box
          className={`w-10 h-10 rounded-full ${
            isDestructive ? "bg-red-100" : "bg-gray-100"
          } flex items-center justify-center mr-3 flex-shrink-0`}
        >
          <Icon
            icon={item.icon}
            size={20}
            className={isDestructive ? "text-red-600" : "text-gray-700"}
          />
        </Box>

        {/* Content */}
        <Box className="flex-1 min-w-0">
          <Text size="small" className={`font-medium ${textColor}`}>
            {item.label}
          </Text>
          {item.description && (
            <Text size="xSmall" className="text-gray-500 mt-0.5">
              {item.description}
            </Text>
          )}
        </Box>

        {/* Right side */}
        <Box className="ml-3 flex items-center flex-shrink-0">
          {item.type === "toggle" &&
            typeof item.value === "boolean" &&
            renderToggle(item.value, () => item.action?.())}
          {item.type === "select" && typeof item.value === "string" && (
            <Box className="flex items-center">
              <Text size="small" className="text-gray-500 mr-2">
                {item.value}
              </Text>
              <Icon
                icon="zi-chevron-right"
                size={20}
                className="text-gray-400"
              />
            </Box>
          )}
          {item.type === "link" && (
            <Box className="flex items-center">
              {item.value && typeof item.value === "string" && (
                <Text size="small" className="text-gray-500 mr-2">
                  {item.value}
                </Text>
              )}
              <Icon
                icon="zi-chevron-right"
                size={20}
                className="text-gray-400"
              />
            </Box>
          )}
        </Box>
      </Box>
    );
  };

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
            <Text.Title size="large">Cài đặt</Text.Title>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box className="pb-4">
        {/* User Info Card */}
        {user && (
          <Box className="bg-white p-4 mb-4">
            <Box
              className="flex items-center cursor-pointer"
              onClick={() => navigate("/profile/edit")}
            >
              <Box className="w-16 h-16 bg-gray-200 rounded-full overflow-hidden mr-3 flex-shrink-0">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Box className="w-full h-full flex items-center justify-center">
                    <Icon icon="zi-user" size={32} className="text-gray-400" />
                  </Box>
                )}
              </Box>
              <Box className="flex-1 min-w-0">
                <Text size="large" className="font-semibold text-gray-800 mb-1">
                  {user.displayName}
                </Text>
                <Text size="small" className="text-gray-500">
                  {user.phone || user.email || "Chưa cập nhật thông tin"}
                </Text>
              </Box>
              <Icon
                icon="zi-chevron-right"
                size={20}
                className="text-gray-400 flex-shrink-0"
              />
            </Box>
          </Box>
        )}

        {/* Settings Sections */}
        {sections.map((section, index) => (
          <Box key={section.title} className={index > 0 ? "mt-4" : ""}>
            <Box className="px-4 py-3 bg-gray-50">
              <Text
                size="small"
                className="font-semibold text-gray-700 uppercase"
              >
                {section.title}
              </Text>
            </Box>
            <Box className="bg-white divide-y divide-gray-100">
              {section.items.map(renderSettingItem)}
            </Box>
          </Box>
        ))}

        {/* App Info */}
        <Box className="text-center py-6 px-4">
          <Text size="small" className="text-gray-500 mb-1">
            MyFood Delivery
          </Text>
          <Text size="xSmall" className="text-gray-400 mb-3">
            Version 1.0.0 • Build 2025011501
          </Text>
          <Text size="xSmall" className="text-gray-400">
            © 2025 MyFood. All rights reserved.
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

      {/* Delete Account Dialog */}
      <Dialog
        visible={showDeleteDialog}
        title="Xóa tài khoản"
        message="Bạn có chắc chắn muốn xóa tài khoản? Tất cả dữ liệu sẽ bị xóa vĩnh viễn và không thể khôi phục."
        confirmText="Xóa tài khoản"
        cancelText="Huỷ"
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteDialog(false)}
        type="error"
      />
    </Page>
  );
};

export default SettingsPage;
