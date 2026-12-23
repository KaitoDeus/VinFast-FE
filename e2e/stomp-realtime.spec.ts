import { test, expect } from "@playwright/test";

test("STOMP WebSocket delivers live telemetry updates to /dashboard/tracking", async ({
  page,
  request,
}) => {
  // Obtain JWT token for telemetry ingestion
  const loginRes = await request.post("http://localhost:8080/api/v1/auth/login", {
    data: { username: "admin", password: "password123" },
  });
  expect(loginRes.ok()).toBeTruthy();
  const loginJson = await loginRes.json();
  const token: string = loginJson.data.accessToken;

  // Fetch a real vehicle ID
  const vehRes = await request.get("http://localhost:8080/api/v1/tracking/vehicles", {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(vehRes.ok()).toBeTruthy();
  const vehJson = await vehRes.json();
  const firstVehicle = vehJson.data[0];
  expect(firstVehicle).toBeTruthy();

  // Sign in via UI and open /dashboard/tracking
  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
  await page.locator('input[type="password"]').first().fill("password123");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL("**/dashboard**", { timeout: 15_000 });
  await page.goto("/dashboard/tracking");
  await page.waitForLoadState("networkidle");
  // Allow STOMP handshake over /ws/raw to complete
  await page.waitForTimeout(1200);

  // Push a unique telemetry packet over REST -> broadcasts to /topic/telemetry/fleet
  const uniqueSpeed = 77;
  const ingestRes = await request.post("http://localhost:8080/api/v1/tracking/telemetry", {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      vehicleId: firstVehicle.numericId,
      latitude: 10.7965,
      longitude: 106.7229,
      speedKmh: uniqueSpeed,
      heading: 90,
      batteryPercent: 83,
      motorTemperature: 39,
      engineStatus: "ON",
      statusText: "STOMP_E2E_LIVE",
    },
  });
  expect(ingestRes.ok()).toBeTruthy();

  // Assert the browser received the STOMP broadcast without reloading
  await expect(page.locator("body")).toContainText(/Đang kết nối trực tuyến|Live tracking/i, {
    timeout: 10_000,
  });
  await expect(page.locator("body")).toContainText("STOMP_E2E_LIVE", { timeout: 10_000 });
});
