import { describe, expect, it } from "vitest";
import { darken, lighten, mix, rgba } from "./graph-color";

describe("graph colour helpers", () => {
  it("mixes toward white / black", () => {
    expect(lighten("#000000", 1)).toBe("#ffffff");
    expect(darken("#ffffff", 1)).toBe("#000000");
    expect(mix("#ff0000", "#0000ff", 0.5)).toBe("#800080");
    expect(lighten("#3b82f6", 0)).toBe("#3b82f6");
  });
  it("accepts short hex and clamps", () => {
    expect(lighten("#fff", 0.5)).toBe("#ffffff");
    expect(rgba("#06b6d4", 0.5)).toBe("rgba(6, 182, 212, 0.5)");
  });
});
