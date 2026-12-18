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
  expect(box!.width).toBe(560);
  await expect(input.locator("..")).toHaveCSS("height", "56px");
  await expect(
    page.getByRole("button", { name: "Continue with Email" }),
  ).toHaveCSS("height", "48px");
  expect(Math.abs(box!.y + box!.height / 2 - 450)).toBeLessThan(2);
  expect(
    await dialog.evaluate(
      (el) => getComputedStyle(el, "::backdrop").backdropFilter,
    ),
  ).toBe("none");
  await input.fill("demo@creators.app");
  await click(page, "Continue with Email");
  const password = page.getByPlaceholder("Enter your password");
  await expect
    .poll(() =>
      dialog.evaluate(
        (el) => getComputedStyle(el, "::backdrop").backdropFilter,
      ),
    )
    .toBe("blur(4px)");
  await password.fill("wrong-password");
  await click(page, "Log In");
  await expect(page.getByText(/Incorrect password/)).toBeVisible();
  await page.clock.setFixedTime(new Date(2026, 11, 18, 15, 48));
  await password.fill("Creator123!");
  await click(page, "Log In");
  await expect(page).toHaveURL(base + "/dashboard/bookings");
  await expect(page.getByText(/Manage availability/).first()).toBeVisible();
  await expect(page.getByText("Starts in 12 min")).toBeVisible();
  await expect(page.getByText("Opens at 3:50 PM")).toBeDisabled();
  await page.goto(base);
  await click(page, "Log Out");
  await page.clock.setFixedTime(new Date(2026, 11, 18, 15, 49));
  await click(page, "Sign In");
  await input.fill("demo@creators.app");
  await click(page, "Continue with Email");
  await password.fill("Creator123!");
  await click(page, "Log In");
  await expect(page.getByText("Starts in 11 min")).toBeVisible();
  await page.clock.setFixedTime(new Date(2026, 11, 18, 15, 50));
  await expect(
    page.getByText("Starts in 10 min", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Join call")).toBeEnabled();
  await expect(
    page.getByText("STARTS IN 10 MIN", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Close notification").click();
  await page.clock.setFixedTime(new Date(2026, 11, 18, 16, 0));
  await expect(page.getByText("Just started")).toBeVisible();
  await page.clock.setFixedTime(new Date(2026, 11, 18, 16, 2));
  await expect(page.getByText("Started 2 min ago")).toBeVisible();
  await expect(page.getByRole("button", { name: "Join now" })).toHaveCount(3);
  await click(page, "Dismiss");
  await expect(page.getByRole("button", { name: "Join now" })).toHaveCount(2);
  await page.getByRole("button", { name: "Join now" }).first().click();
  await expect(page.getByText("Joining call…")).toBeVisible();
  await page.goto(base + "/dashboard");
  await page.reload();
  await expect(
    page.getByText(/Good (morning|afternoon|evening)/i),
  ).toBeVisible();
  await expect(page).toHaveURL(base + "/dashboard");
  await expect(page.getByText(/Kabir is waiting —/)).toHaveCount(0);
});

test("new account reaches availability via onboarding", async ({ page }) => {
  await page.getByPlaceholder("you@email.com").fill("newuser123@gmail.com");
  await click(page, "Continue with Email");
  await expect(
    page.getByText("You're creating a new Creators.app account."),
  ).toBeVisible();
  await page.getByPlaceholder("Create a password").fill("Example123!");
  await click(page, "Create Account");
  const profile = page.getByRole("dialog", { name: "Complete your profile" });
  await expect(profile).toHaveCSS("width", "440px");
  await expect(profile).toHaveCSS("padding", "24px");
  await expect(profile.getByRole("heading")).toHaveCSS("font-size", "28px");
  await expect(
    profile.locator("input[type=file]").locator("..").getByRole("button"),
  ).toHaveCSS("width", "88px");
  await page.getByPlaceholder("First name").fill("Test");
  await page.getByPlaceholder("Last name").fill("Reviewer");
  const username = page.getByPlaceholder("Choose a username");
  await expect(username).toHaveValue("");
  await username.pressSequentially("testuser123");
  await expect(username).toHaveValue("testuser123");
  await page.setInputFiles("input[type=file]", "public/calls/req-priya.png");
  await click(page, "Save Photo");
  await click(page, "Continue");
  for (const color of ["Purple", "Charcoal", "Orange", "Red"]) {
    await expect(page.getByText(color, { exact: true })).toBeVisible();
  }
  const controls = page
    .getByRole("heading", { name: "Make it yours" })
    .locator("../..");
  await expect(controls).toHaveCSS("width", "508px");
  await expect(controls.locator("li svg")).toHaveCount(3);
  const preview = page
    .getByRole("button", { name: "Complete Building the Website" })
    .locator("../..");
  await expect(preview).toHaveCSS("width", "796px");
  expect((await preview.boundingBox())!.x).toBe(52);
  for (const label of [
    "Recent",
    "5h ago",
    "18h ago",
    "Yoga",
    "Recipes",
    "Studio",
    "Q&A",
    "Travel",
  ]) {
    await expect(preview.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(preview).toContainText(
    "Yoga teacher & wellness coach · slow living advocate. Sharing what's helping me build a life that feels good, one mindful step at a time",
  );
  await click(page, "Orange");
  await expect(
    page.getByRole("button", { name: "Complete Building the Website" }),
  ).toHaveCSS("background-color", "rgb(240, 112, 45)");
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
  await expect(
    page.getByText("We sent a 6-digit code to +91 98765 43210."),
  ).toBeVisible();
  const boxes = code.locator("../span");
  await expect(boxes).toHaveCount(6);
  await expect(boxes.first()).toHaveCSS("width", "56px");
  await expect(boxes.first()).toHaveCSS("height", "56px");
  await code.fill("654321");
  await click(page, "Verify");
  await expect(
    page.getByText("That code didn't match. Try again.", { exact: true }),
  ).toBeVisible();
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
  await page.setViewportSize({ width: 620, height: 800 });
  await expect(page.getByRole("dialog")).toHaveCSS("width", "588px");
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByRole("dialog")).toHaveCSS("width", "288px");
  await click(page, "Use Mobile Number");
  await page.getByLabel("Mobile number", { exact: true }).fill("9999999999");
  await click(page, "Send Code");
  await page.getByLabel("Six-digit verification code").fill("123456");
  await click(page, "Verify");
  const card = page.getByRole("dialog", { name: "Complete your profile" });
  await expect(card).toHaveCSS("width", "288px");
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

test("reset and confirmation show only the requested copy", async ({
  page,
}) => {
  await page.getByPlaceholder("you@email.com").fill("demo@creators.app");
  await click(page, "Continue with Email");
  await click(page, "Forgot password?");
  await expect(page.getByText(/Email delivery is simulated/)).toHaveCount(0);
  await click(page, "Send Reset Link");
  await expect(
    page.getByText("We've sent a password reset link to demo@creators.app."),
  ).toBeVisible();
  await expect(page.getByText(/Email delivery is simulated/)).toHaveCount(0);
  await click(page, "Resend link");
  await expect(page.getByText("We've sent another reset link.")).toBeVisible();
});
