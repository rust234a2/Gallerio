import { expect, test } from "@playwright/test";
import path from "node:path";

test("participant can submit one photo without seeing evaluation data", async ({ page }) => {
  await page.goto("/submit", { waitUntil: "domcontentloaded" });
  await page.getByLabel("作者姓名").fill("林岚");
  await page.getByLabel("联系方式").fill("lin@example.com");
  await page.getByLabel("作品标题").fill("晨光里的山谷");
  await page.getByLabel("赛道").selectOption("landscape");
  await page.getByLabel("上传照片").setInputFiles(path.join(process.cwd(), "tests/fixtures/photo.jpg"));
  await page.getByRole("button", { name: "提交作品" }).click();

  await expect(page.getByText("投稿成功")).toBeVisible();
  await expect(page.getByText(/G\d{8}-/)).toBeVisible();
  await expect(page.getByText("评分")).toHaveCount(0);
  await expect(page.getByText("标星")).toHaveCount(0);
});

test("administrator can access workspace, ranking, and export", async ({ page }) => {
  await page.goto("/admin/login", { waitUntil: "domcontentloaded" });
  await page.locator("#username").fill("admin");
  await page.locator("#password").fill("admin123456");
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/admin\/works/);
  await expect(page.getByRole("heading", { name: "Work evaluation" })).toBeVisible();

  await page.goto("/admin/ranking", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Rankings" })).toBeVisible();

  await page.goto("/admin/works", { waitUntil: "domcontentloaded" });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Export" }).click()
  ]);
  expect(download.suggestedFilename()).toBe("gallerio-works.csv");
});
