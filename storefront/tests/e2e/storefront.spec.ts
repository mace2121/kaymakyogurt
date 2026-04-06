import { expect, test } from "@playwright/test";

test.describe("storefront smoke", () => {
  test("homepage and category surfaces render", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("home-hero-slider")).toBeVisible();
    await expect(page.getByTestId("product-card").first()).toBeVisible();

    await page.goto("/kategori/peynir");
    await expect(page.getByTestId("product-card").first()).toBeVisible();
  });

  test("product detail opens with gallery and purchase CTA", async ({ page }) => {
    await page.goto("/urun/kocer-peyniri");

    await expect(page.getByTestId("product-detail-add-to-cart")).toBeVisible();
    await expect(page.getByTestId("product-gallery-image")).toBeVisible();
  });
});

test.describe("mobile storefront", () => {
  test("products page keeps mobile navigation and two-column product grid", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Bu kontrol sadece mobil proje icin kosulur.");

    await page.goto("/urunler");

    await expect(page.getByTestId("mobile-bottom-nav")).toBeVisible();
    await expect(page.getByTestId("products-filter-bar")).toBeVisible();

    const firstCard = page.getByTestId("product-card").nth(0);
    const secondCard = page.getByTestId("product-card").nth(1);

    await expect(firstCard).toBeVisible();
    await expect(secondCard).toBeVisible();

    const firstBox = await firstCard.boundingBox();
    const secondBox = await secondCard.boundingBox();

    expect(firstBox).not.toBeNull();
    expect(secondBox).not.toBeNull();

    if (!firstBox || !secondBox) {
      return;
    }

    expect(Math.abs(firstBox.y - secondBox.y)).toBeLessThan(24);
    expect(secondBox.x).toBeGreaterThan(firstBox.x);
  });
});
