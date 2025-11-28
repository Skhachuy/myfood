import React from "react";
import { Outlet } from "react-router-dom";
import { Box } from "zmp-ui";
import BottomNav from "./bottom-nav";

const AppLayout: React.FC = () => {
  return (
    <Box className="min-h-screen bg-gray-50">
      {/* Main content - always have padding for bottom nav */}
      <Box className="pb-16">
        <Outlet />
      </Box>

      {/* Bottom navigation - always visible */}
      <BottomNav />
    </Box>
  );
};

export default AppLayout;
