import type { Metadata } from "next";
import React from "react";
import { LanguageProvider, ThemeProvider } from "@/components/providers";

export const metadata: Metadata = {
  title: "Thanh toán Trực tuyến (Sandbox) — VinFast",
};

export default function SandboxCheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </LanguageProvider>
  );
}
