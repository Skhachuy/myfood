import { getSystemInfo } from "zmp-sdk";
import { App, SnackbarProvider, ZMPRouter } from "zmp-ui";
import { Route, Routes } from "react-router-dom";
import { AppProps } from "zmp-ui/app";

import AppLayout from "@/components/layout/app-layout";
import HomePage from "@/pages/index";
import StoreDetailPage from "@/pages/store-detail";
import ProductDetailPage from "@/pages/product-detail";
import SearchPage from "@/pages/search";
import FavoritesPage from "@/pages/favorites";
import CartPage from "@/pages/cart";
import CheckoutPage from "@/pages/checkout";
import OrdersPage from "@/pages/orders";
import OrderDetailPage from "@/pages/order-detail";
import VouchersPage from "@/pages/vouchers";
import ProfilePage from "@/pages/profile";
import AddressesPage from "@/pages/addresses";
import PaymentMethodsPage from "@/pages/payment-methods";
import NotificationsPage from "@/pages/notifications";
import SettingsPage from "@/pages/settings";

const Layout = () => {
  return (
    <App theme={getSystemInfo().zaloTheme as AppProps["theme"]}>
      <SnackbarProvider>
        <ZMPRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/store/:id" element={<StoreDetailPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/order/:id" element={<OrderDetailPage />} />
              <Route path="/vouchers" element={<VouchersPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/addresses" element={<AddressesPage />} />
              <Route path="/payment-methods" element={<PaymentMethodsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* Add more routes here */}
            </Route>
          </Routes>
        </ZMPRouter>
      </SnackbarProvider>
    </App>
  );
};

export default Layout;
