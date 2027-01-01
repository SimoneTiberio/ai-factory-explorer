import { expect, test } from "@playwright/test";

test("replays the same step, pauses the scene, and supports keyboard step navigation", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({
    colorScheme: "dark",
    reducedMotion: "no-preference",
  });
  await page.addInitScript(() => {
    const clear = WebGL2RenderingContext.prototype.clear;
    const frames = () => document.documentElement;

    WebGL2RenderingContext.prototype.clear = function (mask) {
      const { dataset } = frames();
      dataset.sceneClears = String(Number(dataset.sceneClears ?? 0) + 1);
      clear.call(this, mask);
    };
  });
  await page.goto("/");
  const stage = page.getByTestId("stage");
  await expect(stage.locator("canvas")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Factory layers" })
    .getByRole("button", { name: "Datacenter", exact: true })
    .click();

  const controls = page.getByRole("region", { name: "Flow playback" });
  const pause = controls.getByRole("button", { name: "Pause animation" });
  await controls.getByRole("button", { name: "Follow the heat" }).click();
  await expect(pause).toBeVisible();
  await expect(pause).toHaveCount(0);
  const finished = await stage.screenshot();

  await controls.getByRole("button", { name: "Replay step" }).click();
  await expect(pause).toBeVisible();
  await expect
    .poll(async () => (await stage.screenshot()).equals(finished))
    .toBe(false);
  await pause.click();
  const resume = controls.getByRole("button", { name: "Resume animation" });
  await expect(resume).toBeVisible();
  const frameCount = () =>
    page.locator("html").getAttribute("data-scene-clears");
  await expect
    .poll(async () => {
      const before = await frameCount();
      // The paused scene can paint its last frame, then the render loop should sleep.
      await page.waitForTimeout(200);
      return (await frameCount()) === before;
    })
    .toBe(true);

  await resume.press("ArrowRight");
  await expect(
    controls.getByRole("button", { name: "Carry heat away" }),
  ).toHaveAttribute("aria-current", "step");
  await expect(controls.getByText("Step 2 of 3")).toBeVisible();
  await expect(pause).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("guided-cooling.png") });
  await controls.getByRole("button", { name: "Close flow" }).click();
  await expect(controls.getByText("Step 2 of 3")).toHaveCount(0);
});

test("animates the restored Compute hardware with its labels hidden", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Factory layers" })
    .getByRole("button", { name: "Compute", exact: true })
    .click();
  const controls = page.getByRole("region", { name: "Flow playback" });
  await controls.getByRole("button", { name: "Trace parallel work" }).click();
  await controls
    .getByRole("button", { name: "Run on the GPU", exact: true })
    .click();
  await expect(controls.getByText("Step 2 of 3")).toBeVisible();
  const pause = controls.getByRole("button", { name: "Pause animation" });
  await expect(pause).toBeVisible();
  await expect(pause).toHaveCount(0);
  await expect(
    page.getByRole("group", { name: "Compute scene labels" }),
  ).toHaveAttribute("data-tracing", "true");
  await page.screenshot({ path: testInfo.outputPath("guided-compute.png") });
});
