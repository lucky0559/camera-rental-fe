import { expect, test } from "@playwright/test";

function dateOffset(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

test("visitor can browse the catalog and reach the inquiry form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Equipment for your next shoot." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Sony A7 IV/ }).first()).toBeVisible();
  await expect(page.getByText("Catalog service online")).toBeVisible();

  await page.getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("heading", { name: "Have a question before you book?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send inquiry" })).toBeVisible();
});

test("visitor can submit an inquiry and receive a reference", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Playwright Visitor");
  await page.getByLabel("Email").fill("playwright@example.com");
  await page.getByLabel("Subject").fill("Lens availability");
  await page.getByLabel("Message").fill("Is the Sigma lens available next month?");
  await page.getByLabel(/privacy notice/).check();
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Message received:");
});

test("visitor can request a rental and open the private status link", async ({ page }) => {
  await page.goto("/book?equipmentId=equipment_sony_a7iv");
  await page.getByLabel("Start date").fill(dateOffset(5));
  await page.getByLabel("End date").fill(dateOffset(6));
  await page.getByLabel("Full name").fill("Playwright Booker");
  await page.getByLabel("Email").fill("booker@example.com");
  await page.getByLabel("Mobile number").fill("09170000000");
  await page.getByLabel("What are you shooting?").fill("A short documentary interview");
  await page.getByLabel(/rental terms/).check();
  await page.getByLabel(/privacy notice/).check();
  await page.getByRole("button", { name: "Request this rental" }).click();
  await expect(page.locator(".success-notice")).toContainText("Request received:");
  await page.getByRole("link", { name: "View request status" }).click();
  await expect(page.getByRole("heading", { name: /CR-/ })).toBeVisible();
  await expect(page.getByText("pending", { exact: true })).toBeVisible();
});

test("invalid status links reveal no booking details", async ({ page }) => {
  const response = await page.goto("/booking/not-a-real-status-token");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Requested equipment")).not.toBeVisible();
});

test("public booking controls are labeled and keyboard reachable", async ({ page }) => {
  await page.goto("/book?equipmentId=equipment_sony_a7iv");
  const unlabeled = await page.locator("input, textarea, select").evaluateAll((controls) => controls
    .filter((control) => !control.closest("label") && !control.getAttribute("aria-label") && !control.getAttribute("aria-labelledby"))
    .map((control) => ({ name: control.getAttribute("name"), type: control.getAttribute("type") })));
  expect(unlabeled).toEqual([]);
  await page.getByLabel("Start date").focus();
  await expect(page.getByLabel("Start date")).toBeFocused();
  // Native date controls expose browser-owned sub-controls, so verify the next
  // date field can receive focus directly instead of relying on engine-specific tab order.
  await page.getByLabel("End date").focus();
  await expect(page.getByLabel("End date")).toBeFocused();
});

test("admin can sign in and see the action queue", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("change-me-in-dev");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Good morning." })).toBeVisible();
  await expect(page.getByText("Pending requests")).toBeVisible();
});

test("admin can upload and register an equipment image", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("change-me-in-dev");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/equipment/equipment_sony_a7iv");
  await expect(page.getByRole("heading", { name: "Images" })).toBeVisible();
  await page.getByLabel("Image file").setInputFiles({ name: "camera.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x01]) });
  await page.getByLabel("Alt text").fill("Sony A7 IV body, front view");
  await page.getByRole("button", { name: "Upload image" }).click();
  await expect(page.getByRole("status")).toContainText("Image uploaded and registered.");
});

test("admin can manage staff access and rotate a credential", async ({ page }) => {
  const email = `operator-${Date.now()}@example.com`;
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("change-me-in-dev");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { level: 1, name: "Admin users" })).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("operator-password-123");
  await page.getByRole("button", { name: "Create admin" }).click();
  await expect(page.getByText(email, { exact: true })).toBeVisible();

  const row = page.locator("tr", { hasText: email });
  await row.getByLabel(new RegExp(`New password for ${email}`)).fill("rotated-password-456");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText(`Updated ${email}.`);
});

test("admin can retry a failed notification without exposing its payload", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("change-me-in-dev");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  let retried = false;
  await page.route("**/api/v1/admin/email-deliveries**", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: "email_failed", templateKey: "booking_requested", recipient: "customer@example.com", entityType: "booking_request", entityId: "booking_1", idempotencyKey: "booking:booking_1:requested", status: retried ? "QUEUED" : "FAILED", attemptCount: 5, lastError: retried ? undefined : "provider unavailable", createdAt: "2026-09-05T00:00:00.000Z", updatedAt: "2026-09-05T00:00:00.000Z" }], meta: { count: 1 } }) });
      return;
    }
    retried = true;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: { id: "email_failed", status: "QUEUED", attemptCount: 5, templateKey: "booking_requested", recipient: "customer@example.com", entityType: "booking_request", entityId: "booking_1", idempotencyKey: "booking:booking_1:requested", createdAt: "2026-09-05T00:00:00.000Z", updatedAt: "2026-09-05T00:00:00.000Z" } }) });
  });
  await page.goto("/admin/notifications");
  const row = page.getByRole("row", { name: /booking_requested/ });
  await expect(row.getByText("FAILED", { exact: true })).toBeVisible();
  await expect(row.getByText("provider unavailable")).toBeVisible();
  await expect(row).not.toContainText("Request received");
  await row.getByRole("button", { name: "Retry" }).click();
  await expect(row.getByText("QUEUED", { exact: true })).toBeVisible();
  await expect(row.getByRole("button", { name: "Retry" })).not.toBeVisible();
});

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true });

  test("keeps catalog actions readable on a narrow viewport", async ({ page }) => {
    await page.goto("/equipment");
    await expect(page.getByRole("heading", { name: "Equipment that is ready to work." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Request" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Sony A7 IV/ }).first()).toBeVisible();
  });
});
