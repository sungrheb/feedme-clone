import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 URL 입력창이 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("URL to Markdown");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Markdown"
  );
  await expect(page.getByLabel("페이지 URL")).toBeVisible();
});

test("내부망 주소는 변환하지 않고 오류를 보여 준다", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("페이지 URL").fill("http://localhost:3000/admin");
  await page.getByRole("button", { name: "변환하기" }).click();

  await expect(page.getByRole("alert")).toContainText("내부망 주소");
});
