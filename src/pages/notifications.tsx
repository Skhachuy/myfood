import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Page, Text, Icon, Button, useSnackbar } from "zmp-ui";
import Loading from "@/components/common/loading";
import EmptyState from "@/components/common/empty-state";
import Dialog from "@/components/common/dialog";
import { notificationService } from "@/services/notification.service";
import { Notification, NotificationStatus } from "@/types";

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<
    Notification[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, activeTab]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const userId = 1; // Mock user ID
      const data = await notificationService.getNotifications(userId);
      setNotifications(data);

      const count = await notificationService.getUnreadCount(userId);
      setUnreadCount(count);
    } catch (error) {
      console.error("Error loading notifications:", error);
      openSnackbar({ type: "error", text: "Không thể tải thông báo" });
    } finally {
      setLoading(false);
    }
  };

  const filterNotifications = () => {
    if (activeTab === "unread") {
      setFilteredNotifications(
        notifications.filter((n) => n.status === NotificationStatus.UNREAD)
      );
    } else {
      setFilteredNotifications(notifications);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read
    if (notification.status === NotificationStatus.UNREAD) {
      await notificationService.markAsRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id
            ? { ...n, status: NotificationStatus.READ }
            : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    // Navigate based on type
    if (notification.orderId) {
      navigate(`/order/${notification.orderId}`);
    } else if (notification.voucherId) {
      navigate("/vouchers");
    } else if (notification.storeId) {
      navigate(`/store/${notification.storeId}`);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const userId = 1;
      await notificationService.markAllAsRead(userId);
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, status: NotificationStatus.READ }))
      );
      setUnreadCount(0);
      openSnackbar({ type: "success", text: "Đã đánh dấu tất cả là đã đọc" });
    } catch (error) {
      console.error("Error marking all as read:", error);
      openSnackbar({ type: "error", text: "Không thể đánh dấu đã đọc" });
    }
  };

  const handleDeleteNotification = async (
    notificationId: number,
    event: React.MouseEvent
  ) => {
    event.stopPropagation();

    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      openSnackbar({ type: "success", text: "Đã xóa thông báo" });
    } catch (error) {
      console.error("Error deleting notification:", error);
      openSnackbar({ type: "error", text: "Không thể xóa thông báo" });
    }
  };

  const handleClearAll = async () => {
    try {
      const userId = 1;
      await notificationService.clearAll(userId);
      setNotifications([]);
      setUnreadCount(0);
      setShowClearDialog(false);
      openSnackbar({ type: "success", text: "Đã xóa tất cả thông báo" });
    } catch (error) {
      console.error("Error clearing all:", error);
      openSnackbar({ type: "error", text: "Không thể xóa thông báo" });
    }
  };

  const renderNotificationCard = (notification: Notification) => {
    const isUnread = notification.status === NotificationStatus.UNREAD;
    const colors = notificationService.getNotificationColor(notification.type);
    const icon = notificationService.getNotificationIcon(notification.type);
    const timeAgo = notificationService.formatTimeAgo(notification.createdAt);

    return (
      <Box
        key={notification.id}
        className={`flex items-start p-4 cursor-pointer active:bg-gray-50 transition-colors ${
          isUnread ? "bg-blue-50/50" : "bg-white"
        }`}
        onClick={() => handleNotificationClick(notification)}
      >
        {/* Icon */}
        <Box
          className={`w-12 h-12 ${colors.bg} rounded-full flex items-center justify-center mr-3 flex-shrink-0`}
        >
          <Icon icon={icon} size={24} className={colors.text} />
        </Box>

        {/* Content */}
        <Box className="flex-1 min-w-0">
          <Box className="flex items-start justify-between mb-1">
            <Text
              size="small"
              className={`font-semibold ${
                isUnread ? "text-gray-900" : "text-gray-700"
              }`}
            >
              {notification.title}
            </Text>
            {isUnread && (
              <Box className="w-2 h-2 bg-blue-600 rounded-full ml-2 flex-shrink-0 mt-1" />
            )}
          </Box>

          <Text size="small" className="text-gray-600 mb-2 line-clamp-2">
            {notification.message}
          </Text>

          {/* Image if available */}
          {notification.imageUrl && (
            <Box className="mt-2 mb-2">
              <img
                src={notification.imageUrl}
                alt=""
                className="w-full h-32 object-cover rounded-lg"
              />
            </Box>
          )}

          <Box className="flex items-center justify-between">
            <Text size="xSmall" className="text-gray-400">
              {timeAgo}
            </Text>

            {/* Delete button */}
            <Box
              className="p-2 hover:bg-gray-100 rounded-full cursor-pointer"
              onClick={(e) => handleDeleteNotification(notification.id, e)}
            >
              <Icon icon="zi-delete" size={16} className="text-gray-500" />
            </Box>
          </Box>
        </Box>
      </Box>
    );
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
            <Text.Title size="large">Thông báo</Text.Title>
            {unreadCount > 0 && (
              <Box className="ml-2 px-2 py-0.5 bg-red-500 rounded-full min-w-[20px] flex items-center justify-center">
                <Text size="xxSmall" className="text-white font-semibold">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </Box>
            )}
          </Box>

          {/* Actions */}
          {notifications.length > 0 && (
            <Box className="flex items-center gap-3">
              {unreadCount > 0 && (
                <Text
                  size="xSmall"
                  className="text-blue-600 cursor-pointer font-medium"
                  onClick={handleMarkAllAsRead}
                >
                  Đọc tất cả
                </Text>
              )}
              <Icon
                icon="zi-delete"
                size={20}
                className="text-gray-600 cursor-pointer"
                onClick={() => setShowClearDialog(true)}
              />
            </Box>
          )}
        </Box>

        {/* Tabs */}
        {notifications.length > 0 && (
          <Box className="flex">
            <Box
              className={`flex-1 text-center py-3 cursor-pointer border-b-2 transition-colors ${
                activeTab === "all"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600"
              }`}
              onClick={() => setActiveTab("all")}
            >
              <Text
                size="small"
                className={activeTab === "all" ? "font-semibold" : ""}
              >
                Tất cả ({notifications.length})
              </Text>
            </Box>
            <Box
              className={`flex-1 text-center py-3 cursor-pointer border-b-2 transition-colors ${
                activeTab === "unread"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600"
              }`}
              onClick={() => setActiveTab("unread")}
            >
              <Text
                size="small"
                className={activeTab === "unread" ? "font-semibold" : ""}
              >
                Chưa đọc ({unreadCount})
              </Text>
            </Box>
          </Box>
        )}
      </Box>

      {/* Content */}
      <Box>
        {loading ? (
          <Box className="p-4">
            <Loading />
          </Box>
        ) : filteredNotifications.length > 0 ? (
          <Box className="divide-y divide-gray-100">
            {filteredNotifications.map(renderNotificationCard)}
          </Box>
        ) : (
          <Box className="p-4">
            <EmptyState
              icon="zi-notif"
              title={
                activeTab === "unread"
                  ? "Không có thông báo chưa đọc"
                  : "Chưa có thông báo nào"
              }
              description={
                activeTab === "unread"
                  ? "Các thông báo mới sẽ hiển thị ở đây"
                  : "Bạn sẽ nhận được thông báo về đơn hàng, khuyến mãi và cập nhật hệ thống"
              }
            />

            {activeTab === "all" && (
              <Box className="mt-6">
                <Button fullWidth onClick={() => navigate("/")}>
                  Khám phá món ngon
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Info card for first time */}
      {!loading && notifications.length === 0 && (
        <Box className="px-4 mt-6">
          <Box className="bg-blue-50 rounded-lg p-4">
            <Box className="flex items-start">
              <Icon
                icon="zi-info-circle"
                size={20}
                className="text-blue-600 mr-3 mt-0.5 flex-shrink-0"
              />
              <Box className="flex-1">
                <Text size="small" className="text-blue-800 font-semibold mb-2">
                  Bạn sẽ nhận được thông báo về:
                </Text>
                <Text size="xSmall" className="text-blue-700 mb-1">
                  📦 Trạng thái đơn hàng (xác nhận, đang giao, hoàn thành)
                </Text>
                <Text size="xSmall" className="text-blue-700 mb-1">
                  🎁 Khuyến mãi, voucher và ưu đãi đặc biệt
                </Text>
                <Text size="xSmall" className="text-blue-700">
                  ⚙️ Cập nhật tính năng và thông tin quan trọng
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Clear All Dialog */}
      <Dialog
        visible={showClearDialog}
        title="Xóa tất cả thông báo"
        message="Bạn có chắc chắn muốn xóa tất cả thông báo? Hành động này không thể hoàn tác."
        confirmText="Xóa tất cả"
        cancelText="Huỷ"
        onConfirm={handleClearAll}
        onCancel={() => setShowClearDialog(false)}
        type="warning"
      />
    </Page>
  );
};

export default NotificationsPage;
