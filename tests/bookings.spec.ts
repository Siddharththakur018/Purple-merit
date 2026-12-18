import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 1440, height: 1024 }, channel: "chrome" });
const base = process.env.TEST_URL || "http://localhost:3000";
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 9, 5, 15, 48));
  await page.addInitScript(() => {
    const key = "creators:demo:",
      id = "karinadang.design@gmail.com";
    localStorage.setItem(key + "session", id);
    localStorage.setItem(key + "email:" + id, "{}");
    localStorage.setItem(
      key + "profile:" + id,
      JSON.stringify({
        firstName: "Karina",
        lastName: "Dang",
        username: "aanya",
      }),
    );
    localStorage.setItem(key + "bookings-step1:" + id, "done");
  });
  await page.goto(base + "/dashboard/bookings");
  await expect(page.getByText("Starts in 12 min")).toBeVisible();
});
test("hours, matching days and persistence", async ({ page: p }) => {
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  await p.goto(base + "/dashboard/bookings/availability");
  await expect(p.getByText("Weekly hours")).toBeVisible();
  await p.screenshot({ path: "test-results/availability.png" });
  await click("Add hours Monday");
  await expect(p.getByLabel("start time")).toContainText("7:00 PM");
  await p.screenshot({ path: "test-results/add.png" });
  await click("Cancel edit");
  await expect(p.getByText("Save availability")).toBeDisabled();
  await click("Copy Monday");
  await p.screenshot({ path: "test-results/copy.png" });
  await click("Copy to 4 days");
  await click("Copy Tuesday");
  await expect(p.getByText("Same hours")).toHaveCount(4);
  await p.getByRole("dialog").getByText("Saturday").click();
  await p.screenshot({ path: "test-results/matching.png" });
  await click("Cancel");
  await click("Save availability");
  await expect(p.getByText("Saving…")).toBeVisible();
  await p.screenshot({ path: "test-results/saving.png" });
  await expect(p.getByRole("status")).toContainText("Availability saved");
  await p.screenshot({ path: "test-results/saved.png" });
  await p.reload();
  await expect(p.getByText("3:00 – 6:00 PM")).toHaveCount(5);
});
test("join and manage", async ({ page: p }) => {
  await p.goto(base + "/dashboard/bookings");
  await expect(p.getByText("Starts in 12 min")).toBeVisible();
  await p.screenshot({ path: "test-results/fans.png" });
  await p.clock.setFixedTime(new Date(2026, 9, 5, 15, 52));
  await expect(p.getByText("Join call")).toBeEnabled();
  await p.screenshot({ path: "test-results/bookings.png", fullPage: true });
  await p.getByText("Remind me in 5 min").click();
  await p.getByText("Join call").click();
  await expect(p.getByText("Call lobby")).toBeVisible();
  await p.keyboard.press("Escape");
  await p.getByText("Manage availability & Pricing").click();
  await p.getByText("Sunday").click();
  await p.getByText("Pricing", { exact: true }).click();
  await p.screenshot({ path: "test-results/switch.png" });
  await p.getByText("Stay on Availability").click();
  await p.getByRole("button", { name: "Bookings", exact: true }).click();
  await p.screenshot({ path: "test-results/leave.png" });
  await p.getByText("Keep editing").click();
  await p.getByText("Pricing", { exact: true }).click();
  await p.getByText("Discard").click();
  await p.getByText("Availability", { exact: true }).click();
  await expect(p.getByText("Save availability")).toBeDisabled();
});
test("calendar and mobile", async ({ page: p }) => {
  await p.goto(base + "/dashboard/bookings/availability");
  await p.getByText("Add unavailable days").click();
  const d = p.getByRole("dialog");
  await expect(p.locator("h1")).toHaveText("Availability");
  await d.getByText("Cancel").click();
  await p.evaluate(() => {
    const key = "creators:demo:requests:karinadang.design@gmail.com";
    const calls = JSON.parse(localStorage.getItem(key)!);
    calls.push(
      {
        ...calls[1],
        id: "voice",
        from: "Ananya Rao",
        status: "accepted",
        scheduledAt: new Date(2026, 9, 21, 18).toISOString(),
      },
      {
        ...calls[0],
        id: "video",
        from: "Mamaearth",
        status: "accepted",
        scheduledAt: new Date(2026, 9, 22, 14).toISOString(),
      },
    );
    localStorage.setItem(key, JSON.stringify(calls));
  });
  await p.getByText("Add unavailable days").click();
  for (const n of [20, 22])
    await d.getByRole("button", { name: String(n), exact: true }).click();
  await d.getByRole("textbox").fill("Goa shoot");
  await expect(d).toContainText("2 booked calls");
  await p.screenshot({ path: "test-results/calendar.png" });
  await d.getByText("Add unavailable days", { exact: true }).last().click();
  await expect(p.getByText("Goa shoot")).toBeVisible();
  for (const width of [1440, 1280, 1024, 768, 390, 360]) {
    await p.setViewportSize({ width, height: 800 });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await p.screenshot({ path: "test-results/mobile.png", fullPage: true });
  await p.getByRole("button", { name: "Bookings", exact: true }).click();
  await p.getByText("Save and leave").click();
  await expect(p.getByText("Opens at 3:50 PM")).toBeDisabled();
  await p.clock.setFixedTime(new Date(2026, 9, 5, 15, 50));
  await expect(p.getByText("Join call")).toBeEnabled();
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("no upcoming calls", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "creators:demo:requests:karinadang.design@gmail.com",
      "[]",
    ),
  );
  await page.goto(base + "/dashboard/bookings");
  await expect(page.getByText("No upcoming calls")).toBeVisible();
  await expect(page.getByText("Join call")).toHaveCount(0);
});
test("request panel, decline, undo and more menu", async ({ page: p }) => {
  await p.goto(base + "/dashboard/bookings");
  await p.getByText("View details").first().click();
  const d = p.getByRole("dialog");
  await expect(d).toContainText("₹1,500 paid");
  await expect(d.locator('img[src*="/calls/req-priya.png"]')).toBeVisible();
  await expect(p.getByText("Total live streams")).toBeVisible();
  await expect(p.getByText("Brands", { exact: true })).toHaveCount(0);
  await p.screenshot({ path: "test-results/panel.png" });
  await d.getByText("Decline", { exact: true }).click();
  await p.screenshot({ path: "test-results/decline.png" });
  await d.getByText("Fully booked this week").click();
  await d.getByRole("textbox").fill("Try next week");
  await d.getByRole("checkbox").uncheck();
  await d.getByText("Decline request", { exact: true }).click();
  await expect(p.getByRole("status")).toContainText("Priya is refunded ₹1,500");
  await expect(p.getByText("+18% vs September")).toBeVisible();
  await p.screenshot({ path: "test-results/refund.png" });
  await p.getByText("Undo").click();
  await expect(p.getByText("Priya Sharma")).toBeVisible();
  await p.getByLabel("Options for Kabir Singh").click();
  await p.screenshot({ path: "test-results/more.png" });
  await p.getByText("Cancel all upcoming calls").click();
  await p.getByText("Keep calls").click();
  await expect(p.getByText("Ananya Rao")).toBeVisible();
  await p.setViewportSize({ width: 360, height: 700 });
  await p.getByText("Decline", { exact: true }).first().click();
  await expect(d).toBeVisible();
  expect(await d.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await d.getByText("Cancel").click();
  await p.getByLabel("Options for Kabir Singh").click();
  await p.getByText("Cancel all upcoming calls").click();
  await d.getByText("Cancel all calls").click();
  await expect(p.getByText("No upcoming calls")).toBeVisible();
});
test("reminders and live call", async ({ page: p }) => {
  await p.goto(base + "/dashboard/bookings");
  await expect(p.getByText("Starts in 12 min")).toBeVisible();
  await p.goto(base + "/dashboard");
  await p.clock.setFixedTime(new Date(2026, 9, 5, 15, 50));
  await expect(p.getByText("STARTS IN 10 MIN")).toBeVisible();
  await expect(p.getByText("Your call with Kabir is coming up")).toBeVisible();
  await p.screenshot({ path: "test-results/reminder.png" });
  await p.getByText("Remind me in 5 min").click();
  await expect(p.getByText("Open lobby")).toHaveCount(0);
  await p.clock.setFixedTime(new Date(2026, 9, 5, 15, 55));
  await p.getByText("Open lobby").click({ timeout: 5000 });
  await expect(p.getByRole("dialog", { name: "Call lobby" })).toBeVisible();
  await p.keyboard.press("Escape");
  await p.clock.setFixedTime(new Date(2026, 9, 5, 16, 2));
  await expect(p.getByText("Join now")).toBeVisible();
  await p.screenshot({ path: "test-results/started.png" });
  await p.getByText("Dismiss").click();
  await p.goto(base + "/dashboard/bookings");
  await expect(p.getByText("Started 2 min ago")).toBeVisible();
  await expect(p.getByText("Join now")).toHaveCount(2);
  await p.screenshot({ path: "test-results/live.png" });
});

test("account card opens actions in place and supports logout", async ({
  page,
}) => {
  await page.goto(base + "/dashboard/bookings");
  const account = page.getByRole("button", { name: /Karina Dang/ });
  await account.click();
  await expect(page.getByRole("link", { name: "View website" })).toBeVisible();
  await expect(page).toHaveURL(base + "/dashboard/bookings");
  await account.press("Escape");
  await expect(account).toHaveAttribute("aria-expanded", "false");
  await account.click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
});

test("earlier unavailable days appear first and the booking bar clears content", async ({
  page,
}) => {
  await page.goto(base + "/dashboard/bookings/availability");
  await page.getByText("Add unavailable days").click();
  const dialog = page.getByRole("dialog");
  for (const day of ["10", "11"]) {
    await dialog.getByRole("button", { name: day, exact: true }).click();
  }
  await dialog.getByRole("textbox").fill("Earlier trip");
  await dialog.getByRole("button", { name: "Add unavailable days" }).click();
  await expect(
    page.getByText(/Earlier trip|Travelling/, { exact: true }).first(),
  ).toHaveText("Earlier trip");
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 800 });
    const bar = await page
      .getByText("Your booking page")
      .locator("../..")
      .boundingBox();
    await expect(page.getByText("Barter collaborations")).toHaveCount(0);
    for (const label of ["Booking rules", "Weekly hours"]) {
      const section = await page
        .getByRole("heading", { name: label })
        .locator("..")
        .boundingBox();
      expect(bar!.y).toBeGreaterThan(section!.y + section!.height);
    }
  }
});

