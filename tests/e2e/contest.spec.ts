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
