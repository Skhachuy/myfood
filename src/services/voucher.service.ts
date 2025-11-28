import { apiService } from "./api";
import { Voucher, VoucherScope, VoucherDiscountType } from "@/types";
import { APP_CONFIG } from "@/utils/constants";
import { MOCK_VOUCHERS } from "@/mock/vouchers.mock";

class VoucherService {
  async getAvailableVouchers(storeId?: number): Promise<Voucher[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const now = new Date();
      return MOCK_VOUCHERS.filter((v) => {
        const isActive = v.status === "ACTIVE";
        const isValid = new Date(v.startAt) <= now && new Date(v.endAt) >= now;
        const isForStore =
          !storeId || v.scope === "GLOBAL" || v.storeId === storeId;
        return isActive && isValid && isForStore;
      });
    }

    const response = await apiService.get<Voucher[]>("/vouchers", { storeId });
    return response.success && response.data ? response.data : [];
  }

  async getAllVouchers(): Promise<Voucher[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const now = new Date();
      return MOCK_VOUCHERS.filter((v) => {
        const isActive = v.status === "ACTIVE";
        const isValid = new Date(v.startAt) <= now && new Date(v.endAt) >= now;
        return isActive && isValid;
      }).sort((a, b) => {
        // Sort by scope (GLOBAL first) then by discount value
        if (a.scope !== b.scope) {
          return a.scope === "GLOBAL" ? -1 : 1;
        }
        return b.discountValue - a.discountValue;
      });
    }

    const response = await apiService.get<Voucher[]>("/vouchers/all");
    return response.success && response.data ? response.data : [];
  }

  async getVouchersByType(type: VoucherDiscountType): Promise<Voucher[]> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const all = await this.getAllVouchers();
      return all.filter((v) => v.discountType === type);
    }

    const response = await apiService.get<Voucher[]>("/vouchers", { type });
    return response.success && response.data ? response.data : [];
  }

  async validateVoucher(
    code: string,
    storeId: number,
    orderTotal: number
  ): Promise<{ valid: boolean; voucher?: Voucher; message?: string }> {
    if (APP_CONFIG.USE_MOCK_DATA) {
      const voucher = MOCK_VOUCHERS.find((v) => v.code === code);

      if (!voucher) {
        return { valid: false, message: "Mã giảm giá không tồn tại" };
      }

      const now = new Date();
      if (new Date(voucher.startAt) > now || new Date(voucher.endAt) < now) {
        return { valid: false, message: "Mã giảm giá đã hết hạn" };
      }

      if (voucher.status !== "ACTIVE") {
        return { valid: false, message: "Mã giảm giá không khả dụng" };
      }

      if (voucher.scope === "STORE" && voucher.storeId !== storeId) {
        return {
          valid: false,
          message: "Mã giảm giá không áp dụng cho cửa hàng này",
        };
      }

      if (voucher.minOrderTotal && orderTotal < voucher.minOrderTotal) {
        return {
          valid: false,
          message: `Đơn hàng tối thiểu ${voucher.minOrderTotal.toLocaleString()}đ`,
        };
      }

      return { valid: true, voucher };
    }

    const response = await apiService.post<{
      valid: boolean;
      voucher?: Voucher;
      message?: string;
    }>("/vouchers/validate", { code, storeId, orderTotal });

    return (
      response.data || { valid: false, message: "Lỗi kiểm tra mã giảm giá" }
    );
  }

  calculateDiscount(
    voucher: Voucher,
    subtotal: number,
    shippingFee: number
  ): number {
    if (voucher.discountType === "PERCENT") {
      let discount = (subtotal * voucher.discountValue) / 100;
      if (voucher.maxDiscount && discount > voucher.maxDiscount) {
        discount = voucher.maxDiscount;
      }
      return discount;
    } else if (voucher.discountType === "FIXED") {
      return Math.min(voucher.discountValue, subtotal);
    } else if (voucher.discountType === "FREESHIP") {
      return Math.min(voucher.discountValue, shippingFee);
    }
    return 0;
  }

  getVoucherTypeLabel(type: VoucherDiscountType): string {
    const labels = {
      PERCENT: "Giảm theo %",
      FIXED: "Giảm cố định",
      FREESHIP: "Miễn phí ship",
    };
    return labels[type];
  }

  getVoucherTypeIcon(type: VoucherDiscountType): string {
    const icons = {
      PERCENT: "zi-star",
      FIXED: "zi-coin",
      FREESHIP: "zi-call-forwarding",
    };
    return icons[type];
  }

  formatVoucherValue(voucher: Voucher): string {
    if (voucher.discountType === "PERCENT") {
      return `${voucher.discountValue}%`;
    } else if (voucher.discountType === "FIXED") {
      return `${voucher.discountValue.toLocaleString()}đ`;
    } else {
      return "Free Ship";
    }
  }
}

export const voucherService = new VoucherService();
