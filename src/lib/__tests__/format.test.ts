import { describe, it, expect } from "vitest";
import {
  formatVND,
  formatShortVND,
  extractArray,
  safeAvatar,
  resolveCarImage,
} from "../format";

describe("format utilities", () => {
  it("formats VND numbers cleanly in Vietnamese and English locales", () => {
    expect(formatVND(3500000, "vi")).toContain("3.500.000");
    expect(formatVND(3500000, "vi")).toContain("₫");
    expect(formatVND(3500000, "en")).toContain("3,500,000");
    expect(formatVND(undefined)).toBe("0 ₫");
    expect(formatVND(Number.NaN)).toBe("0 ₫");
  });

  it("formats short VND amounts", () => {
    expect(formatShortVND(2_500_000_000, "vi")).toBe("2.5 tỷ ₫");
    expect(formatShortVND(2_500_000_000, "en")).toBe("2.5 B ₫");
    expect(formatShortVND(12_500_000, "vi")).toBe("12.5 tr ₫");
    expect(formatShortVND(500_000, "vi")).toContain("500.000");
  });

  it("extracts arrays from various API envelope shapes", () => {
    expect(extractArray([1, 2])).toEqual([1, 2]);
    expect(extractArray({ content: ["a", "b"] })).toEqual(["a", "b"]);
    expect(extractArray({ vehicles: [{ id: 1 }] }, ["vehicles"])).toEqual([{ id: 1 }]);
    expect(extractArray({ items: [3] })).toEqual([3]);
    expect(extractArray(null)).toEqual([]);
  });

  it("resolves real car images and normalizes legacy .png paths", () => {
    expect(resolveCarImage("/cars/vf7.png")).toBe("/cars/vf7.jpg");
    expect(resolveCarImage("/cars/vf8.png")).toBe("/cars/vf8.jpg");
    expect(resolveCarImage("/cars/vf9.png")).toBe("/cars/vf9.jpg");
    expect(resolveCarImage(null, "Tesla", "Model 3 Long Range")).toBe("/cars/tesla-model-3.jpg");
    expect(resolveCarImage(null, "Hyundai", "Ioniq 5")).toBe("/cars/hyundai-ioniq-5.jpg");
    expect(resolveCarImage(null, "VinFast", "VF9 Eco")).toBe("/cars/vf9.jpg");
    expect(resolveCarImage(null, "Unknown", "EV")).toBe("/cars/vf8.jpg");
  });

  it("guards avatars against invalid URLs", () => {
    expect(safeAvatar("https://example.com/a.jpg", "An")).toBe("https://example.com/a.jpg");
    expect(safeAvatar("javascript:alert(1)", "Tran Van B")).toContain("ui-avatars.com");
    expect(safeAvatar(null, "VF")).toContain("name=VF");
  });
});
