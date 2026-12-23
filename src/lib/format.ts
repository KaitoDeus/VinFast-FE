export function formatVND(value: number | null | undefined, lang: "vi" | "en" = "vi"): string {
  const num = Number.isFinite(value as number) ? Number(value) : 0;
  return `${new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-US", {
    maximumFractionDigits: 0,
  }).format(num)} ₫`;
}

export function formatShortVND(value: number | null | undefined, lang: "vi" | "en" = "vi"): string {
  const num = Number.isFinite(value as number) ? Number(value) : 0;
  if (Math.abs(num) >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)} ${lang === "vi" ? "tỷ ₫" : "B ₫"}`;
  }
  if (Math.abs(num) >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)} ${lang === "vi" ? "tr ₫" : "M ₫"}`;
  }
  return formatVND(num, lang);
}

export function extractArray<T>(payload: unknown, keys: string[] = []): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const k of [...keys, "content", "items", "data"]) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
  }
  return [];
}

export function safeAvatar(url?: string | null, fallbackName?: string): string {
  if (url && (url.startsWith("http://") || url.startsWith("https://"))) return url;
  const label = encodeURIComponent(fallbackName || "VF");
  return `https://ui-avatars.com/api/?name=${label}&background=1464f4&color=ffffff&bold=true`;
}

export function resolveCarImage(
  url?: string | null,
  brand?: string | null,
  model?: string | null
): string {
  if (url) {
    const cleaned = url.trim();
    if (cleaned === "/cars/vf7.png") return "/cars/vf7.jpg";
    if (cleaned === "/cars/vf8.png") return "/cars/vf8.jpg";
    if (cleaned === "/cars/vf9.png") return "/cars/vf9.jpg";
    if (cleaned.startsWith("/cars/") || cleaned.startsWith("/section/") || cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
      return cleaned;
    }
  }
  const hint = `${brand || ""} ${model || ""}`.toLowerCase();
  if (hint.includes("vf9") || hint.includes("vf 9")) return "/cars/vf9.jpg";
  if (hint.includes("vf7") || hint.includes("vf 7")) return "/cars/vf7.jpg";
  if (hint.includes("model 3")) return "/cars/tesla-model-3.jpg";
  if (hint.includes("model y")) return "/cars/tesla-model-y.jpg";
  if (hint.includes("ioniq 5") || hint.includes("ioniq5")) return "/cars/hyundai-ioniq-5.jpg";
  return "/cars/vf8.jpg";
}
