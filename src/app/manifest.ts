import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VinFast — Quản trị Đội xe & Bảo hành",
    short_name: "VinFast",
    description:
      "Nền tảng đặt cọc, tra cứu bảo hành và quản trị vận hành đội xe VinFast.",
    start_url: "/",
    display: "standalone",
    background_color: "#1f1f1f",
    theme_color: "#1464f4",
    lang: "vi",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
