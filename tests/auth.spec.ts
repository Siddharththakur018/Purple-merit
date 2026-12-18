import { test, expect, type Page } from "@playwright/test";

test.use({ channel: "chrome", viewport: { width: 1440, height: 900 } });
const base = process.env.TEST_URL || "http://localhost:3000";
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

test.beforeEach(async ({ page }) => {
  await page.goto(base);
  await click(page, "Sign In");
});

test("inline validation and returning account", async ({ page }) => {
  await expect(page).toHaveTitle("Creators.app");
  const input = page.getByPlaceholder("you@email.com");
  await input.fill("missing-at");
  await click(page, "Continue with Email");
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText(
    "Please enter a valid email address.",
  );
  await expect(input).toHaveAttribute("aria-invalid", "true");
  const dialog = page.getByRole("dialog");
  const box = await dialog.boundingBox();
  expect(Math.abs(box!.y + box!.height / 2 - 450)).toBeLessThan(2);
  expect(
    await dialog.evaluate(
      (el) => getComputedStyle(el, "::backdrop").backdropFilter,
    ),
  ).toBe("none");
  await input.fill("demo@creators.app");
  await click(page, "Continue with Email");
  const password = page.getByPlaceholder("Enter your password");
  await password.fill("wrong-password");
  await click(page, "Log In");
  await expect(page.getByText(/Incorrect password/)).toBeVisible();
  await password.fill("Creator123!");
  await click(page, "Log In");
  await expect(page).toHaveURL(base + "/dashboard/bookings");
  await expect(page.getByText(/Manage availability/).first()).toBeVisible();
  await page.goto(base + "/dashboard");
  await page.reload();
  await expect(
    page.getByText(/Good (morning|afternoon|evening)/i),
  ).toBeVisible();
  await expect(page).toHaveURL(base + "/dashboard");
});

test("new account reaches availability via onboarding", async ({ page }) => {
  await page.getByPlaceholder("you@email.com").fill("newuser123@gmail.com");
  await click(page, "Continue with Email");
  await page.getByPlaceholder("Create a password").fill("Example123!");
  await click(page, "Create Account");
  await page.getByPlaceholder("First name").fill("Test");
  await page.getByPlaceholder("Last name").fill("Reviewer");
  const username = page.getByPlaceholder("Choose a username");
  await expect(username).toHaveValue("");
  await username.pressSequentially("testuser123");
  await expect(username).toHaveValue("testuser123");
  await page.setInputFiles("input[type=file]", "public/calls/req-priya.png");
  await click(page, "Save Photo");
  await click(page, "Continue");
  await click(page, "Skip to Dashboard");
  await expect(page).toHaveURL(base + "/dashboard/bookings");
  await page.getByRole("link", { name: "Set up bookings" }).click();
  await expect(page.getByText("Weekly hours")).toBeVisible();
});

test("mobile mock rejects an incorrect code and accepts a retry", async ({
  page,
}) => {
  await click(page, "Use Mobile Number");
  await page.getByLabel("Mobile number", { exact: true }).fill("9876543210");
  await click(page, "Send Code");
  const code = page.getByLabel("Six-digit verification code");
  await code.fill("654321");
  await click(page, "Verify");
  await expect(page.getByText("Incorrect code", { exact: true })).toBeVisible();
  await expect(code).toHaveAttribute("aria-invalid", "true");
  await code.fill("123456");
  await click(page, "Verify");
  await expect(
    page.getByRole("heading", { name: "Complete your profile" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Complete your profile" }),
  ).toBeVisible();
});

test("mobile profile fits the card and allows logout before completion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await click(page, "Use Mobile Number");
  await page.getByLabel("Mobile number", { exact: true }).fill("9999999999");
  await click(page, "Send Code");
  await page.getByLabel("Six-digit verification code").fill("123456");
  await click(page, "Verify");
  const card = page.getByRole("dialog", { name: "Complete your profile" });
  await card.getByPlaceholder("First name").fill("Mobile");
  await card.getByPlaceholder("Last name").fill("Reviewer");
  expect(
    await card.evaluate(
      (el) =>
        el.scrollWidth <= el.clientWidth &&
        el.getBoundingClientRect().right <= innerWidth,
    ),
  ).toBe(true);
  await click(page, "Log Out");
  await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
});

test("reset confirmation and resend identify the simulated email", async ({
  page,
}) => {
  await page.getByPlaceholder("you@email.com").fill("demo@creators.app");
  await click(page, "Continue with Email");
  await click(page, "Forgot password?");
  await click(page, "Send Reset Link");
  await expect(
    page.getByText("We've sent a reset link to demo@creators.app."),
  ).toBeVisible();
  await expect(page.getByText(/Email delivery is simulated/)).toBeVisible();
  await click(page, "Resend link");
  await expect(page.getByText("We've sent another reset link.")).toBeVisible();
});
