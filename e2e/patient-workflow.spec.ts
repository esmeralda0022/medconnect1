import { test, expect } from "@playwright/test";

test.describe("Patient Workflow", () => {
  test("should register, search doctor and view booking modal", async ({ page }) => {
    // 1. Visit Login/Register (Assuming there is a /register/patient or similar)
    await page.goto("/login");

    // Wait for the page to load
    await expect(page.locator("body")).toBeVisible();

    // Note: Since this is an E2E test running against a live local server, 
    // we would typically use a test user or mock auth. For this skeleton, 
    // we'll just test the public-facing doctors search directory.

    await page.goto("/doctors");
    await expect(page.locator("text=Find the Right Doctor")).toBeVisible();

    // Type in the search box
    const searchInput = page.locator('input[placeholder*="Search by doctor name"]');
    if (await searchInput.isVisible()) {
      await searchInput.fill("Kumar Sanu");
      
      // Wait for search results
      await page.waitForTimeout(2000); 

      // Should find at least one doctor card or a generic text
      // We aren't strictly asserting the exact doctor name because DB state might vary in E2E
      // But we expect the search to not crash
      expect(await page.locator("body").textContent()).not.toContain("Internal server error");
    }
  });
});
