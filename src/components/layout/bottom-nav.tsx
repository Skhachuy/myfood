import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Box, Icon, Text } from "zmp-ui";
import { cartService } from "@/services/cart.service";

interface NavItem {
  path: string;
  icon: string;
  activeIcon: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    path: "/",
    icon: "zi-home",
    activeIcon: "zi-home",
    label: "Trang chủ",
  },
  {
    path: "/cart",
    icon: "zi-add-story",
    activeIcon: "zi-add-story-solid",
    label: "Giỏ hàng",
  },
  {
    path: "/orders",
    icon: "zi-note",
    activeIcon: "zi-note-solid",
    label: "Đơn hàng",
  },
  {
    path: "/profile",
    icon: "zi-user",
    activeIcon: "zi-user-solid",
    label: "Tôi",
  },
];

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [cartItemCount, setCartItemCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      setCartItemCount(cartService.getItemCount());
    };

    updateCount();
    const interval = setInterval(updateCount, 1000);

    return () => clearInterval(interval);
  }, [location]);

  return (
    <Box className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <Box className="flex items-center justify-around h-16 px-2 max-w-screen-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          const isCart = item.path === "/cart";

          return (
            <Box
              key={item.path}
              className="flex flex-col items-center justify-center flex-1 cursor-pointer relative py-2"
              onClick={() => navigate(item.path)}
            >
              {/* Active indicator bar */}
              {isActive && (
                <Box className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-blue-600 rounded-b-full" />
              )}

              {/* Icon wrapper with background for active state */}
              <Box
                className={`relative ${
                  isActive ? "bg-blue-50 rounded-full p-1.5" : ""
                }`}
              >
                {/* Cart badge */}
                {isCart && cartItemCount > 0 && (
                  <Box className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 z-10 shadow-sm">
                    <Text
                      size="xxSmall"
                      className="font-bold leading-none text-white"
                    >
                      {cartItemCount > 99 ? "99+" : cartItemCount}
                    </Text>
                  </Box>
                )}

                <Icon
                  icon={isActive ? item.activeIcon : item.icon}
                  size={24}
                  className={isActive ? "text-blue-600" : "text-gray-500"}
                />
              </Box>

              <Text
                size="xxSmall"
                className={`mt-1 ${
                  isActive ? "text-blue-600 font-semibold" : "text-gray-500"
                }`}
              >
                {item.label}
              </Text>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default BottomNav;