test("live notification placement, timeout and fan photos", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 9, 5, 16, 2));
  await page.goto(base + "/dashboard/bookings");
  const popup = page
    .getByRole("status")
    .filter({ hasText: "Kabir is waiting" });
  await expect(popup).toBeVisible();
  await expect(
    page.getByText(
      "1 other request for this time · the first one you accept gets the slot",
    ),
  ).toBeVisible();
  const manage = page.getByRole("link", { name: /Manage availability/ });
  for (const width of [1440, 1200, 900, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const headerButton = (await manage.boundingBox())!;
    const notice = (await popup.boundingBox())!;
    expect(notice.y).toBeGreaterThanOrEqual(
      headerButton.y + headerButton.height,
    );
    if (width === 1440) expect(notice.y).toBe(80);
  }
  await expect(page.locator('img[src*="/calls/kabir.png"]')).toHaveCount(2);
  for (const id of ["req-priya", "req-rohan", "kabir", "ananya", "meera"]) {
    await expect(
      page.locator('img[src*="/calls/' + id + '.png"]').first(),
    ).toHaveJSProperty("naturalWidth", 96);
  }
  await expect(popup).toBeHidden({ timeout: 10000 });
  await page.goto(base + "/dashboard/bookings/availability");
  await expect(page.getByText("Weekly hours")).toBeVisible();
  await expect(popup).toHaveCount(0);
});

test("upcoming alert on availability appears only once", async ({ page }) => {
  await page.goto(base + "/dashboard/bookings/availability");
  await page.clock.setFixedTime(new Date(2026, 9, 5, 15, 50));
  await expect(page.getByText("STARTS IN 10 MIN")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Weekly hours")).toBeVisible();
  await page.goto(base + "/dashboard/bookings");
  await expect(page.getByText("Starts in 10 min")).toBeVisible();
  await expect(page.getByText("Open lobby")).toHaveCount(0);
});

test("earnings comparison follows the displayed month across a year boundary", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 31, 12));
  await page
    .getByRole("button", { name: "Decline", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Decline request" }).click();
  await expect(page.getByText("+18% vs November")).toBeVisible();
  await page.clock.setFixedTime(new Date(2027, 0, 1, 12));
  await expect(page.getByText("+18% vs December")).toBeVisible();
});
