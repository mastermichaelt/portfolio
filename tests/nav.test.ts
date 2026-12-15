import { describe, expect, it } from "vitest";

import { primaryNav, resolvePrimaryNav } from "@/lib/nav";

describe("resolvePrimaryNav", () => {
  it("includes Assistant between Articles and About when public generation is enabled", () => {
    const items = resolvePrimaryNav(true);
    expect(items.map((item) => item.href)).toEqual([
      "/projects",
      "/articles",
      "/assistant",
      "/about",
    ]);
    expect(items).toEqual([...primaryNav]);
  });

  it("omits Assistant from desktop and mobile chrome when public generation is disabled", () => {
    const items = resolvePrimaryNav(false);
    expect(items.map((item) => item.href)).toEqual([
      "/projects",
      "/articles",
      "/about",
    ]);
    expect(items.some((item) => item.href === "/assistant")).toBe(false);
  });
});
