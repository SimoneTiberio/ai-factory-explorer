import { expect, test } from "@playwright/test";

test("explores a layer, follows a flow, resets the camera, and returns to overview", async ({
  page,
}) => {
  await page.goto("/");
  const layers = page.getByRole("navigation", { name: "Factory layers" });
  await expect(
    page.getByRole("group", { name: "Factory diagram layers" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }),
  ).toHaveCount(0);
  await layers.getByRole("button", { name: "Operations", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Operations", exact: true }),
  ).toBeVisible();
  await layers
    .getByRole("button", { name: "Factory overview", exact: true })
    .click();
  await expect(layers.getByRole("button")).toHaveText([
    "Factory overview",
    "Datacenter",
    "Networking and storage",
    "Compute",
    "Software stack",
    "Workloads",
    "Operations",
  ]);
  await page
    .getByRole("navigation", { name: "Factory layers" })
    .getByRole("button", { name: "Datacenter", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: /^UPS/,
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Uninterruptible power supply (UPS)" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    layers.getByRole("button", { name: "Datacenter" }),
  ).toHaveAttribute("aria-current", "location");
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }),
  ).toHaveCount(0);
  const guide = page.getByRole("button", { name: "Layer guide" });
  await guide.click();
  await expect(page.getByRole("dialog", { name: "Datacenter" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(guide).toBeFocused();
  await page.getByRole("button", { name: "Follow the power" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByText("bridges the gap while backup generation starts"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset camera" }).click();
  await expect(
    page.getByRole("heading", { name: "Datacenter", exact: true }),
  ).toBeVisible();
  await layers.getByRole("button", { name: "Compute" }).click();
  await layers.getByRole("button", { name: "Operations" }).click();
  await expect(
    page.getByRole("heading", { name: "Operations", exact: true }),
  ).toBeVisible();
  await layers.getByRole("button", { name: "Factory overview" }).click();
  await expect(
    page.getByRole("group", { name: "Factory diagram layers" }),
  ).toBeVisible();
});

test("offers both themes, keyboard controls, and an equivalent fallback lesson", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      if (
        kind === "webgl2" ||
        kind === "webgl" ||
        kind === "experimental-webgl"
      )
        return null;
      return Reflect.apply(getContext, this, [kind, ...args]);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(
    page.getByText("3D is unavailable.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to visualization" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator(".explorer")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator(".explorer")).toHaveAttribute("data-theme", "dark");
  const datacenter = page
    .getByRole("navigation", { name: "Factory layers" })
    .getByRole("button", { name: "Datacenter" });
  await datacenter.focus();
  await page.keyboard.press("Enter");
  await page
    .getByRole("button", { name: "Cooling and heat rejection", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Cooling and heat rejection" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Follow the heat" }).click();
  await expect(page.getByText("Step 1 of 3")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
});
