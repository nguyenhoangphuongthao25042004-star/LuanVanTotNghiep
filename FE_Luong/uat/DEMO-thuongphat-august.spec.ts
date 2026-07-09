import { test, expect } from "@playwright/test";
import { login, gotoSlow, snap } from "./helpers";
import { apiLogin } from "./api";

const API_BASE = "http://localhost:4000/api";

// Tong hop thu nhap (thuong/phat/phu cap) thang 8/2026. UI "Tổng hợp từ DB" chi tao ban ghi
// rong (BE khong tu dong gom du lieu), nen chi tiet duoc nhap qua API cap nhat chi tiet
// (dung endpoint PUT /tong-hop-thu-nhap/:id/chi-tiet ma trang HR dung khi sua) truoc khi
// cong khai/khoa qua giao dien that.

test("DEMO-TP: HR tong hop thuong/phat/phu cap thang 8/2026 -> cong khai -> khoa", async ({ page }) => {
  await login(page, "hr");
  await gotoSlow(page, "/dashboard/hr/income-summary");
  await expect(page.getByText(/Tổng hợp thu nhập/).first()).toBeVisible();

  const existingRow = page.getByText(/THTN202608|8\/2026/).first();
  const alreadyExists = await existingRow.isVisible().catch(() => false);
  if (!alreadyExists) {
    const addButton = page.locator(".ant-btn").filter({ has: page.locator(".anticon-plus") }).first();
    await addButton.click();
    await expect(page.getByText("Tổng hợp thu nhập theo tháng")).toBeVisible();
    await page.getByLabel("Mã tổng hợp").fill("THTN202608");
    await page.getByLabel("Tên tổng hợp").fill("Tổng hợp thu nhập tháng 8/2026");
    await page.getByLabel("Tháng").fill("8");
    await page.getByLabel("Năm").fill("2026");
    await page.getByRole("button", { name: "Tổng hợp từ DB" }).click();
    await expect(page.getByText("Đã tổng hợp thu nhập từ dữ liệu tháng")).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO-TP-01-created.png");

  // Nhap chi tiet thuong/phat/phu cap qua API cap nhat chi tiet (nghiep vu nhap lieu thuc te
  // co the tu import Excel hoac tu dong tu quyet dinh thuong/phat -- man hinh nay chua co form
  // nhap tay tung dong, nen dung dung endpoint BE that ma man hinh se goi khi sua).
  const { token, ctx } = await apiLogin("hr");
  const chiTiet = [
    { cccd_nv: "054186159977", nhom_du_lieu: "PHU_CAP", ten_khoan: "Phụ cấp đi lại", so_tien: 300000, co_tinh_thue: false, co_tinh_bhxh: false },
    { cccd_nv: "054186159977", nhom_du_lieu: "THUONG", ten_khoan: "Thưởng hoàn thành dự án", so_tien: 800000, co_tinh_thue: true, co_tinh_bhxh: false },
    { cccd_nv: "079190634013", nhom_du_lieu: "PHU_CAP", ten_khoan: "Phụ cấp ăn trưa", so_tien: 650000, co_tinh_thue: false, co_tinh_bhxh: false },
    { cccd_nv: "077202258676", nhom_du_lieu: "THUONG", ten_khoan: "Thưởng doanh số", so_tien: 1200000, co_tinh_thue: true, co_tinh_bhxh: false },
    { cccd_nv: "052091379417", nhom_du_lieu: "PHAT", ten_khoan: "Phạt đi trễ nhiều lần", so_tien: 100000, co_tinh_thue: false, co_tinh_bhxh: false },
  ];
  const updateRes = await ctx.put(`${API_BASE}/tong-hop-thu-nhap/THTN202608/chi-tiet`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { chi_tiet: chiTiet },
  });
  expect(updateRes.ok(), `update chi tiet failed: ${updateRes.status()} ${await updateRes.text()}`).toBeTruthy();
  await ctx.dispose();

  await page.reload();
  await page.getByText(/THTN202608|8\/2026/).first().click();
  await expect(page.getByText("Thưởng hoàn thành dự án")).toBeVisible();
  await snap(page, "uat/screens/DEMO-TP-02-chi-tiet.png");

  const publicizeBtn = page.getByRole("button", { name: "Công khai" });
  if (await publicizeBtn.isEnabled().catch(() => false)) {
    await publicizeBtn.click();
    await page.getByRole("button", { name: "Công khai", exact: true }).click();
    await expect(page.getByText("Đã công khai tổng hợp")).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO-TP-03-publicized.png");

  const lockBtn = page.getByRole("button", { name: "Khóa" });
  if (await lockBtn.isEnabled().catch(() => false)) {
    await lockBtn.click();
    await page.getByRole("button", { name: "Khóa", exact: true }).click();
    await expect(page.getByText("Đã khóa tổng hợp")).toBeVisible();
  }
  await snap(page, "uat/screens/DEMO-TP-04-locked.png");
});
